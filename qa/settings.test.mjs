import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import {lab,waitFor,prompt} from './lab.mjs'
import {source} from './lab.mjs'
import {pathToFileURL} from 'node:url'
const {Preferences}=await import(pathToFileURL(path.join(source,'lib/preferences.js')))
const standard={rounds:30,minutes:120,yuan:5,tokens:1000000,repeats:3}
const changed={rounds:16,minutes:189,yuan:4.71,tokens:284000,repeats:4}
const fixture=(label,check,options={})=>test(label,async()=>{
  const l=await lab({config:standard,...options})
  try{await check(l);assert.deepEqual(l.errors,[])}
  finally{await l.stop()}
})
const patch=async(l,v)=>{
  const data=await l.prefs()
  return l.prefs({version:data.version,values:{...data.values,...v}})
}

test('37 · 通过 DSH 原生存储保存和冷启动还原，不写会话或消息',async()=>{
  const a=await lab({config:standard})
  const root=a.storageRoot
  let desired,old
  try {
    const init=await a.prefs()
    assert.deepEqual(init.values,{limits:standard,enabledByDefault:false,effort:'current',progress:'stage',steering:'adjust'})
    assert.deepEqual(init.values,init.initial)
    assert.equal(init.error,undefined)
    assert.deepEqual(fs.readdirSync(root),[])
    desired={limits:changed,enabledByDefault:true,effort:'max',progress:'native',steering:'pause'}
    const saved=await a.prefs({version:init.version,values:desired})
    old=saved.version
    assert.deepEqual(saved.values,desired)
    assert.notEqual(old,init.version)
    assert.equal(a.calls.length,0)
  } finally {await a.stop()}
  assert.deepEqual(fs.readdirSync(root),['dsh_tuiyixia_settings.json'])
  const file=path.join(root,'dsh_tuiyixia_settings.json')
  const durable=JSON.parse(fs.readFileSync(file,'utf8'))
  assert.deepEqual(durable.global,desired)
  assert.deepEqual(durable.tables,{})
  const b=await lab({config:standard,storageRoot:root})
  try {
    const data=await b.prefs()
    assert.deepEqual(data.values,desired)
    assert.deepEqual(data.initial.limits,standard)
    assert.notEqual(data.version,old)
    await assert.rejects(b.prefs({version:old,values:desired}),/重新读取/)
    const agent=await b.agent()
    const s=await b.api(agent)
    assert.deepEqual(s.limits,changed)
    assert.equal(s.effort,'max')
    assert.equal(s.autoStart,true)
    assert.equal(s.enabled,false)
    assert.equal(b.calls.length,0)
  }finally{await b.stop()}
})

fixture('38 · 跨域、非本人、越界、额外参数、旧版本与同时提交不能覆盖设置',async l=>{
  const data=await l.prefs()
  const payload={op:'savePreferences',version:data.version,values:data.values}
  for(const params of [{origin:'https://example.invalid'},{'x-tuiyixia':'invalid'},{'sec-fetch-site':'cross-site'},{'x-test-owner':'unknown'}]){
    const r=await fetch(l.origin+'/api/tuiyixia/v1',{method:'POST',headers:{...l.headers,...params},body:JSON.stringify(payload)})
    assert([401,403].includes(r.status),String(r.status))
  }
  for(const patch of [{enabledByDefault:'true'},{effort:'ultra'},{progress:'writeFile'},{steering:'ignore'},{permissions:'allow'},
    ...[{rounds:0},{minutes:1441},{yuan:.005},{yuan:1.231},{tokens:'10'},{repeats:1},{extra:true}].map(x=>({limits:{...standard,...x}}))]){
    await assert.rejects(l.prefs({...payload,values:{...data.values,...patch}}),e=>e.status===409)
    assert.deepEqual(await l.prefs(),data)
  }
  const result=await Promise.allSettled(['max','low'].map(effort=>l.prefs({...payload,values:{...data.values,effort}})))
  assert.equal(result.filter(x=>x.status==='fulfilled').length,1)
  assert.equal(result.find(x=>x.status==='rejected').reason.status,409)
  assert.notEqual((await l.prefs()).version,data.version)
  assert.equal(l.calls.length,0)
})

fixture('39 · 新默认不追溯已开启、已单独设置或正在运行的会话',async l=>{
  const a=await l.agent(),b=await l.agent(),c=await l.agent(),d=await l.agent()
  await l.api(a)
  await l.set(b,false,{rounds:2})
  await l.set(c,true)
  await l.set(d,true)
  d.followup(prompt('不要改变运行中任务'))
  await waitFor(()=>l.calls.length===1&&!!l.ctx.goals.get(d))
  try{
    const running=await l.api(d)
    await patch(l,{limits:changed,effort:'high',enabledByDefault:true})
    assert.deepEqual((await l.api(a)).limits,changed)
    assert.equal((await l.api(a)).autoStart,false)
    assert.deepEqual((await l.api(b)).limits,{...standard,rounds:2})
    assert.deepEqual((await l.api(c)).limits,standard)
    const kept=await l.api(d)
    assert.deepEqual(kept.limits,standard)
    assert.equal(kept.usage.deadline,running.usage.deadline)
    assert.equal(kept.clock.started,running.clock.started)
    assert.equal(l.ctx.goals.get(d).maxGoalRounds,30)
    await l.set(c,false)
    assert.deepEqual((await l.api(c)).limits,changed)
    assert.deepEqual((await l.api(await l.agent())).limits,changed)
  }finally{d.cancel({kind:'user'});await d.whenIdle()}
},{respond:()=>({text:'工作中',delay:450})})

fixture('40 · 仅空白主会话可应用默认开启，旧会话、已有目标和过期预选不接管',async l=>{
  await patch(l,{enabledByDefault:true})
  const a=await l.agent(),b=await l.agent(),c=await l.agent()
  const offered=await l.api(a)
  assert(offered.autoStart)
  assert.equal(l.calls.length,0)
  const activated=await l.api(a,{op:'set',enabled:true,auto:true,version:offered.version})
  assert(activated.enabled&&!activated.autoStart)
  assert.equal(l.calls.length,0)
  assert.equal(l.ctx.goals.get(a),undefined)
  await l.set(a,false)
  assert.equal((await l.api(a)).autoStart,false)
  b.followup(prompt('普通对话'))
  await b.whenIdle()
  assert(!(await l.api(b)).autoStart)
  const fresh=await l.api(c)
  c.followup(prompt('已经发送'))
  await c.whenIdle()
  await assert.rejects(l.api(c,{op:'set',enabled:true,auto:true,version:fresh.version}),/已开始|已变化/)
  assert(!l.ctx.goals.get(c))
  const d=await l.agent()
  l.ctx.goals.create(d,{objective:'已有任务',maxGoalRounds:1})
  assert.equal((await l.api(d)).autoStart,false)
})

fixture('41 · 进度小结策略随任务设置写入，原生权限要求始终保留',async l=>{
  for(const mode of ['stage','turn','native']){
    await patch(l,{progress:mode})
    const a=await l.agent()
    await l.set(a)
    a.followup(prompt('模拟进度策略'))
    await waitFor(()=>l.calls.length>0&&!!l.ctx.goals.get(a))
    const open=l.calls.at(-1)
    const content=JSON.stringify(open.systemPrompt??open.system??open.messages)
    assert.match(content,/遵守原有权限/)
    assert.equal(content.includes('每个阶段完成时'),mode==='stage')
    assert.equal(content.includes('每轮结束时'),mode==='turn')
    a.cancel({kind:'user'})
    await a.whenIdle()
  }
},{respond:()=>({text:'任务',delay:98})})

fixture('42 · 插话暂停策略保留人工新消息，停止后续自动轮',async l=>{
  await patch(l,{steering:'pause'})
  const a=await l.agent()
  await l.set(a)
  a.followup(prompt('主任务'))
  await waitFor(()=>l.calls.length===1&&!!l.ctx.goals.get(a))
  a.steer(prompt('新的补充说明'))
  await a.whenIdle()
  await delay(70)
  const state=await l.api(a)
  assert(!state.enabled)
  assert.equal(state.clock,null)
  const goal=l.ctx.goals.get(a)
  assert.equal(goal.objective,'主任务')
  assert.equal(goal.phase,'paused')
  assert.equal(goal.roundsStarted,0)
  assert(a.session.snapshotEvents().some(e=>e.type==='user/message'&&JSON.stringify(e.data).includes('新的补充说明')))
},{respond:(_r,n)=>n===1?{tool:'get_goal',delay:120}:{text:'收到补充'}})

fixture('45 · 普通会话忙碌期间的全局变更延后到空闲，显式覆盖可重新跟随默认值',async l=>{
  const a=await l.agent()
  await l.api(a)
  a.followup(prompt('普通任务'))
  await waitFor(()=>l.calls.length===1)
  await patch(l,{limits:changed,effort:'low',enabledByDefault:true})
  assert.deepEqual((await l.api(a)).limits,standard)
  await a.whenIdle()
  const idle=await l.api(a)
  assert.deepEqual(idle.limits,changed)
  assert.equal(idle.effort,'low')
  assert(!idle.autoStart&&!idle.enabled)
  const local=await l.set(a,false,{rounds:3})
  assert(local.customLimits)
  await assert.rejects(l.api(a,{op:'set',version:local.version,enabled:false,limits:{rounds:8},inherit:true}),/来源无效/)
  const latest=await l.api(a,{op:'set',version:local.version,enabled:false,inherit:true})
  assert(!latest.customLimits)
  assert.deepEqual(latest.limits,changed)
  await patch(l,{limits:standard})
  assert.deepEqual((await l.api(a)).limits,standard)
},{respond:()=>({text:'普通会话',delay:260})})

test('43 · 存储损坏不覆盖原始数据，落盘失败保留旧值',async()=>{
  const old=await lab({config:standard})
  const root=old.storageRoot
  await old.stop()
  const file=path.join(root,'dsh_tuiyixia_settings.json')
  fs.writeFileSync(file,'invalid fixture')
  const cold=await lab({config:standard,storageRoot:root})
  try {
    const res=await cold.prefs()
    assert(res.error)
    assert.equal(res.values.enabledByDefault,false)
    await assert.rejects(patch(cold,{enabledByDefault:true}),/不可用/)
    assert.equal(fs.readFileSync(file,'utf8'),'invalid fixture')
    assert(!(await cold.api(await cold.agent())).enabled)
  }finally{await cold.stop()}
  const prefs=new Preferences(standard)
  await prefs.open({open:async spec=>({global:{get:()=>spec.global.initial,set:async()=>{throw Error('fixture')}}})})
  const initial=prefs.view()
  await assert.rejects(prefs.save({...initial,values:{...initial.values,effort:'low'}}),/保存失败/)
  assert.deepEqual(prefs.view(),initial)
})
