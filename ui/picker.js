function usePlacement(trigger,pop,view,close) {
  useLayoutEffect(()=>{
    const t=trigger.current, p=pop.current
    if(!t||!p||!view)return
    const doc=t.ownerDocument,win=doc.defaultView
    const bounds=p.parentElement
    // DSH uses native CSS anchor positioning. In older webviews track only
    // the open button, including moves that don't trigger resize or scroll.
    let frame
    if(!win.CSS.supports('bottom','calc(anchor(top) + 8px)')){
      let right,bottom
      function place(){
        const box=t.getBoundingClientRect()
        const x=win.innerWidth-box.right,y=win.innerHeight-box.top+8
        if(right!==x)bounds.style.right=(right=x)+'px'
        if(bottom!==y)bounds.style.bottom=(bottom=y)+'px'
        frame=win.requestAnimationFrame(place)
      }
      place()
    }
    const outside=e=>{if(!t.contains(e.target)&&!p.contains(e.target))close(false)}
    doc.addEventListener('pointerdown',outside,true)
    return ()=>{
      if(frame!=null)win.cancelAnimationFrame(frame)
      doc.removeEventListener('pointerdown',outside,true)
    }
  },[view])
}

function Picker(props) {
  const {directory,bus,resolve,teams,saveTeam,sessionId,available}=props
  const teamAvailable=useSyncExternalStore(teams.subscribe,teams.available,teams.available)
  const subscribe=React.useCallback(fn=>directory.store.subscribe(fn),[directory])
  const read=React.useCallback(()=>directory.store.getSnapshot(),[directory])
  const snapshot=useSyncExternalStore(subscribe,read,read)
  const {data,saving,error:connectionError}=useBus(bus)
  const Portal=props.useDocumentPortal()
  const mode=props.useProjection('agentTeam')
  const selection=props.useProjection('modelSelection')
  const goal=props.useProjection('goal')
  const child=props.useSession(s=>s.subagent!==null)
  const listed=props.useSessions(s=>s.byId[sessionId]?.origin==='subagent')
  const opened=props.useSession(s=>s.openState==='open')
  const access=props.useAccess('agentTeams/setEnabled')
  const modelAccess=props.useAccess('session/selectModel')
  const root=!child&&!listed
  const teamOK=root && teamAvailable && !!mode
  const team=!!(teamOK && mode.enabled)
  const trigger=useRef(null),pop=useRef(null),keyboardOpen=useRef(false)
  const uid=useId()
  const anchor={'--hx-anchor':'--hx-'+uid.replace(/[^a-zA-Z0-9_-]/g,'')}
  const [view,setView]=useState(null),[error,setError]=useState('')
  const [pending,setPending]=useState(false), [drag,setDrag]=useState(null)
  const [optimistic,setOptimistic]=useState(null)
  const [burst,setBurst]=useState(0)
  const action=useRef(false),automatic=useRef(false)
  const current=snapshot.current
  const provider=current?.provider
  const group=snapshot.groups.find(g=>g.id===provider)
  const model=group?.models.find(m=>m.id===current?.model)
  const name=model?.name||current?.model||(snapshot.status==='loading'?'加载中…':'选择模型')
  const levels=effortList(model,provider)
  const id=current?.reasoningEffort??model?.reasoning?.defaultEffort
  const index=levels.findIndex(l=>l.id===id)
  const saved=levels[index]?.name||id||snapshot.retainedEffort
  const loop=!!data?.enabled && root
  const currentLabel=loop?'Persistent':saved
  const preview=levels[drag?.index??optimistic??index]
  const level=loop?'Persistent':preview?.id==='max'?'Max':'Other'
  const title=loop?'Persistent':preview?.name||saved||'默认'
  const chosen=loop?'Persistent':id==='max'?'Max':'Other'
  const locked=props.locked||!available
  const busy=locked||saving||pending||snapshot.pending!=null
  const resetIdx=levels.findIndex(l=>l.id==='max')
  const target=resetIdx>=0?resetIdx:levels.findIndex(l=>l.id===model?.reasoning?.defaultEffort)
  const resetName=levels[target]?.name||'默认'
  const close=focus=>{
    setDrag(null);setView(null);setError('')
    if(focus)trigger.current?.focus({preventScroll:true})
  }
  const show=v=>{setError('');setDrag(null);setView(v)}
  const back=()=>{setDrag(null);setError('');setView(v=>v?'main':null)}
  usePlacement(trigger,pop,view,close)
  useEffect(()=>{if(opened && root)bus.refresh()},[goal?.goal?.revision,goal?.goal?.id,opened,root,bus])
  useEffect(()=>{if(locked)close(false)},[locked])
  useEffect(()=>{setDrag(null)},[provider,current?.model,loop])
  useLayoutEffect(()=>{
    if(!view)return
    const node=pop.current
    if(view==='main' && !keyboardOpen.current) {node?.focus({preventScroll:true});return}
    const query=view==='model'?'.search,.choice[aria-checked=true]':view==='main'?(loop?'.loop':'.amount:not(:disabled)'):'.back'
    const focus=node?.querySelector(query)||node?.querySelector('.model')||node
    if(focus?.type!=='search' && !(focus?.className==='search' && matchMedia('(pointer:coarse)').matches))
      focus?.focus({preventScroll:true})
  },[view])
  // A disabled control can lose focus to <body> during a Remote write.
  // Keep the popup keyboard accessible even when a save resolves after focus was dropped.
  useLayoutEffect(()=>{
    const node=pop.current
    if(!node || !view)return
    const doc=node.ownerDocument
    if(!busy && doc.activeElement===doc.body)node.focus({preventScroll:true})
    const fallback=e=>{
      if(e.key==='Escape' && (e.target===doc.body || e.target===doc.documentElement))keys(e)
    }
    doc.addEventListener('keydown',fallback,true)
    return ()=>doc.removeEventListener('keydown',fallback,true)
  },[view,busy,drag])
  async function perform(fn) {
    if(action.current||busy)return
    action.current=true
    setError('');setPending(true)
    try {await fn()}
    catch(e){setError(e?.message||'操作失败，请重试。')}
    finally{action.current=false;setPending(false);setOptimistic(null)}
  }
  async function select(p,m,effort) {
    if(!available || !modelAccess)throw new Error('当前会话不能更换模型。')
    const response=await directory.select({provider:p,model:m,...effort===undefined?{}:{reasoningEffort:effort}})
    if(!response?.ok) throw new Error(response?.error?.code==='session/writer-held'?'该会话正在其他窗口使用。':response?.error?.message||'模型选择未保存。')
  }
  async function choose(i){
    if(!current || !levels[i] || i===index)return
    setOptimistic(i)
    await select(provider,current.model,levels[i].id)
    if(levels[i].id==='max')setBurst(n=>n+1)
  }
  function pickEffort(i){
    if(!current||!levels[i]||!modelAccess)return
    void perform(async()=>{
      // Stop continuation first. Even if the provider then rejects the new
      // effort, a live automatic goal must not continue against user intent.
      if(loop){await bus.save(false);bus.override=null}
      try {await choose(i)}
      catch(e){throw loop?new Error('已退出持续模式。'+e.message):e}
    })
  }
  function pick(p,m){
    void perform(async()=>{
      if(p!==provider || m.id!==current?.model)await select(p,m.id,m.reasoning?.defaultEffort)
      back()
    })
  }
  async function setTeam(enabled) {
    const reply=await saveTeam(enabled)
    if(!reply?.ok)throw new Error(reply?.error?.message||'团队协作设置未保存。')
  }
  function toggleTeam(reset=false,confirmed=false){
    if(team && selection?.lastUsed!=null && !confirmed){
      show(reset?'confirmReset':'confirm')
      return
    }
    void perform(async()=>{
      if(reset) {
        if(loop){await bus.save(false);bus.override=null}
        if(team)await setTeam(false)
        await choose(target)
      } else await setTeam(!team)
      if(confirmed)back()
    })
  }
  async function enter(auto=false){
    const pref=data?.effort
    const target=levels.find(l=>l.id===pref)
    const change=!!(current&&pref!=='current'&&target&&target.id!==id&&modelAccess)
    const original=change?{provider,model:current.model,effort:current.reasoningEffort,applied:pref}:null
    if(change)await select(provider,current.model,pref)
    try {
      await bus.save(true,undefined,{auto})
      bus.override=original
    } catch(e) {
      const active=directory.store.getSnapshot().current
      if(change&&active?.provider===provider&&active.model===current.model&&active.reasoningEffort===pref)
        await select(provider,current.model,original.effort)
      throw e
    }
  }
  async function leave(){
    const previous=bus.override
    await bus.save(false)
    bus.override=null
    if(previous&&modelAccess&&current&&previous.provider===provider&&previous.model===current.model&&id===previous.applied)
      await select(provider,current.model,previous.effort)
  }
  const toggle=()=>{void perform(()=>loop?leave():enter())}
  useEffect(()=>{
    if(!data?.autoStart||automatic.current||!root||!opened||!current||!model||busy||
        loop||!modelAccess||selection?.lastUsed!=null)return
    automatic.current=true
    void perform(()=>enter(true))
  },[data?.autoStart,root,opened,current,model,busy,loop,modelAccess,selection?.lastUsed])
  function keys(e){
    e.stopPropagation()
    if(e.key==='Escape'){
      e.preventDefault()
      if(drag)setDrag(null)
      else if(view!=='main')back()
      else close(true)
    } else if(e.key==='Tab') {
      const items=[...pop.current.querySelectorAll('button:not(:disabled),input:not(:disabled)')]
      if(!items.length)return
      const at=items.indexOf(e.target)
      if(e.shiftKey && at<=0 || !e.shiftKey && (at===items.length-1 || at<0)){
        e.preventDefault()
        items[e.shiftKey?items.length-1:0].focus()
      }
    }
  }
  if(!available)return null
  const frame={'data-team':team,'data-chosen':chosen,'data-level':level,'data-holding':!!drag,'data-animate':true}
  const aria=[name,currentLabel,team?'智能体团队协作':null].filter(Boolean).join(' · ')
  const teamLocked=!teamOK||!access||!selection
  const main=()=>h(Group,null,
    teamOK ? btn('corner bolt',{'aria-label':'智能体团队协作','aria-pressed':team,disabled:busy||teamLocked,onClick:()=>toggleTeam()},
      h('span',{className:'icon'},icon('bolt')),help('智能体团队协作 · '+(team?'开启':'关闭'))) : null,
    btn('corner undo',{'aria-label':'恢复初始档位',disabled:busy||team&&teamLocked||!modelAccess,onClick:()=>toggleTeam(true)},
      h('span',{className:'icon'},icon('reset',17)),help('恢复默认设置 · '+resetName)),
    btn('title',{'aria-label':'持续设置与用量','aria-live':'polite',title:'持续设置与用量',disabled:busy||!root||!data,onClick:()=>show('limits')},
      h('span',null,title)),
    h('div',{className:'modelrow'},btn('model',{'aria-label':'切换模型','aria-haspopup':'menu',disabled:busy,onClick:()=>show('model')},h('span',null,name),icon('right',10))),
    h('div',{className:'warning','aria-hidden':level!=='Max'},h('span',null,'使用额度消耗更快')),
    h(Rail,{levels,idx:optimistic??index,busy,loop,team,drag,setDrag,canLoop:!!data&&root&&(!data.reason||loop),
      canPick:!!current&&!!modelAccess,burst,onPick:pickEffort,onLoop:toggle}),
    root&&connectionError&&!error?h('div',{className:'notice alert'},connectionError,' ',btn('action',{onClick:bus.refresh},'重试')):null,
    root && !error && !loop?info(data?.reason||data?.note):null,
    !model && snapshot.status==='error'?info('加载模型失败，可在模型列表重试。',true):null)
  const content=()=>{
    if(view==='main')return main()
    if(view==='model')return h(Models,{snap:snapshot,pick,back,busy:busy||!modelAccess,resolve,
      reload:()=>{void perform(()=>directory.load())}})
    if(view==='limits')return h(Limits,{data,busy,back,effort:saved||'默认',
      save:(limits,inherit)=>{void perform(async()=>{await bus.save(loop,limits,{inherit});back()})}})
    return h(Group,null,head('关闭智能体团队协作？',back),
      info('将停止共享任务工具和团队协调指令，可能影响当前任务和缓存复用，增加后续开销。'),
      view==='confirmReset'?info('同时退出持续模式并恢复 '+resetName+'。'):null,
      h('div',{className:'buttons'},btn('action',{onClick:back},'取消'),
        btn('action primary',{disabled:busy||teamLocked,onClick:()=>toggleTeam(view==='confirmReset',true)},'确认关闭')))
  }
  return h('div',{className:'hx-v1 hx-seat'},
    h('div',{className:'hx-frame',...frame},
      btn('trigger',{ref:trigger,style:anchor,'aria-label':aria,title:aria,'aria-haspopup':'dialog','aria-expanded':!!view,
        'aria-controls':view?uid:undefined,'aria-busy':!!(saving||pending||snapshot.pending),disabled:locked,
        onClick:e=>{
          keyboardOpen.current=e.detail===0
          if(view)close(true)
          else{if(root)bus.refresh();if(snapshot.status==='idle')directory.load().catch(()=>{});show('main')}
        },
        onKeyDown:e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();keyboardOpen.current=true;show('main')}
          if(e.key==='Escape'&&view){e.preventDefault();e.stopPropagation();close(true)}}},
        h('span',{className:'mini'},icon(loop?'infinity':'steps',16)),
        team?icon('bolt',13,'zap'):null,labelBadge(model,resolve),
        h('span',{className:'name'},h('span',{className:'normal'},name),h('span',{className:'short'},name.replace(/^DeepSeek-/i,''))),
        currentLabel?h('span',{className:'readout'},currentLabel):null,icon(busy?'pending':'up',12,'arr'))),
    view?h(Portal,null,
      h('div',{className:'hx-bounds',style:anchor},
        h('div',{className:'hx-v1 hx-pop',id:uid,role:'dialog','aria-label':'推理等级与模型',ref:pop,tabIndex:-1,
          onKeyDown:keys,onPointerDown:e=>e.stopPropagation(),onClick:e=>e.stopPropagation()},
          h('div',{className:'hx-frame',...frame},
            h('div',{className:'sheet '+(view==='main'?'picker':'list scroll')},
              content(),info(error,true)))))):null)
}

// The Remote namespace is optional and has its own Cordis lifetime.
// Calls must use the injected scope, including after a service remount.
function bindTeams(ctx) {
  const listeners=new Set()
  let write=null
  const update=fn=>{write=fn;for(const notify of listeners)notify()}
  ctx.inject(['remote','remote.agentTeams'],scope=>{
    scope.effect(()=>{
      const send=(id,enabled)=>scope.remote.agentTeams.setEnabled(id,enabled)
      update(send)
      return ()=>{if(write===send)update(null)}
    },'推一下 · 智能体团队协作')
  })
  return {
    available:()=>write!==null,
    subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    async set(id,enabled){
      if(!write)throw new Error('智能体团队协作暂不可用。')
      return write(id,enabled)
    }
  }
}

function apply(ctx) {
  const teams=bindTeams(ctx)
  const live=new Set(),connections=new WeakMap()
  function getBus(sessionId) {
    const session=ctx.sessions.binding(sessionId)?.session
    if(!session)return null
    if(!connections.has(session))connections.set(session,connection(sessionId,live))
    return connections.get(session)
  }
  ctx.effect(()=>{
    const css=document.createElement('style')
    css.dataset.tuiyixia=VERSION
    css.textContent=STYLE
    document.head.append(css)
    return ()=>{
      for(const bus of [...live])bus.destroy()
      css.remove()
    }
  },'推一下 · 界面样式与会话订阅')
  ctx.on('connection/reset',()=>{for(const bus of live)bus.refresh()})
  ctx.slots.inject('plugins.bundle.config',()=>ctx.slots.register({
    name:'plugins.bundle.config',key:'dsh-tuiyixia',
    inject:()=>({changed:()=>{for(const bus of live)bus.refresh()}})
  },PreferencesPage))
  ctx.slots.inject('conversation.input.model',()=>ctx.slots.register({
    name:'conversation.input.model',priority:-40,
    inject:sessionId=>{
      const child=ctx.sessions.subagentAddress(sessionId)
      const bus=getBus(sessionId)
      return {
        bus,available:!child||child.mode==='continuable',
        directory:ctx.modelDirectories.directoryFor(sessionId),
        resolve:text=>ctx.locale.resolveText(text),
        teams,saveTeam:on=>teams.set(sessionId,on)
      }
    }
  },function Seat(props){return props.bus?h(Picker,{...props,key:props.sessionId}):null}))
  ctx.slots.inject('conversation.input.dock',()=>ctx.slots.register({
    name:'conversation.input.dock',id:'tuiyixia.clock',order:30,inject:sessionId=>({bus:getBus(sessionId)})
  },Dock))
}
