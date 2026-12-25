import assert from 'node:assert/strict'
import {lab,prompt,waitFor} from './lab.mjs'
const l=await lab()
try {
  const a=await l.agent()
  const enabled=await l.set(a)
  assert.equal(enabled.enabled,true)
  assert.equal(enabled.clock,null)
  a.followup(prompt('隔离验证'))
  await a.whenIdle()
  await waitFor(()=>l.ctx.goals.get(a)?.phase==='blocked'||l.errors.length,'auto-round cap')
  const stop=await l.api(a)
  assert.equal(l.errors.length,0)
  assert.equal(l.calls.length,5)
  assert.equal(stop.enabled,false)
  assert.equal(stop.clock,null)
  assert.equal(stop.usage.rounds,4)
  assert.equal(stop.usage.calls,5)
  console.log('PASS · DSH 主请求 1，自动续跑 4，已拦停。')
} catch(e) {
  const a=l.ctx.agents.list()[0]
  if (a) console.error(l.ctx.goals.get(a),await l.api(a).catch(()=>null),l.calls.length,l.errors,
    a.session.snapshotEvents().map(e=>e.type+':'+(e.data.source?.kind||e.data.reason?.kind||e.data.operation||'')).join(' '))
  throw e
} finally {await l.stop()}
