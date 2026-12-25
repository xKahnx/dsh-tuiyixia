// One observable per live session binding, shared by the selector and the clock.
function connection(id,live) {
  const subscribers=new Set()
  let state={data:null,error:'',saving:false}, request, retry, disposed=false
  const emit=patch=>{
    state={...state,...patch}
    for(const fn of subscribers)fn()
  }
  const cancel=()=>{
    clearTimeout(retry)
    request?.abort()
    request=null
  }
  function refresh() {
    if(!state.saving && !document.hidden && subscribers.size) void run({op:'read'})
  }
  function visibility(){
    if(document.hidden && !state.saving)cancel()
    else refresh()
  }
  async function run(params) {
    if(disposed)return
    cancel()
    const controller=request=new AbortController()
    const saving=params.op==='set'
    if(saving)emit({saving:true})
    const timeout=setTimeout(()=>controller.abort(),params.op==='watch'?26000:8000)
    try {
      const response=await fetch('/api/tuiyixia/v1',{
        method:'POST',signal:controller.signal,credentials:'same-origin',cache:'no-store',
        headers:{'content-type':'application/json','x-tuiyixia':'local-v1'},
        body:JSON.stringify({id,...params})
      })
      const data=await response.json().catch(()=>null)
      if(request!==controller || disposed)return
      if(!response.ok || !data?.version)throw new Error(data?.error||'「推一下」服务暂不可用')
      const next={...data,received:Date.now()}
      emit({data:next,error:'',saving:false})
      // The request sleeps on the server until an event. Seconds advance locally in the clock.
      if((data.enabled || data.clock) && subscribers.size && !document.hidden) {
        retry=setTimeout(()=>{if(request===controller)void run({op:'watch',cursor:data.cursor})},0)
      }
      return next
    } catch(e) {
      if(request!==controller || disposed)return
      const message=e.name==='AbortError'?'连接超时，请稍后重试。':e.message||'暂时无法连接「推一下」。'
      emit({data:null,error:message,saving:false})
      if(subscribers.size && !document.hidden && (saving || params.op==='watch'))retry=setTimeout(refresh,550)
      if(saving)throw new Error(message)
    } finally {clearTimeout(timeout)}
  }
  const close=()=>{
    cancel()
    live.delete(store)
    document.removeEventListener('visibilitychange',visibility)
    window.removeEventListener('focus',refresh)
  }
  const store={
    get:()=>state,
    subscribe(fn){
      subscribers.add(fn)
      if(subscribers.size===1) {
        live.add(store)
        document.addEventListener('visibilitychange',visibility)
        window.addEventListener('focus',refresh)
        refresh()
      }
      return ()=>{
        subscribers.delete(fn)
        if(!subscribers.size) {
          close()
          state={data:null,error:'',saving:false}
        }
      }
    },
    refresh,
    override:null,
    save(enabled,limits,options={}){
      if(state.saving || !state.data)throw new Error('正在同步，请稍后重试。')
      return run({op:'set',version:state.data.version,enabled,limits,auto:options.auto,inherit:options.inherit})
    },
    destroy(){disposed=true;close();subscribers.clear()}
  }
  return store
}

const {createElement:h,Fragment:Group,useEffect,useLayoutEffect,useRef,useState,useId,useSyncExternalStore}=React
const useBus=bus=>useSyncExternalStore(bus.subscribe,bus.get,bus.get)
const trailPath='M10 6C7.9 3.2 6.26 2.5 4.84 2.5C.18 2.5 .18 9.5 4.84 9.5C6.26 9.5 7.9 8.8 10 6S13.74 2.5 15.16 2.5C19.82 2.5 19.82 9.5 15.16 9.5C13.74 9.5 12.1 8.8 10 6Z'
function formatSpan(ms) {
  const seconds=Math.floor(Math.max(0,ms)/1000)
  const hours=Math.floor(seconds/3600)
  const minutes=Math.floor(seconds/60)%60
  return (hours?hours+'小时 ':'')+(minutes||hours?minutes+'分钟 ':'')+(seconds%60)+'秒'
}
function Timer({data}) {
  const elapsed=()=>Math.max(0,data.now-data.clock.started+Date.now()-data.received)
  const [ms,set]=useState(elapsed)
  useLayoutEffect(()=>{
    let alarm
    function tick(){
      clearTimeout(alarm)
      if(document.hidden)return
      const n=elapsed()
      set(previous=>Math.max(previous,n))
      alarm=setTimeout(tick,1000-n%1000+5)
    }
    tick()
    document.addEventListener('visibilitychange',tick)
    return ()=>{clearTimeout(alarm);document.removeEventListener('visibilitychange',tick)}
  },[data])
  return h('div',{className:'hx-v1 hx-dock'},
    h('div',{className:'status',role:'group','aria-label':'本次任务处理时间'},
      h('svg',{className:'runners',viewBox:'0 0 20 12','aria-hidden':true},
        h('path',{d:trailPath}),h('path',{className:'segment',pathLength:100,d:trailPath})),
      h('span',{'aria-live':'polite'},'处理中'),
      h('span',{className:'elapsed',role:'timer','aria-label':'本次任务已用时间'},formatSpan(ms))))
}
function Clock({bus}) {
  const {data}=useBus(bus)
  return data?.clock ? h(Timer,{key:data.clock.turn,data}) : null
}
function Dock(props) {
  const child=props.useSession(s=>s.subagent!==null)
  return child || !props.bus ? null : h(Clock,{bus:props.bus})
}
