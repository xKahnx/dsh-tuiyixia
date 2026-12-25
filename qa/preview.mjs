// Record the actual isolated client with its live CSS and canvas timings. No desktop capture.
import path from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {browserLab,artifacts,qaModule} from './browser.mjs'
import {prompt,waitFor} from './lab.mjs'
import {setTimeout as delay} from 'node:timers/promises'
const sharp=qaModule('sharp')
const end=Promise.withResolvers()
const l=await browserLab({viewport:{width:660,height:332},respond:(r,n,c)=>{
  if(n===1)return {tool:'get_goal',wait:end.promise}
  if(n===2){const goal=c.goals.get(l.agent);return {tool:'update_goal',args:{goal_id:goal.id,revision:goal.revision,action:'complete'}}}
  return {text:'完成'}
}})
const {page:p}=l
const frames=[],marks=[]
let running=true,sampling
async function record(){
  while(running) {
    const begin=performance.now()
    const data=await p.screenshot({type:'png',animations:'allow',timeout:3000})
    frames.push(data)
    marks.push((performance.now()+begin)/2)
    const remain=1000/30-performance.now()+begin
    if(remain>0)await delay(remain)
  }
}
const click=async (s,d=0)=>{
  await p.locator(s).click()
  await p.mouse.move(8,8)
  if(d)await delay(d)
}
async function pick(pos){
  const b=await p.locator('.amount').boundingBox()
  await p.mouse.click(b.x+b.width*pos,b.y+b.height/2)
  await p.mouse.move(9,8)
}
try {
  await click('.trigger',180)
  await pick(.14)
  await delay(225)
  sampling=record()
  await delay(900)
  await pick(.5)
  await delay(990)
  await p.locator('.bolt').hover()
  await delay(640)
  await click('.bolt',1560)
  await click('.bolt',400)
  await pick(.93)
  await delay(2110)
  await click('.bolt',1750)
  await click('.bolt',350)
  await click('.loop',2280)
  await click('.bolt',1480)
  // Dispatch real pointer presses in the merged rail, including a Max entry ring.
  await pick(.13)
  await p.waitForFunction(()=>document.querySelector('.readout')?.textContent==='Low')
  await delay(860)
  await pick(.51)
  await delay(780)
  await pick(.95)
  await delay(1360)
  await click('.loop',1050)
  await click('.trigger',410)
  await p.evaluate(()=>labUI.info({running:true}))
  l.agent.followup(prompt('验收计时'))
  await p.locator('.elapsed').waitFor()
  await delay(1960)
  await click('.trigger',1650)
  await click('.trigger',470)
  end.resolve()
  await waitFor(()=>l.agent.status==='idle')
  await p.evaluate(()=>labUI.info({running:false}))
  await p.locator('.elapsed').waitFor({state:'hidden'})
  await delay(940)
  running=false
  await sampling
  assert.deepEqual(l.browserErrors,[])
  assert.deepEqual(l.errors,[])
  assert.equal(l.ctx.goals.get(l.agent)?.phase,'complete')
}finally {
  end.resolve()
  running=false
  await sampling?.catch(()=>{})
  await l.close()
}
const delays=marks.map((t,i)=>i+1<marks.length?Math.max(10,Math.round(marks[i+1])-Math.round(t)):120)
const file=path.join(artifacts,'Tuiyixia-preview.webp')
await sharp(frames,{join:{animated:true},limitInputPixels:false}).webp({lossless:true,loop:0,delay:delays,effort:3}).toFile(file)
const saved=await sharp(file,{animated:true,limitInputPixels:false}).metadata()
assert(saved.pages>80)
assert.equal(saved.width,660)
assert.equal(saved.pageHeight,332)
const ms=saved.delay.reduce((n,x)=>n+x,0)
assert(ms>14000&&ms<32000)
fs.writeFileSync(path.join(artifacts,'preview.json'),JSON.stringify({frames:saved.pages,duration_ms:ms,width:saved.width,height:saved.pageHeight,bytes:fs.statSync(file).size},null,2))
console.log('Preview',saved.pages,'frames',ms,'ms',fs.statSync(file).size,'bytes')
