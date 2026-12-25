import path from 'node:path'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {test} from 'node:test'
import {randomUUID} from 'node:crypto'
import {lab,prompt,waitFor,host,source} from './lab.mjs'

test('31 · 隔离落盘后重新建立宿主，旧目标和模型档位保留，∞ 与计时关闭，不自行续跑',async()=>{
  const tmp=fileURLToPath(new URL('../artifacts/',import.meta.url))
  fs.mkdirSync(tmp,{recursive:true})
  const root=fs.mkdtempSync(path.join(tmp,'cold-'))
  const id=randomUUID()
  const cfg={root,compression:'none'}
  const old=await lab({respond:()=>({text:'合成内容',delay:85})})
  let goal,previous
  try {
    await old.load('session-persistence-jsonl',cfg)
    assert(old.ctx.get('sessionPersistence'))
    const handle=await old.ctx.agents.create({sessionId:id,agentOptions:{provider:'deepseek-account',model:'deepseek-flash'},meta:{cwd:tmp}})
    const a=handle.agent
    a.model.select({provider:'deepseek-account',model:'deepseek-flash',reasoningEffort:'max'})
    await old.set(a,true,{rounds:6})
    a.followup(prompt('隔离环境下未完成的目标'))
    await waitFor(()=>old.calls.length===1)
    previous=await old.api(a)
    assert(previous.clock)
    a.cancel({kind:'user'})
    await a.whenIdle()
    await old.ctx.sessions.flush(a.session)
    goal=old.ctx.goals.get(a)
    assert.equal(goal.activation,'disarmed')
    await handle.dispose()
    assert.equal(old.ctx.agents.get(id),undefined)
  } finally {await old.stop()}
  assert(fs.readdirSync(root).length>0)
  const fresh=await lab()
  try {
    await fresh.load('session-persistence-jsonl',cfg)
    const handle=await fresh.ctx.agents.resume({resumeSessionId:id,agentOptions:{provider:'deepseek-account',model:'deepseek-flash'}})
    const a=handle.agent
    await delay(100)
    const reopened=fresh.ctx.goals.get(a)
    assert.equal(reopened.id,goal.id)
    assert.equal(reopened.phase,'active')
    assert.equal(reopened.activation,'disarmed')
    assert.equal(reopened.maxGoalRounds,6)
    assert.equal(a.model.current().reasoningEffort,'max')
    const s=await fresh.api(a)
    assert(!s.enabled)
    assert.equal(s.clock,null)
    assert.equal(s.usage,null)
    await assert.rejects(fresh.api(a,{op:'set',enabled:true,version:previous.version}),/状态已变化/)
    await assert.rejects(fresh.set(a),/已有目标/)
    assert.equal(fresh.calls.length,0)
    assert.deepEqual(fresh.errors,[])
    await handle.dispose()
  } finally {await fresh.stop()}
})

test('32 · DSH 自带的清单解析器和补丁合成器可以独立识别插件',()=>{
  const boot=host('dsh-app-boot')
  const pkg=JSON.parse(fs.readFileSync(path.join(source,'package.json'),'utf8'))
  assert.equal(pkg.name,'dsh-tuiyixia')
  assert.equal(pkg.exports['./locale/*.json'],'./locale/*.json')
  for(const [lang,title] of [['zh','推一下 · DSH 动态推理条'],['en','Tuiyixia · Dynamic Reasoning Slider for DSH']]){
    const {meta}=JSON.parse(fs.readFileSync(path.join(source,'locale',lang+'.json'),'utf8'))
    assert.equal(meta.title,title)
    assert(meta.description)
  }
  const messages=[]
  const patches=boot.loadOverlayPatches('dsh',path.resolve(source,pkg.dsh.bundle.patch))
  const result=boot.composeEntries([patches],m=>messages.push(m))
  assert.equal(result.length,1)
  assert.equal(result[0].id,pkg.name)
  assert.equal(result[0].name,pkg.name)
  assert.deepEqual(result[0].config,{rounds:30,minutes:120,yuan:5,tokens:1_000_000,repeats:3})
  assert.deepEqual(messages,[])
  assert.equal(pkg.dsh.client.platform,'web')
  for(const name of pkg.dsh.client.inject)assert.equal(host(name.split('/').at(-1)+'/package.json').dsh.client.platform,'web')
})
