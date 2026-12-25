import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {setTimeout as delay} from 'node:timers/promises'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {source,lab,prompt,waitFor} from './lab.mjs'
const {cost,charge,exhausted,limitsOf,newBudget}=await import(pathToFileURL(path.join(source,'lib/budget.js')))
const {Tuiyixia}=await import(pathToFileURL(path.join(source,'lib/runtime.js')))
const scenario=(name,options,fn)=>test(name,{timeout:10000},async t=>{
  const l=await lab(options)
  t.after(()=>l.stop())
  const a=await l.agent()
  await fn(l,a,t)
  if (!options.expectError) assert.deepEqual(l.errors,[])
})
const ref=g=>({id:g.id,revision:g.revision})
const blocked=async(l,a)=>waitFor(()=>l.ctx.goals.get(a)?.phase==='blocked'&&a.status==='idle','blocked')
const finished=async(l,a)=>waitFor(()=>l.ctx.goals.get(a)?.phase==='complete'&&a.status==='idle','complete')
const stop=(l,a)=>l.ctx.goals.get(a)?.blockedReason?.code
const toolDone=g=>({tool:'update_goal',args:{goal_id:g.id,revision:g.revision,action:'complete'}})
const getGoal=ctx=>ctx.goals.get(ctx.agents.list()[0])
const send=async(a,text,src)=>{a.followup(prompt(text,src));await a.whenIdle()}

scenario('01 · 默认关闭，普通请求不建目标，提示中不加入持续模式指令',{},async(l,a)=>{
  assert.equal((await l.api(a)).enabled,false)
  await send(a,'一次性')
  assert.equal(l.calls.length,1)
  assert.equal(l.ctx.goals.get(a),undefined)
  assert.equal((await l.api(a)).clock,null)
  assert(!JSON.stringify(l.calls[0].messages).includes('本会话启用了「推一下」的持续模式'))
})
scenario('02 · 只开开关不发起请求，合成消息、转发和无标识输入不触发',{},async(l,a)=>{
  await l.set(a)
  assert.equal(l.calls.length,0)
  for(const source of [{kind:'user'}, {kind:'user',rpcId:randomUUID(),principal:{kind:'guest'}},{kind:'retry',rpcId:randomUUID()}]) {
    await send(a,'非本人',source)
    const s=await l.api(a)
    assert.equal(s.phase,null)
    assert.equal(s.clock,null)
    assert.equal(s.usage,null)
  }
})
scenario('03 · 请求入列后才开启，不接管在途消息',{respond:()=>({delay:65})},async(l,a)=>{
  a.followup(prompt('普通'))
  await waitFor(()=>l.calls.length===1)
  await l.set(a)
  assert.equal((await l.api(a)).clock,null)
  await a.whenIdle()
  assert.equal(l.ctx.goals.get(a),undefined)
  await l.set(a,false)
  await send(a,'关闭后')
  assert.equal(l.calls.length,2)
})
scenario('04 · 使用原生 get_goal 和 update_goal 完成，下一次人为发送重新计时并创建新目标',{
  respond:(req,n,ctx)=>n%3===1?{tool:'get_goal',delay:55}:n%3===2?{...toolDone(getGoal(ctx)),delay:55}:{text:'验证通过',delay:40}
},async(l,a)=>{
  await l.set(a)
  let previous,begin=0
  for(const task of ['目标 A','目标 B']) {
    const n=l.calls.length
    a.followup(prompt(task))
    await waitFor(()=>l.calls.length===n+1)
    const clock=(await l.api(a)).clock
    assert(clock.started>begin)
    begin=clock.started
    assert.equal(begin,a.session.snapshotEvents().findLast(e=>e.type==='turn/start').time)
    await waitFor(()=>l.calls.length===n+2)
    assert.deepEqual((await l.api(a)).clock,clock)
    await waitFor(()=>l.calls.length===n+3)
    assert.deepEqual((await l.api(a)).clock,clock)
    await a.whenIdle()
    await finished(l,a)
    const g=l.ctx.goals.get(a)
    assert.notEqual(g.id,previous)
    previous=g.id
    assert.equal(g.objective,task)
    assert.equal(g.roundsStarted,0)
    const s=await l.api(a)
    assert.equal(s.clock,null)
    assert.equal(s.enabled,true)
    assert.equal(s.usage.calls,3)
    assert.equal(l.calls.length,n+3)
    assert(JSON.stringify(l.calls[n].messages).includes('本会话启用了「推一下」的持续模式'))
    assert(!JSON.stringify(l.calls[n].reasoningEffort??'').includes('persistent'))
  }
})
test('05 · 同一计时跨过两轮自动执行，完成工具调用后的最后答复也计时', {timeout:10000},async()=>{
  const gates=Array.from({length:5},()=>Promise.withResolvers())
  const l=await lab({respond:(req,n,ctx)=>{
    const step=n===3?{tool:'get_goal'}:n===4?toolDone(getGoal(ctx)):{text:'阶段 '+n}
    return {...step,wait:gates[n-1].promise}
  }})
  const gap=Promise.withResolvers()
  try {
    l.ctx.provide('subagents',{waitForTreeWork:()=>gap.promise})
    const a=await l.agent()
    const enabled=await l.set(a)
    const watching=l.api(a,{op:'watch',cursor:enabled.cursor})
    a.followup(prompt('长任务'))
    const first=(await watching).clock
    assert(first)
    for(let i=0;i<5;i++){
      await waitFor(()=>l.calls.length===i+1,'step '+i)
      const current=await l.api(a)
      assert.deepEqual(current.clock,first,'clock changed during step '+i)
      assert.equal(current.usage.rounds,Math.min(2,i))
      if(i===4)assert.equal(current.phase,'complete')
      gates[i].resolve()
      if(i===0){
        await a.whenIdle()
        const between=await l.api(a)
        assert.equal(a.status,'idle')
        assert.equal(between.active,true)
        assert.deepEqual(between.clock,first)
        gap.resolve()
      }
    }
    await finished(l,a)
    assert.equal(l.ctx.goals.get(a).roundsStarted,2)
    assert.equal((await l.api(a)).clock,null)
    assert.equal(a.session.snapshotEvents().filter(e=>e.type==='user/message'&&e.data.source.kind==='user').length,1)
    assert.deepEqual(l.errors,[])
  } finally {
    gap.resolve()
    for(const gate of gates)gate.resolve()
    await l.stop()
  }
})
scenario('06 · 原生多轮续跑达到设定轮数停止，模型步骤与轮次分开统计',{
  respond:(req,n)=>n%2?{tool:'get_goal'}:{text:'进展 '+n}
},async(l,a)=>{
  await l.set(a,true,{rounds:3})
  a.followup(prompt('继续执行'))
  await blocked(l,a)
  const s=await l.api(a)
  assert.equal(s.enabled,false)
  assert.equal(s.usage.rounds,3)
  assert.equal(s.usage.calls,8)
  assert.equal(s.usage.tokens,112)
  assert.equal(s.clock,null)
  assert.equal(l.ctx.goals.get(a).maxGoalRounds,3)
  assert.match(stop(l,a),/round/)
  assert(!s.active)
  await assert.rejects(l.set(a),/目标已暂停/)
})
scenario('07 · 三轮相同的可见输出触发无进展保护',{respond:()=>({text:'一样'})},async(l,a)=>{
  await l.set(a,true,{rounds:8})
  a.followup(prompt('重复测试'))
  await blocked(l,a)
  assert.equal(l.calls.length,4)
  assert.equal(stop(l,a),'tuiyixia-repeat')
  assert.match((await l.api(a)).note,/连续 3 轮/)
})
scenario('08 · 参考价格上限和预估下一次不足均能拦停',{
  respond:()=>({usage:{inputTokens:3000,cacheReadTokens:500,outputTokens:100,reasoningTokens:83}})
},async(l,a)=>{
  await l.set(a,true,{yuan:.01})
  await send(a,'费用')
  await blocked(l,a)
  const s=await l.api(a)
  assert.equal(s.usage.calls,1)
  assert.equal(s.usage.tokens,3600)
  assert(Math.abs(s.usage.yuan-.00682)<1e-9)
  assert.equal(stop(l,a),'tuiyixia-budget')
  assert.match(s.note,/上一次/)
})
scenario('09 · 未知价格改用 Token 限额，缺失用量不假冒为有报价',{},async(l)=>{
  const a=await l.agent('fixture')
  await l.set(a,true,{tokens:28})
  a.followup(prompt('统计'))
  await blocked(l,a)
  const s=await l.api(a)
  assert.equal(stop(l,a),'tuiyixia-tokens')
  assert(!s.priced)
  assert.equal(s.usage.unpriced,2)
  assert.equal(s.usage.calls,2)
})
scenario('10 · 手动停止不触发续跑，保留可明确恢复的原生目标',{respond:()=>({delay:76})},async(l,a)=>{
  await l.set(a)
  a.followup(prompt('停止'))
  await waitFor(()=>l.calls.length===1)
  assert((await l.api(a)).clock)
  a.cancel({kind:'user'})
  await a.whenIdle()
  await delay(35)
  const s=await l.api(a)
  assert.equal(s.clock,null)
  assert.equal(s.enabled,false)
  assert.equal(l.calls.length,1)
  assert.equal(l.ctx.goals.get(a).activation,'disarmed')
})
scenario('11 · 模型失败时隐藏时钟并撤销续跑',{respond:()=>Error('synthetic failure'),expectError:true},async(l,a)=>{
  await l.set(a)
  await send(a,'错误')
  await delay(25)
  assert.equal(l.errors.length,1)
  assert.equal(l.calls.length,1)
  const s=await l.api(a)
  assert.equal(s.clock,null)
  assert(!s.enabled)
  assert.equal(l.ctx.goals.get(a).activation,'disarmed')
})
scenario('12 · 手动处理期间退出 ∞ 会让当前请求正常收尾',{respond:()=>({delay:65})},async(l,a)=>{
  await l.set(a)
  a.followup(prompt('退出'))
  await waitFor(()=>l.calls.length===1)
  await l.set(a,false)
  await a.whenIdle()
  assert.equal(l.calls.length,1)
  assert.equal(a.session.snapshotEvents().findLast(e=>e.type==='turn/end').data.reason.kind,'completed')
  assert.equal(l.ctx.goals.get(a).phase,'paused')
  assert.equal((await l.api(a)).clock,null)
})
scenario('13 · 自动轮中退出会暂停，原生手动恢复能准确接续',{
  respond:(req,n,ctx)=>n===2||n===3?{delay:180}:n===4?{...toolDone(getGoal(ctx)),delay:120}:{text:'完成 '+n}
},async(l,a)=>{
  await l.set(a)
  a.followup(prompt('自动中停止'))
  await waitFor(()=>l.calls.length===2)
  const initial=(await l.api(a)).clock
  assert(initial)
  await l.set(a,false)
  await a.whenIdle()
  const g=l.ctx.goals.get(a)
  assert.equal(g.phase,'paused')
  assert.equal((await l.api(a)).clock,null)
  assert.equal((await l.api(a)).enabled,false)
  l.ctx.goals.resume(a,ref(g))
  await waitFor(()=>l.calls.length===3)
  const resumed=(await l.api(a)).clock
  assert(resumed && resumed.started>initial.started)
  // Resume before the previous cancellation has delivered its turn/end.
  l.ctx.goals.pause(a,ref(l.ctx.goals.get(a)))
  l.ctx.goals.resume(a,ref(l.ctx.goals.get(a)))
  await waitFor(()=>l.calls.length===4,'quick resume')
  const again=await l.api(a)
  assert(again.clock && again.clock.started>resumed.started)
  assert.equal(again.usage.rounds,1)
  await finished(l,a)
  assert.equal(l.ctx.goals.get(a).id,g.id)
  assert.equal((await l.api(a)).clock,null)
})

scenario('14 · 手工目标不被接管、覆盖、清除或暂停',{},async(l,a)=>{
  const g=l.ctx.goals.create(a,{objective:'外部原有目标',maxGoalRounds:2})
  l.ctx.goals.pause(a,ref(g))
  const before=l.ctx.goals.get(a)
  await assert.rejects(l.set(a),/已有目标/)
  await l.set(a,false)
  await send(a,'无关')
  assert.deepEqual(l.ctx.goals.get(a),before)
  assert.equal((await l.api(a)).usage,null)
})
scenario('15 · 两个并行会话，时钟、开关和用量互不影响',{respond:()=>({delay:47})},async(l,a)=>{
  const b=await l.agent()
  await l.set(a,true,{rounds:1})
  await l.api(b)
  a.followup(prompt('A'))
  b.followup(prompt('B'))
  await waitFor(()=>l.calls.length===2)
  assert((await l.api(a)).clock)
  assert.equal((await l.api(b)).clock,null)
  await blocked(l,a)
  assert.equal((await l.api(a)).usage.calls,2)
  assert.equal((await l.api(b)).usage,null)
  assert.equal(l.ctx.goals.get(b),undefined)
  assert.equal(l.calls.length,3)
})
scenario('16 · 热卸载只撤销自身续跑，重载不自动继续',{respond:()=>({delay:67})},async(l,a)=>{
  await l.set(a)
  a.followup(prompt('卸载'))
  await waitFor(()=>l.calls.length===1)
  const before=await l.api(a)
  await l.fiber.dispose()
  await a.whenIdle()
  assert.equal(l.ctx.goals.get(a).activation,'disarmed')
  await l.mount()
  assert.equal((await l.api(a)).enabled,false)
  await assert.rejects(l.api(a,{op:'set',version:before.version,enabled:true}),/状态已变化/)
  assert.equal(l.calls.length,1)
})
scenario('17 · 原生 clear 可以解除旧目标，新请求从新目标开始',{},async(l,a)=>{
  await l.set(a,true,{rounds:1})
  a.followup(prompt('之前'))
  await blocked(l,a)
  const g=l.ctx.goals.get(a)
  l.ctx.goals.clear(a,ref(g))
  const s=await l.api(a)
  assert.equal(s.usage,null)
  assert.equal(s.enabled,false)
  await l.set(a)
  a.followup(prompt('之后'))
  await blocked(l,a)
  assert.notEqual(l.ctx.goals.get(a).id,g.id)
  assert.equal(l.ctx.goals.get(a).objective,'之后')
})
scenario('18 · 缺少原生目标工具时拒绝开启，普通对话正常',{tools:false},async(l,a)=>{
  await assert.rejects(l.set(a),/标准预设/)
  await send(a,'普通发送')
  assert.equal(l.calls.length,1)
  assert.equal(l.ctx.goals.get(a),undefined)
})
scenario('19 · 状态接口拒绝无权限、跨域、非法会话和旧版本，响应不含原文',{},async(l,a)=>{
  const base=await l.api(a)
  const request=(headers)=>fetch(l.origin+'/api/tuiyixia/v1',{method:'POST',headers,body:JSON.stringify({op:'read',id:a.id})})
  for(const h of [{},{...l.headers,'x-tuiyixia':'other'},{...l.headers,'sec-fetch-site':'cross-site'},{...l.headers,origin:'https://elsewhere.invalid'}])
    assert.equal((await request(h)).status,403)
  await assert.rejects(l.api({id:randomUUID()}),/主会话/)
  await assert.rejects(l.api(a,{op:'set',version:base.version,enabled:true,limits:{rounds:0}}),/超出范围/)
  await l.set(a,true,{rounds:1})
  await assert.rejects(l.api(a,{op:'set',version:base.version,enabled:false}),/状态已变化/)
  a.followup(prompt('绝对不要在状态中显示这句'))
  await blocked(l,a)
  assert(!JSON.stringify(await l.api(a)).includes('绝对不要'))
})
scenario('20 · pre-step 被拒绝时没有目标、续跑或计时',{},async(l,a)=>{
  l.ctx.on('agent/pre-step',async()=>({kind:'reject'}),{global:true})
  await l.set(a)
  await send(a,'未接受')
  assert.equal(l.calls.length,0)
  assert.equal(l.ctx.goals.get(a),undefined)
  assert.equal((await l.api(a)).clock,null)
})
scenario('21 · 原生工具因用户插入新指示继续工作时不覆盖目标',{
  respond:(req,n,ctx)=>n===1?{tool:'get_goal',delay:56}:n===2?toolDone(getGoal(ctx)):{text:'处理完'}
},async(l,a)=>{
  await l.set(a)
  a.followup(prompt('主题'))
  await waitFor(()=>l.calls.length===1)
  const clock=(await l.api(a)).clock
  a.steer(prompt('补充说明'))
  assert.deepEqual((await l.api(a)).clock,clock)
  await finished(l,a)
  assert.equal(l.ctx.goals.get(a).objective,'主题')
  assert.equal(l.ctx.goals.get(a).roundsStarted,0)
  assert.equal((await l.api(a)).clock,null)
})
test('22 · 核算缓存、推理和重试用量，不重复计算',()=>{
  const route={provider:'deepseek-account',model:'deepseek-v4-pro'}
  const usage={inputTokens:100,cacheReadTokens:400,cacheWriteTokens:50,outputTokens:37,reasoningTokens:29,totalTokens:587}
  const c=cost(usage,route)
  assert.equal(c.tokens,587)
  assert.equal(c.yuan,(9*150+400*.3+27*37)/1e6)
  const b=newBudget(limitsOf(),0)
  charge(b,{stream:[{type:'chunk',chunk:{type:'usage',usage:{inputTokens:1}}},{type:'chunk',chunk:{type:'usage',usage}}]},route,true)
  assert.equal(b.tokens,c.tokens)
  assert.equal(b.children,1)
  charge(b,{},route)
  assert.equal(b.missing,1)
  assert.equal(b.unpriced,1)
  assert.equal(b.calls,2)
})
test('23 · 有限范围、金额保护、时限精确到截止点，未达不提前停止',()=>{
  const l=limitsOf()
  for(const obj of [{rounds:Infinity},{minutes:-3},{yuan:'0'},{tokens:2.5},{repeats:1}])
    assert.throws(()=>limitsOf(obj))
  const b=newBudget(l,100)
  assert.equal(exhausted(b,b.deadline-1),null)
  assert.equal(exhausted(b,b.deadline)[0],'duration')
  b.yuan=l.yuan
  assert.equal(exhausted(b,100)[0],'budget')
})
test('24 · 用可控时钟验证截止回调与跨会话子任务用量归属',()=>{
  let now=1000
  const root={id:'root',session:{header:{}},model:{current:()=>({provider:'fixture'})}}
  const child={id:'child',session:{header:{origin:'subagent',parentSession:'root'},id:'child'},model:root.model}
  const g={id:'test',revision:1,phase:'active',activation:'armed'}
  const ctx={agents:{get:id=>id==='root'?root:child},goals:{get:()=>g,block:(a,r,why)=>{g.phase='blocked';g.code=why.code}}}
  const service=new Tuiyixia(ctx,{minutes:1},()=>now)
  const s=service.forId('root')
  assert.throws(()=>service.forId('child'))
  s.goal=g.id
  s.on=true
  service.begin(s,now)
  service.event(child.session,{type:'assistant/message',data:{usage:{inputTokens:3,outputTokens:10}}})
  assert.equal(s.budget.children,1)
  assert.equal(s.budget.tokens,13)
  now+=60000
  assert(service.enforce(s))
  assert.equal(g.code,'tuiyixia-duration')
  service.stop()
})
scenario('25 · get_goal 每轮的计数变化不能伪造进展',{
  respond:(req,n)=>n%2?{tool:'get_goal'}:{text:'没有获得新结果。'}
},async(l,a)=>{
  await l.set(a,true,{rounds:7})
  a.followup(prompt('没有有效进展'))
  await blocked(l,a)
  assert.equal(l.calls.length,8)
  assert.equal(stop(l,a),'tuiyixia-repeat')
  assert.equal((await l.api(a)).usage.rounds,3)
})
scenario('26 · 达到输出上限后不自动续跑',{respond:()=>({text:'部分',finish:'max-tokens'})},async(l,a)=>{
  await l.set(a)
  await send(a,'输出上限')
  await delay(25)
  assert.equal(l.calls.length,1)
  assert.equal(l.ctx.goals.get(a).activation,'disarmed')
  const s=await l.api(a)
  assert.equal(s.clock,null)
  assert(!s.enabled)
})
scenario('27 · 一次请求已超参考额度，不继续下一个工具步骤',{
  respond:()=>({tool:'get_goal',usage:{inputTokens:6000,outputTokens:10}})
},async(l,a)=>{
  await l.set(a,true,{yuan:.01})
  a.followup(prompt('工具步骤上限'))
  await blocked(l,a)
  assert.equal(l.calls.length,1)
  assert.equal(stop(l,a),'tuiyixia-budget')
  assert.equal((await l.api(a)).clock,null)
})
scenario('28 · 完成目标后不再提示重复创建',{
  respond:(req,n,ctx)=>n===1?{tool:'get_goal'}:n===2?toolDone(getGoal(ctx)):{text:'收尾'}
},async(l,a)=>{
  await l.set(a)
  await send(a,'请求收尾')
  await finished(l,a)
  const contexts=a.session.snapshotEvents().filter(e=>e.type==='user/message'&&e.data.source.kind==='runtime-context')
  assert(!JSON.stringify(contexts.at(-1).data).includes('自动登记'))
})
scenario('29 · 服务端拒绝正在执行时私自延长上限，旧消息保持原档位',{
  respond:()=>({delay:85})
},async(l,a)=>{
  await l.set(a,true,{rounds:1})
  a.model.select({provider:'deepseek-official',model:'deepseek-flash',reasoningEffort:'low'})
  a.followup(prompt('档位测试'))
  await waitFor(()=>l.calls.length===1)
  await assert.rejects(l.set(a,true,{rounds:200}),/先暂停/)
  await blocked(l,a)
  assert.equal(l.calls.length,2)
  assert(l.calls.every(c=>c.reasoningEffort==='low'))
  assert.equal(l.ctx.goals.get(a).maxGoalRounds,1)
})
scenario('30 · 目标先报告受阻，时钟保持到本轮真的结束',{
  respond:(req,n,ctx)=>{
    if(n===1)return {tool:'get_goal'}
    if(n===2){const g=getGoal(ctx);return {tool:'update_goal',args:{action:'blocked',goal_id:g.id,revision:g.revision,blocked_reason:'测试阻塞'}}}
    return {text:'汇报阻塞',delay:100}
  }
},async(l,a)=>{
  await l.set(a)
  a.followup(prompt('汇报阻塞'))
  await waitFor(()=>l.calls.length===3)
  const s=await l.api(a)
  assert.equal(s.phase,'blocked')
  assert(s.clock)
  await a.whenIdle()
  assert.equal((await l.api(a)).clock,null)
})
