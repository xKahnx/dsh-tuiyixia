import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {browserLab} from './browser.mjs'
import {prompt,waitFor} from './lab.mjs'
const gate=Promise.withResolvers()
const lab=await browserLab({respond:()=>({text:'完成',wait:gate.promise})})
const {page:p,agent:a}=lab
const el=s=>p.locator(s)
const settle=async()=>{await el('.trigger[aria-busy=false]').waitFor();await delay(55)}
const click=async s=>{await el(s).click();await p.mouse.move(2,2);await settle()}
const value=async v=>{
  await p.waitForFunction(x=>document.querySelector('.readout')?.textContent===x,v)
  await settle()
}
const railAt=async x=>{
  const box=await el('.amount').boundingBox()
  await p.mouse.click(box.x+x*box.width,box.y+box.height/2)
  await p.mouse.move(1,1)
}
const zone=async x=>{
  const box=await el('.hx-zones').boundingBox()
  await p.mouse.click(box.x+box.width*x,box.y+box.height/2)
  await p.mouse.move(1,1)
}
const count=()=>p.evaluate(()=>window.rings)
try {
  await click('.trigger')
  await p.evaluate(()=>{
    window.rings=0
    new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)
      if(n.classList?.contains('hx-burst'))window.rings++
    }).observe(document.body,{childList:true,subtree:true})
  })
  await railAt(.95)
  await el('.hx-burst').waitFor({state:'attached'})
  const freeze=ms=>el('.hx-burst').evaluate((r,t)=>{
    for(const a of r.getAnimations({subtree:true})){a.pause();a.currentTime=t}
    const k=document.querySelector('.grip').getBoundingClientRect()
    const dots=[...r.children].map(n=>{
      const d=n.getBoundingClientRect()
      return {r:Math.hypot(d.left+d.width/2-k.left-k.width/2,d.top+d.height/2-k.top-k.height/2),
        opacity:Number(getComputedStyle(n).opacity)}
    })
    return {dots:dots.length,radius:dots.reduce((a,d)=>a+d.r,0)/dots.length,alpha:dots.reduce((a,d)=>a+d.opacity,0)/dots.length}
  },ms)
  await freeze(60)
  await value('Max')
  await delay(160)
  const early=await freeze(60)
  await lab.shot('22-max-burst')
  const late=await freeze(255)
  await lab.shot('23-max-fade')
  assert.equal(early.dots,14)
  assert(early.radius>17&&early.radius<25&&late.radius>early.radius+5&&late.alpha<early.alpha)
  await el('.hx-burst').evaluate(r=>r.getAnimations({subtree:true}).forEach(a=>a.play()))
  await el('.hx-burst').waitFor({state:'detached'})
  await railAt(.96)
  await delay(180)
  assert.equal(await count(),1)
  console.log('PASS · High 点到 Max，14 粒向外扩散并淡出，停留和重复点击不重播',early,late)
  await railAt(.5)
  await value('High')
  const bar=await el('.amount').boundingBox()
  await p.mouse.move(bar.x+bar.width*.5,bar.y+bar.height/2)
  await p.mouse.down()
  await p.mouse.move(bar.x+bar.width*.94,bar.y+bar.height/2,{steps:35})
  await delay(350)
  assert.equal(await count(),1)
  await p.mouse.up()
  await value('Max')
  assert.equal(await count(),2)
  await el('.hx-burst').waitFor({state:'detached'})
  await railAt(.5)
  await value('High')
  await p.evaluate(()=>{labUI.failNext=true})
  await railAt(.96)
  await el('.alert').waitFor()
  assert.equal(await count(),2)
  await click('.trigger')
  await click('.trigger')
  console.log('PASS · 慢拖松开后生效，预览、失败及重新打开不误触发')
  for(const [fraction,level] of [[.04,'Low'],[.48,'High'],[.97,'Max'],[.75,'Max'],[.29,'Low']]){
    await click('.loop')
    await value('Persistent')
    await delay(155)
    assert.equal(await el('.hx-zone').count(),3)
    const before=await p.evaluate(()=>labUI.selects.length)
    const original=a.model.current().reasoningEffort
    await zone(fraction)
    await value(level)
    assert.equal((await lab.api(a)).enabled,false)
    assert.equal(a.model.current().reasoningEffort,level.toLowerCase())
    assert.equal(await p.evaluate(()=>labUI.selects.length),before+Number(original!==level.toLowerCase()))
  }
  assert.equal(lab.calls.length,0)
  console.log('PASS · ∞ 区间直切 Low、High、Max，同档也退出，无多余写入、无模型调用')
  await click('.loop')
  await value('Persistent')
  await el('.hx-zone').nth(1).focus()
  await el('.hx-zone').nth(1).press('Enter')
  await value('High')
  await p.emulateMedia({reducedMotion:'reduce'})
  const before=await count()
  await el('.amount').press('End')
  await value('Max')
  assert.equal(await count(),before)
  await p.emulateMedia({reducedMotion:'no-preference'})
  console.log('PASS · 持续区间可用键盘选择，减少动态效果时不散点')
  await p.addStyleTag({content:'body button,body button span,body .grip,body .disc,body input[type=range]{border-radius:7px!important;min-width:40px;height:32px;padding:2px} body button.loop{background:#eceeef!important;box-shadow:0 0 0 2px red!important}'})
  await delay(190)
  for(const s of ['.disc','.grip']){
    const result=await el(s).evaluate(n=>{
      const b=n.getBoundingClientRect()
      return [b.width,b.height,getComputedStyle(n).borderTopLeftRadius]
    })
    assert.deepEqual(result,[31,31,'50%'])
  }
  assert.equal(await el('.loop').evaluate(n=>getComputedStyle(n).boxShadow),'none')
  await lab.shot('24-round')
  console.log('PASS · 注入通用圆角矩形样式后，两枚 31px 白色圆钮仍为正圆')
  await click('.loop')
  await value('Persistent')
  a.followup(prompt('切出持续'))
  await waitFor(()=>lab.calls.length===1)
  await el('.status').waitFor()
  await zone(.14)
  await value('Low')
  gate.resolve()
  await a.whenIdle()
  await waitFor(()=>lab.ctx.goals.get(a)?.phase==='paused')
  assert.equal(lab.calls.length,1)
  assert.equal((await lab.api(a)).clock,null)
  assert.deepEqual(lab.browserErrors,[])
  assert.deepEqual(lab.errors,[])
  console.log('PASS · 工作中点击 Low 停止续跑，保留正在处理的人工轮并按原逻辑暂停目标')
} finally {gate.resolve();await lab.close()}
