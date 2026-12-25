import {test} from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
import vm from 'node:vm'
import {source,modules,host,waitFor} from './lab.mjs'

const read=(base,file)=>fs.readFileSync(path.join(base,file),'utf8')
const pkg=JSON.parse(read(source,'package.json'))
const loaderId='@deepseek-ai/dsh-client-modules'
function realm(){
  const marks=new Set()
  const document={createElement:tag=>({tag,dataset:{},remove(){marks.delete(this)}}),head:{append:node=>marks.add(node)}}
  const target={mode:'queue',pendingQueue:[],load:m=>target.pendingQueue.push(m)}
  const box=vm.createContext({window:{__ModuleLoader__:target},document,console,queueMicrotask,AbortController,performance,
    setTimeout,clearTimeout,URL,Promise,Symbol,structuredClone})
  function evaluate(name){
    const base=path.join(modules,name,'lib')
    for(const f of fs.readdirSync(base).filter(f=>/^client.*\.js$/.test(f)))
      vm.runInContext(read(base,f),box,{filename:name+'/'+f})
  }
  evaluate('dsh-client-modules')
  const core=target.pendingQueue.pop().factory(()=>{throw Error('Unexpected external')})
  const decl=core.parseDshClient(pkg.name,pkg.dsh.client)
  assert.deepEqual([...decl.inject],pkg.dsh.client.inject)
  const reactId='@deepseek-ai/dsh-client-ui-react'
  const ids=[reactId,...decl.inject,pkg.name]
  const rows=ids.map(id=>({id,url:'fixture:'+id,initialUrl:'fixture:'+id,rev:'local',inject:id===pkg.name?decl.inject:[],
    external:[],isolation:{script:false,style:false}}))
  const manifest={rev:'qa',modules:rows,plugins:rows.map(r=>({id:r.id,inject:r.inject,immediately:r.id===reactId}))}
  evaluate('dsh-client-ui-react')
  const react=target.pendingQueue.splice(0)
  const system=new core.ClientModuleSystem({
    manifest,registrationTarget:target,bootstrapModule:{id:loaderId,exports:core},
    staticModules:react,
    loadBundle:async url=>{throw Error('Unexpected transport '+url)}
  })
  for(const id of decl.inject)target.load({id,factory:()=>({})})
  vm.runInContext(read(source,'client.js'),box,{filename:'dsh-tuiyixia/client.js'})
  return {box,target,system,marks,evaluate}
}

test('33 · DSH ClientModuleSystem 能读取 web 声明和执行打包后的客户端工厂',async()=>{
  const {system}=realm()
  const client=await system.import(pkg.name+'/client')
  assert.equal(typeof client.apply,'function')
  assert([...client.inject].includes('modelDirectories'))
  assert.equal(client,await system.import(pkg.name))
})

async function withSlots(check){
  const {box,target,system,marks,evaluate}=realm()
  const client=await system.import(pkg.name)
  const cordis=host('cordis')
  const ctx=new cordis.Context()
  try {
    const rows={}
    target.load=r=>{rows[r.id]=r}
    evaluate('dsh-client-ui-slots')
    evaluate('dsh-client-ui-renderer')
    const ext={
      '@deepseek-ai/cordis':cordis,
      '@deepseek-ai/dsh-client-ui-slots/client':rows['@deepseek-ai/dsh-client-ui-slots'].factory(()=>{}),
      'react':await system.import('react'),'react/jsx-runtime':await system.import('react/jsx-runtime'),
      'react-dom':{},'react-dom/client':{}
    }
    const {SlotRegistry}=rows['@deepseek-ai/dsh-client-ui-renderer'].factory(k=>ext[k])
    new SlotRegistry(ctx)
    const mount=async (plugin=client)=>{
      const f=ctx.plugin(plugin)
      await f.await()
      if(f.error)throw f.error
      return f
    }
    await check({box,marks,ctx,client,mount})
  } finally {await ctx.fiber.dispose()}
}

test('34 · 真实 Cordis 和 SlotRegistry 验证延迟声明、重复装卸和原生槽位回退',async()=>{
  await withSlots(async({ctx,client,box,marks,mount})=>{
    for(const key of client.inject)if(key!=='slots')ctx.provide(key,{})
    const first=await mount()
    const key='conversation.input.model',dock='conversation.input.dock'
    assert.equal(ctx.slots.entries(key).length,0)
    const drop=ctx.slots.register({name:'root',children:{[key]:{kind:'single',scope:'session'},[dock]:{kind:'list',scope:'session'}}},()=>null)
    const original=()=>null
    ctx.slots.register({name:key,children:{'conversation.input.model.options':{kind:'list',scope:'session'}}},original)
    ctx.slots.register({name:dock,id:'goal',order:10},()=>null)
    for(let i=0;i<3;i++){
      const fiber=i===0?first:await mount()
      assert.equal(marks.size,1)
      assert.equal(ctx.slots.entries(key).length,2)
      assert.equal(ctx.slots.entriesOfSlot(key)[0].options.priority,-40)
      assert.equal(ctx.slots.entriesOfSlot(dock).length,2)
      assert.equal(ctx.slots.entriesOfSlot(dock).find(e=>e.options.id==='tuiyixia.clock').options.order,30)
      await fiber.dispose()
      assert.equal(marks.size,0)
      assert.equal(ctx.slots.entriesOfSlot(key)[0].component,original)
      assert.equal(ctx.slots.entriesOfSlot(dock).length,1)
      assert.equal(ctx.slots.entriesOfSlot(dock)[0].options.id,'goal')
    }
    drop()
    assert.equal(ctx.slots.entries(key).length,0)
    assert.equal(box.document.head.append instanceof Function,true)
  })
})

test('44 · 插件详情的根级配置插槽按包名延迟接入，注销不影响其他插件',async()=>{
  await withSlots(async({ctx,client,mount})=>{
    for(const key of client.inject)if(key!=='slots')ctx.provide(key,{})
    const plug=await mount()
    const slot='plugins.bundle.config'
    const register=()=>ctx.slots.register({name:'root',children:{[slot]:{kind:'keyed',scope:'root'}}},()=>null)
    const drop=register()
    const other=ctx.slots.register({name:slot,key:'other-test-plugin'},()=>null)
    const find=()=>ctx.slots.entries(slot).find(x=>x.options.key===pkg.name)
    const entry=find()
    assert.equal(entry.options.key,'dsh-tuiyixia')
    assert.equal(typeof entry.inject().changed,'function')
    assert.equal(typeof entry.component,'function')
    await plug.dispose()
    assert.equal(find(),undefined)
    assert.equal(ctx.slots.entries(slot).length,1)
    other()
    drop()
  })
})

// Exercise the same traced Remote namespace as DSH. Only the transport is local.
async function withTeamGateway(check){
  await withSlots(async({ctx,mount})=>{
    const calls=[]
    const unexpected=()=>{throw Error('Unexpected connection')}
    ctx.provide('connection',{interactions:'none',generation:{getSnapshot:()=>undefined},
      rpc:{open:unexpected,async call(path,method,payload){
        calls.push({path,method,args:{...payload.args}})
        return {ok:true,value:undefined}
      }},openWebSocket:unexpected})
    await mount(host('dsh-typert-registry/lib/client.node.js'))
    await mount(host('dsh-api-gateway/lib/client.node.js'))
    const team=host('dsh-agent-team/lib/typert.remote-client.js').default
    const addTeam=()=>ctx.remote.$mount(team)
    const key='conversation.input.model'
    ctx.slots.register({name:'root',children:{[key]:{kind:'single',scope:'session'},'conversation.input.dock':{kind:'list',scope:'session'}}},()=>null)
    const sessions=new Map([['A',{session:{}}],['B',{session:{}}]])
    ctx.provide('sessions',{binding:id=>sessions.get(id),subagentAddress:()=>undefined})
    ctx.provide('modelDirectories',{directoryFor:()=>({})})
    ctx.provide('locale',{resolveText:t=>t})
    const seat=id=>ctx.slots.entriesOfSlot(key)[0].inject(id)
    await check({mount,addTeam,seat,calls})
  })
}

test('35 · Cordis 与 DSH 原生 Remote 网关按当前会话实际调用团队开关',async()=>{
  await withTeamGateway(async({mount,addTeam,seat,calls})=>{
    await addTeam()
    await mount()
    const a=seat('A'), b=seat('B')
    assert.equal((await a.saveTeam(true)).ok,true)
    assert.equal((await b.saveTeam(true)).ok,true)
    assert.equal((await a.saveTeam(false)).ok,true)
    assert.deepEqual(calls,[['A',true],['B',true],['A',false]].map(([agentId,enabled])=>({
      path:'/api',method:'agentTeams/setEnabled',args:{agentId,enabled}
    })))
  })
})

test('36 · 团队服务延迟、卸载与重载保留选择器，旧服务不再写入',async()=>{
  await withTeamGateway(async({mount,addTeam,seat,calls})=>{
    const plugin=await mount()
    const a=seat('A')
    assert(a.bus && a.directory)
    const active=a.teams.available
    const transitions=[]
    const stop=a.teams.subscribe(()=>transitions.push(active()))
    assert.equal(active(),false)
    await assert.rejects(a.saveTeam(true),/暂不可用/)
    const drop=await addTeam()
    await waitFor(active,'late team injection')
    assert.equal((await a.saveTeam(true)).ok,true)
    await drop()
    await waitFor(()=>!active(),'team removal')
    assert.equal(seat('A').bus,a.bus)
    await assert.rejects(a.saveTeam(false),/暂不可用/)
    await addTeam()
    await waitFor(active,'team remount')
    assert.equal((await a.saveTeam(false)).ok,true)
    await plugin.dispose()
    await waitFor(()=>!active(),'selector disposal')
    await assert.rejects(a.saveTeam(true),/暂不可用/)
    stop()
    assert.deepEqual(transitions,[true,false,true,false])
    assert.deepEqual(calls.map(c=>c.args.enabled),[true,false])
  })
})
