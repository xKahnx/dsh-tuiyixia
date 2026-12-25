const pictures={
  bolt:'M13.4 2.2 3.8 14c-.35.5-.05 1.1.58 1.1h6.8l-1 6.15c-.12.75.65 1.06 1.12.5l9.28-11.7c.35-.45.04-1.12-.55-1.12h-6.7l1.2-6.25c.12-.65-.72-1.06-1.13-.48Z',
  reset:'M3.5 4v5.45h5.4M3.8 9.15a9 9 0 1 1 .9 7.73',
  infinity:'M12 12C9.7 9 8.1 7.8 6.1 7.8a4.2 4.2 0 0 0 0 8.4c2 0 3.6-1.2 5.9-4.2s3.9-4.2 5.9-4.2a4.2 4.2 0 0 1 0 8.4c-2 0-3.6-1.2-5.9-4.2Z',
  right:'m8.5 5 7 7-7 7',back:'m15 5-7 7 7 7',check:'m5 12 4 4 10-10',up:'m5 15 7-7 7 7',
  pending:'M20.5 12A8.5 8.5 0 1 1 12 3.5',steps:'M3 18v-4M9 18V9M15 18V5M21 18V2'
}
const icon=(name,size=16,cls)=>h('svg',{className:cls,viewBox:'0 0 24 24',width:size,height:size,'aria-hidden':true},h('path',{d:pictures[name]}))
const help=text=>h('span',{role:'tooltip',className:'help'},text)
const btn=(className,props,...kids)=>h('button',{className,type:'button',...props},...kids)
const info=(message,alert=false)=>message?h('div',{className:'notice'+(alert?' alert':''),role:alert?'alert':'status'},message):null
const head=(title,back)=>h('div',{className:'list-head'},btn('back',{'aria-label':'返回推理等级',onClick:back},icon('back')),title)
function labelBadge(model,resolve) {
  const text=model?.badge?.text
  if(!text)return null
  const value=resolve(text)
  return value?h('span',{className:'tag',title:value},value):null
}
function effortList(model,provider) {
  const r=model?.reasoning
  if(!r?.efforts?.length)return []
  const official=['deepseek-account','deepseek-official'].includes(provider)
  const rows=r.efforts.filter(e=>!official || e.id!=='off' || r.defaultEffort==='off')
  if(r.defaultEffort===undefined)return [{id:undefined,name:'默认'},...rows]
  return rows
}

function Rail({levels,idx,busy,loop,team,onPick,onLoop,canLoop,canPick,drag,setDrag,burst}) {
  const control=useRef(null),fx=useRef(null),hold=useRef(null)
  const index=drag?.index??Math.max(0,idx)
  const peak=levels[index]?.id==='max'
  const state={index,peak,team,loop,x:drag?.x,count:levels.length}
  const disabled=busy||!canPick||loop||levels.length<2
  useLayoutEffect(()=>{
    if(!control.current)return
    const motion=fx.current=makeMotion(control.current,state)
    return ()=>{motion.destroy();fx.current=null}
  },[levels.length,levels.length===0&&loop])
  useLayoutEffect(()=>{
    fx.current?.change(state)
    if(loop||!peak)fx.current?.clearRing()
  },[team,loop,index,peak,drag,levels.length])
  const lastBurst=useRef(burst)
  useLayoutEffect(()=>{
    if(lastBurst.current!==burst)fx.current?.burst()
    lastBurst.current=burst
  },[burst])
  function cancel() {
    if(!hold.current)return
    hold.current=null
    setDrag(null)
  }
  useLayoutEffect(()=>{if(disabled || drag===null)cancel()},[disabled,drag])
  const move=e=>{
    if(!hold.current || hold.current.id!==e.pointerId || disabled)return
    const d=fx.current.move(e.clientX,hold.current.offset)
    setDrag(d)
    return d
  }
  function start(e) {
    if(disabled || e.button!==0 || !e.isPrimary || hold.current)return
    e.preventDefault()
    e.currentTarget.focus({preventScroll:true})
    e.currentTarget.setPointerCapture(e.pointerId)
    const delta=e.clientX-e.currentTarget.getBoundingClientRect().left-fx.current.current()
    hold.current={id:e.pointerId,offset:Math.abs(delta)<16?delta:0}
    move(e)
  }
  function end(e) {
    const d=move(e)
    if(!d)return
    cancel()
    if(d.index!==idx)onPick(d.index)
  }
  const loopButton=btn('loop',{'aria-label':'持续模式','aria-pressed':loop,disabled:busy||!canLoop,onClick:onLoop},
    help(loop?'退出持续模式':'Persistent'),h('span',{className:'disc'},icon('infinity',18)))
  if(!levels.length && !loop)return h('div',{className:'control'},h('span',{className:'fixed'},'模型默认推理'),loopButton)
  return h('div',{className:'control',ref:control},
    h('div',{className:'rail','aria-hidden':true,hidden:loop}),
    h('canvas',{className:'particles',width:508,height:54,'aria-hidden':true}),
    h('span',{className:'grip','aria-hidden':true}),
    h('input',{className:'amount',type:'range',min:0,max:Math.max(0,levels.length-1),step:1,value:index,
      'aria-label':'推理等级','aria-valuetext':loop?'Persistent':levels[index]?.name,disabled,
      onPointerDown:start,onPointerMove:move,onPointerUp:end,onPointerCancel:cancel,onLostPointerCapture:cancel,onBlur:cancel,
      onChange:e=>{if(!hold.current&&!disabled)onPick(Number(e.target.value))}}),
    loop&&levels.length>0?h('div',{className:'hx-zones',role:'group','aria-label':'选择推理等级并退出持续模式'},
      levels.map((level,i)=>btn('hx-zone',{key:level.id??i,'aria-label':'退出持续模式并切换至 '+level.name,
        title:level.name,disabled:busy||!canPick||!canLoop,onClick:()=>onPick(i)}))):null,
    loopButton)
}

function Models({snap,pick,back,busy,reload,resolve}) {
  const [filter,search]=useState('')
  const rank=g=>g.id==='deepseek-account'?0:g.id==='deepseek-official'?1:2
  const groups=[...snap.groups].sort((a,b)=>rank(a)-rank(b)).map(g=>({...g,models:g.models.filter(m=>
    (m.name+' '+m.id+' '+g.name).toLowerCase().includes(filter.trim().toLowerCase()))})).filter(g=>g.models.length)
  const find=snap.groups.reduce((n,g)=>n+g.models.length,0)>4
  const focusRow=e=>{
    const menu=e.currentTarget
    const rows=[...menu.querySelectorAll('.choice:not(:disabled)')]
    const i=rows.indexOf(menu.ownerDocument.activeElement)
    if(e.key==='Enter' && i<0 && e.target.tagName==='INPUT' && rows.length) {
      e.preventDefault()
      rows[0].click()
    }
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key) || !rows.length)return
    if(['ArrowLeft','ArrowRight'].includes(e.key) && e.target.tagName==='INPUT')return
    e.preventDefault()
    const forward=e.key==='ArrowDown'||e.key==='ArrowRight'
    rows[i<0?(forward?0:rows.length-1):(i+(forward?1:-1)+rows.length)%rows.length].focus()
  }
  return h('div',{onKeyDown:focusRow},head('模型',back),
    find?h('input',{className:'search',placeholder:'搜索模型','aria-label':'搜索模型',value:filter,onChange:e=>search(e.target.value)}):null,
    h('div',{role:'menu','aria-label':'模型'},groups.map(g=>h(Group,{key:g.id},
      snap.groups.length>1?h('div',{className:'group-name'},g.id==='deepseek-account'?'DeepSeek 账户':g.name):null,
      g.models.map(m=>btn('choice',{role:'menuitemradio',key:m.id,disabled:busy,title:m.name,
        'aria-checked':g.id===snap.current?.provider&&m.id===snap.current?.model,onClick:()=>pick(g.id,m)},
        h('span',null,m.name),labelBadge(m,resolve),icon('check',17)))))),
    !groups.length?info(snap.status==='loading'?'模型加载中…':'没有匹配的模型'):null,
    snap.failures?.map(f=>h('div',{key:f.id,className:'notice'},f.name+' 暂不可用')),
    snap.error || snap.failures?.length || !snap.groups.length ?
     h('div',{className:'buttons'},btn('action',{onClick:reload,disabled:busy||snap.status==='loading'},'重新加载')):null)
}

const limitFields=[
  ['rounds','自动续跑轮数',1,256,1],['minutes','最长时间（分钟）',1,1440,1],
  ['yuan','参考金额（元）',.01,500,.01],['tokens','Token 上限',1,100000000,1],['repeats','相同结果停跑轮数',2,20,1]
]
function Limits({data,busy,save,back,effort}) {
  const [values,setValues]=useState(()=>data?.limits)
  const [inherit,setInherit]=useState(false)
  if(!data || !values)return h(Group,null,head('持续设置',back),info('请稍后重新打开设置。'))
  const b=data.usage,l=data.limits
  const percentage=b?Math.min(1,Math.max(b.yuan/l.yuan,b.tokens/l.tokens,b.rounds/l.rounds)):0
  return h(Group,null,head('持续设置',back),
    h('form',{className:'limits',onSubmit:e=>{
      e.preventDefault()
      if(!busy && !data.active){
        const edited=Object.fromEntries(limitFields.map(([k])=>[k,Number(values[k])]))
        const follow=inherit||(!data.customLimits&&limitFields.every(([k])=>edited[k]===data.defaultLimits?.[k]))
        save(follow?undefined:edited,follow)
      }
    }},
    h('div',{className:'summary'},
      h('strong',null,'∞  ',data.enabled?'持续已开启':'持续已关闭',' · ',effort),
      b?h(Group,null,h('div',null,b.rounds+' 轮续跑 · '+b.calls+' 次请求'+(b.children?'（含子任务 '+b.children+' 次）':'')),
          h('progress',{value:percentage,max:1,'aria-label':'用量上限占比'}),
          h('div',null,b.tokens.toLocaleString()+' Token · '+(!b.calls?'等待用量':b.unpriced===b.calls?'暂无估价':('约 ¥'+b.yuan.toFixed(4)))),
          b.unpriced?h('div',null,'其中 '+b.unpriced+' 次请求缺少用量或价格。'):null)
        :h('div',null,'开启后，从下一次发送开始。'),
      data.note?h('div',null,data.note):null),
    limitFields.map(([k,title,min,max,step])=>h('label',{key:k},title,
      h('input',{className:'field',type:'number',name:k,value:values[k],min,max,step,required:true,disabled:busy||data.active,
        onChange:e=>{setInherit(false);setValues({...values,[k]:e.target.value})}}))),
    h('small',null,'按已报告用量和 DeepSeek API 高峰价估算。单次请求可能超出上限，未知价格只计用量。'),
    data.active?h('small',null,'请在目标栏暂停后修改。恢复时会重新计算本次预算，原生目标的总轮数限制仍生效。'):
      h('div',{className:'buttons'},
        data.defaultLimits?btn('action hx-inherit',{disabled:busy||inherit,onClick:()=>{
          setValues(data.defaultLimits);setInherit(true)
        }},inherit?'已选默认值':'用默认值'):null,
        btn('action',{onClick:back},'取消'),btn('action primary',{type:'submit',disabled:busy},'保存设置'))))
}
