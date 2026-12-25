// Deliberately uses a wall clock, not a browser time override. This is a separate long acceptance run.
import {browserLab,artifacts} from './browser.mjs'
import {prompt,waitFor} from './lab.mjs'
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {source} from './lab.mjs'
const first=Promise.withResolvers()
const second=Promise.withResolvers()
const host=await browserLab({config:{minutes:12,rounds:2},respond:(req,n,ctx)=>{
  if(n===1||n===4)return {tool:'get_goal',wait:n===1?first.promise:second.promise}
  if(n===2||n===5){
    const g=ctx.goals.get(host.agent)
    return {tool:'update_goal',args:{goal_id:g.id,revision:g.revision,action:'complete'}}
  }
  return {text:'隔离测试完成'}
}})
const {page,agent:a}=host
const sha=file=>createHash('sha256').update(fs.readFileSync(path.join(source,file))).digest('hex')
const files=Object.fromEntries(['client.js','lib/runtime.js','lib/http.js','lib/budget.js','lib/preferences.js','index.js'].map(f=>[f,sha(f)]))
const result={files,checkpoints:[],events:0}
page.on('response',r=>{if(r.url().endsWith('/api/tuiyixia/v1')&&r.ok())result.events++})
try {
  await page.locator('.trigger').click()
  await page.locator('.amount').press('End')
  await page.waitForFunction(()=>document.querySelector('.readout')?.textContent==='Max')
  await page.locator('.loop').click()
  await page.waitForFunction(()=>document.querySelector('.readout')?.textContent==='Persistent')
  await page.locator('.fixture-hint').click()
  await page.evaluate(()=>labUI.info({running:true}))
  assert.equal(await page.locator('.elapsed').count(),0)
  a.followup(prompt('计时与状态订阅压力测试'))
  await page.locator('.elapsed').waitFor()
  const start=(await host.api(a)).clock.started
  for(const label of ['0秒','30秒','1分钟 0秒','2分钟 15秒','3分钟 30秒','5分钟 0秒','6分钟 45秒']){
    await page.waitForFunction(s=>document.querySelector('.elapsed')?.textContent===s,label,{timeout:125000,polling:120})
    const elapsed=Date.now()-start
    const s=await host.api(a)
    assert.equal(s.clock.started,start)
    assert.equal(s.usage.rounds,0)
    assert.equal(host.calls.length,1)
    result.checkpoints.push({label,elapsed})
    console.log(label,elapsed,'ms',result.events,'responses')
  }
  await host.shot('21-duration')
  assert.equal(await page.locator('.elapsed').textContent(),'6分钟 45秒')
  assert(Math.abs(Date.now()-start-405000)<1000)
  first.resolve()
  await waitFor(()=>a.status==='idle'&&host.ctx.goals.get(a)?.phase==='complete')
  await page.locator('.elapsed').waitFor({state:'hidden'})
  a.followup(prompt('重新起算'))
  await page.locator('.elapsed').waitFor()
  assert.equal(await page.locator('.elapsed').textContent(),'0秒')
  const next=(await host.api(a)).clock.started
  assert(next-start>=405000)
  second.resolve()
  await waitFor(()=>a.status==='idle'&&host.ctx.goals.get(a)?.phase==='complete')
  await page.locator('.elapsed').waitFor({state:'hidden'})
  assert.equal((await host.api(a)).clock,null)
  assert.equal(host.calls.length,6)
  assert.deepEqual(host.browserErrors,[])
  assert.deepEqual(host.errors,[])
  result.restartedAtZero=true
  result.hiddenAfterEnd=true
  result.calls=host.calls.length
  fs.writeFileSync(path.join(artifacts,'duration.json'),JSON.stringify(result,null,2))
  console.log('PASS · 6分钟 45秒真实经过时间、跨分钟与续订、第二轮重新显示 0秒、结束清零')
} finally {
  first.resolve()
  second.resolve()
  await host.close()
}
