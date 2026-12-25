// Additional placement and session checks against an isolated DSH host.
import assert from 'node:assert/strict'
import {browserLab} from './browser.mjs'
import {prompt,waitFor} from './lab.mjs'
import {setTimeout as delay} from 'node:timers/promises'

const gate=Promise.withResolvers()
const host=await browserLab({scale:1.25,respond:(req,n)=>({text:'隔离测试',wait:gate.promise})})
const {page,agent,second,ctx}=host
const el=s=>page.locator(s)
const ready=()=>el('.trigger[aria-busy=false]').waitFor()
const click=async s=>{await el(s).click();await ready()}
const box=async()=>{
  const r=await page.evaluate(async()=>{
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
    const button=document.querySelector('.hx-seat .trigger').getBoundingClientRect()
    const card=document.querySelector('.hx-pop').getBoundingClientRect()
    return {gap:button.top-card.bottom,
      delta:card.left-Math.max(10,Math.min(innerWidth-card.width-10,button.right-card.width)),
      bottom:card.bottom,top:card.top,width:card.width}
  })
  assert(Math.abs(r.gap-8)<1 && Math.abs(r.delta)<1 && r.top>=9,JSON.stringify(r))
  return r
}
try {
  await click('.trigger')
  await el('.amount').press('End')
  await el('.readout:text-is("Max")').waitFor()
  await ready()
  for(let i=0;i<8;i++){
    await click('.bolt')
    const on=i%2===0
    assert.equal(ctx.agentTeams.isEnabled(agent),on)
    assert.equal(ctx.agentTeams.isEnabled(second),false)
    assert.equal(await el('.bolt').getAttribute('aria-pressed'),String(on))
    assert.equal(await el('.alert').count(),0)
    await box()
  }
  assert.equal(await page.evaluate(()=>labUI.teams.length),8)
  assert.equal(host.calls.length,0)
  console.log('PASS · Max 连续切换协作 8 次，逐次写回，第二会话不受影响，零模型请求')
  await page.evaluate(()=>{
    const s=document.documentElement.style
    s.setProperty('--dsh-composer-model-text-display','none')
    s.setProperty('--dsh-composer-model-icon-display','block')
  })
  assert(await el('.mini').isVisible())
  for(const width of [1066,850,523,420,365,320,280,245,220,820]){
    await page.setViewportSize({width,height:430})
    await box()
  }
  await page.evaluate(()=>{
    const s=document.documentElement.style
    s.removeProperty('--dsh-composer-model-text-display')
    s.removeProperty('--dsh-composer-model-icon-display')
  })
  await box()
  console.log('PASS · 125% 像素密度与 DSH 紧凑图标模式，220 到 1066px 间 10 次切换')
  await click('.loop')
  await el('.readout:text-is("Persistent")').waitFor()
  await delay(220)
  const initial=await box()
  agent.followup(prompt('处理条显隐期间保留弹窗'))
  await el('.status').waitFor()
  const start=(await host.api(agent)).clock.started
  await el('.elapsed:text-is("1秒")').waitFor()
  const during=await box()
  assert.equal(during.bottom,initial.bottom)
  await click('.trigger')
  await click('.trigger')
  assert.equal((await host.api(agent)).clock.started,start)
  agent.cancel({kind:'user'})
  gate.resolve()
  await waitFor(()=>agent.status==='idle','cancelled')
  await el('.status').waitFor({state:'hidden'})
  assert.equal((await host.api(agent)).clock,null)
  assert.equal((await box()).bottom,initial.bottom)
  assert.deepEqual(host.browserErrors,[])
  assert.deepEqual(host.errors,[])
  console.log('PASS · 展开菜单时启动和结束计时，按钮间距不变，重新开合未重置起点')
} finally {
  gate.resolve()
  await host.close()
}
