// Test shell only. No copy of the composer, catalog or persistence stub is part of the distributable plugin.
window.startLab=ids=>{
  const meta=window.fixturePluginMeta
  const chunks=window.chunks
  function store(value) {
    const listeners=new Set()
    const change=next=>{value=next;for(const f of listeners) f()}
    return {
      getSnapshot:()=>value,subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},set:change,
      update:fn=>{const next=structuredClone(value);fn(next);change(next)}
    }
  }
  const externals={
    '@deepseek-ai/dsh-client-store':{createSnapshotStore:store},
    '@deepseek-ai/dsh-client-ui-primitives/client':{},
    '@deepseek-ai/cordis':{Service:class{}}
  }
  const load=id=>{
    const name=id.replace(/^\.\//,'')
    if(externals[name])return externals[name]
    const entry=chunks.get(name)
    if(!entry)throw Error('Unresolved web dependency '+name)
    return entry.value??=entry.factory(load)
  }
  for(const [name,provider] of Object.entries(chunks.get('@deepseek-ai/dsh-client-ui-react').provides)){
    if(['react','react-dom','react-dom/client','react/jsx-runtime'].includes(name))externals[name]=provider(load)
  }
  const React=load('react'),h=React.createElement
  const {createPortal}=load('react-dom')
  const Root=load('react-dom/client').createRoot(document.getElementById('lab'))
  const Portal=({children})=>createPortal(children,document.body)
  const {SlotCore}=load('@deepseek-ai/dsh-client-ui-slots')
  const native=load('@deepseek-ai/dsh-client-ui-model-selection')
  const slots=new SlotCore()
  const key='conversation.input.model',dock='conversation.input.dock'
  const config='plugins.bundle.config'
  slots.register({name:'root',children:{[key]:{kind:'single',scope:'session'},[dock]:{kind:'list',scope:'session'},
    [config]:{kind:'keyed',scope:'root'}}},()=>null)
  const levels={defaultEffort:'high',efforts:['off','low','high','max'].map(id=>({id,name:id[0].toUpperCase()+id.slice(1)}))}
  const provider='deepseek-official'
  const groups=[{id:provider,name:'DeepSeek API',models:[
    {id:'deepseek-flash',name:'DeepSeek-V4.1-Flash',badge:{text:'1214',tone:'blue'},reasoning:levels},
    {id:'deepseek-v4-pro',name:'DeepSeek-V4-Pro',reasoning:levels}]}]
  const fallback={provider,model:'deepseek-flash',reasoningEffort:'high'}
  const state=window.labUI={selects:[],teams:[],noTeam:false,deny:false,failNext:false,id:ids[0],ids}
  const sessions=new Map()
  async function setTeam(id,enabled){
    state.teams.push({id,enabled})
    if(state.failTeam){state.failTeam=false;return {ok:false,error:{message:'合成协作拒绝'}}}
    const actual=await window.teamFixture(id,enabled)
    sessions.get(id).team.set({enabled:actual})
    return {ok:true}
  }
  const catalog={store:store({status:'ready',value:{groups,default:fallback,failures:[]},error:null}),
    reasoningFor(s){return this.store.getSnapshot().value.groups.find(g=>g.id===s.provider)?.models.find(m=>m.id===s.model)?.reasoning},
    async load(){return this.store.getSnapshot().value}}
  for(const id of ids) {
    const projected=store({pending:null,next:fallback,lastUsed:null})
    const directory=new native.ModelDirectory(async s=>{
      state.selects.push(s)
      if(state.failNext){state.failNext=false;return {ok:false,error:{code:'model-unavailable',message:'合成切换失败'}}}
      const choice=await window.selectFixture(id,s)
      projected.set({next:choice,lastUsed:projected.getSnapshot().lastUsed})
      return {ok:true,value:choice}
    },id,()=>undefined,catalog,projected,()=>false)
    sessions.set(id,{session:{},directory,projected,team:store({enabled:false}),goal:store(null),
      info:store({openState:'open',running:false,subagent:null})})
  }
  const disposers=[]
  const scope={
    sessions:{binding:id=>sessions.get(id),subagentAddress:()=>undefined},
    modelDirectories:{directoryFor:id=>sessions.get(id).directory},remote:{agentTeams:{setEnabled:setTeam}},
    get:key=>key==='remote.agentTeams'&&!state.noTeam?scope.remote.agentTeams:undefined,
    locale:{resolveText:s=>typeof s==='string'?s:s.zh,bind:()=>s=>s,register:()=>()=>{}},
    slots:{inject:(name,fn)=>{if(!slots.spec(name))throw Error('Missing '+name);return fn()},register:(o,c)=>slots.register(o,c)},
    effect:fn=>fn(),plugin:()=>{},inject:(deps,fn)=>{if(!deps.includes('commandUi'))fn(scope)},on:()=>()=>{}
  }
  native.apply(scope)
  const original=slots.entriesOfSlot(key)[0]
  if(!original)throw Error('Native selector did not register')
  const client=load('dsh-tuiyixia')
  const strictRemote={get agentTeams(){throw Error('cannot get property "remote.agentTeams" without inject')}}
  client.apply({...scope,remote:strictRemote,
    inject(deps,fn){
      if(!deps.includes('remote') || !deps.includes('remote.agentTeams'))throw Error('Missing team injection')
      let unbind
      state.provideTeam=enabled=>{
        state.noTeam=!enabled
        if(!enabled){unbind?.();unbind=null}
        else if(!unbind)fn({...scope,effect:attach=>{unbind=attach()}})
      }
      state.provideTeam(true)
      disposers.push(()=>state.provideTeam(false))
    },
    slots:{...scope.slots,inject:(name,fn)=>{disposers.push(scope.slots.inject(name,fn))}},
    effect:fn=>{disposers.push(fn())}})
  const overrides=slots.entriesOfSlot(key)
  if(overrides.length!==1 || overrides[0]===original || slots.entries(key).length!==2)throw Error('Priority conflict')
  const render=(entry,id,extra={})=>{
    const binding=sessions.get(id)
    const use=src=>React.useSyncExternalStore(src.subscribe,src.getSnapshot)
    const props={sessionId:id,locked:false,useDocumentPortal:()=>Portal,useSession:fn=>fn(use(binding.info)),
      useAccess:()=>!state.deny,useSessions:fn=>fn({byId:{[id]:{origin:'root'}}}),
      useProjection:k=>use({modelSelection:binding.projected,agentTeam:binding.team,goal:binding.goal}[k]),
      ...entry.inject?.(id),...extra}
    return h(entry.component,{...props,key:id+entry.options.name})
  }
  function Shell({id}) {
    const binding=sessions.get(id)
    const info=React.useSyncExternalStore(binding.info.subscribe,binding.info.getSnapshot)
    const line=(d,size=18)=>h('svg',{viewBox:'0 0 20 20',width:size,height:size,stroke:'currentColor',strokeWidth:1.55,strokeLinecap:'round',strokeLinejoin:'round',fill:'none'},h('path',{d}))
    return h(React.Fragment,null,
      render(slots.entriesOfSlot(dock).find(x=>x.options.id==='tuiyixia.clock'),id),
      h('div',{'data-composer-card':''},
        h('div',{className:'fixture-hint'},'和 DSH 一起工作'),
        h('div',{className:'fixture-bar'},
          h('div',{className:'fixture-left'},line('M3.5 10h13M10 3.5v13'),h('span',{className:'fixture-permit'},'帮我批准')),
          render(slots.entriesOfSlot(key)[0],id),
          h('div',{className:'fixture-mic'},line('M7 5a3 3 0 1 1 6 0v5a3 3 0 1 1-6 0zM4 9a6 6 0 0 0 12 0M10 15v3',16)),
          h('div',{className:'fixture-send'+(info.running?'':' idle')},info.running?null:line('M10 17V3m-6 6 6-6 6 6')))))
  }
  state.render=(id=state.id)=>{state.id=id;Root.render(h(Shell,{id}))}
  state.showSettings=()=>{
    const entry=slots.entries(config).find(x=>x.options.key==='dsh-tuiyixia')
    if(!entry)throw Error('No plugin config entry')
    document.getElementById('lab').classList.add('settings-lab')
    Root.render(h('article',{'data-plugin-detail':'dsh-tuiyixia'},
      h('div',{className:'fixture-summary'},h('b',null,meta.title),h('span',null,meta.description)),
      h('div',{className:'fixture-sections'},
        h('div',{className:'fixture-doc'},meta.title),
        h('section',{'data-plugin-config':''},h(entry.component,{view:'page',...entry.inject?.()})))))
  }
  state.hideSettings=(id=state.id)=>{document.getElementById('lab').classList.remove('settings-lab');state.render(id)}
  state.info=patch=>sessions.get(state.id).info.update(s=>Object.assign(s,patch))
  state.used=()=>sessions.get(state.id).projected.update(s=>{s.lastUsed=s.next})
  state.external=selection=>sessions.get(state.id).projected.update(s=>{s.next=selection})
  state.more=()=>catalog.store.update(s=>{s.value.groups.push({id:'fixture',name:'其他提供方',models:Array.from({length:5},(_,i)=>({id:'offline-'+i,name:'测试模型 '+i}))})})
  state.dispose=()=>{
    Root.unmount()
    for(const stop of disposers.reverse())if(typeof stop==='function')stop()
    for(const {directory} of sessions.values())directory.dispose()
    return slots.entriesOfSlot(key)[0]===original && slots.entriesOfSlot(dock).length===0 &&
      slots.entries(config).length===0 && !document.querySelector('style[data-tuiyixia]')
  }
  state.render()
}
