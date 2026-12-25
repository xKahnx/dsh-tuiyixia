// Re-record the README loop with the bundled DSH client, a synthetic session and no model calls.
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'
import {browserLab,artifacts,qaModule} from './browser.mjs'
import {waitFor} from './lab.mjs'

const sharp=qaModule('sharp')
const viewport={width:574,height:256}
const scale=2, step=32
const frames=[],keys={}
const lab=await browserLab({viewport,scale})
const {page}=lab
const el=s=>page.locator(s)
const center=async s=>{
  const b=await el(s).boundingBox()
  return [b.x+b.width/2,b.y+b.height/2]
}
const settled=async value=>waitFor(()=>page.evaluate(v=>
  document.querySelector('.readout')?.textContent===v &&
  document.querySelector('.trigger')?.getAttribute('aria-busy')==='false',value),value)
let cursor,press=[0,0],held=false,lastClick=-1000
const titles=new Set()
const xs=[]

// Advance the real canvas in two rAF steps per frame. Seek CSS transitions
// and the Web Animations burst in lockstep, independent of screenshot speed.
async function capture(count=1,opacity=1){
  for(let j=0;j<count;j++){
    await page.clock.runFor(step)
    const state=await page.evaluate(({x,y,held,age,opacity,press})=>{
      const now=performance.now()
      for(const a of document.getAnimations()){
        const born=window.animationBirth
        if(!born.has(a)){born.set(a,now);a.pause()}
        a.currentTime=Math.min(now-born.get(a),a.effect.getComputedTiming().endTime)
      }
      const {arrow,pulse}=window.pointerDemo
      arrow.style.opacity=opacity
      arrow.style.transform='translate('+x+'px,'+y+'px) scale('+(held ? .84 : 1)+')'
      pulse.style.opacity=age<1 ? .75*(1-age) : 0
      pulse.style.transform='translate('+press[0]+'px,'+press[1]+'px) scale('+(.4+.8*age)+')'
      const button=document.querySelector('.grip')
      return [document.querySelector('.title span').textContent,parseFloat(button.style.left)]
    },{x:cursor[0],y:cursor[1],held,press,age:Math.min(1,(frames.length-lastClick)/9),opacity})
    titles.add(state[0])
    if(held&&state[0]!=='Persistent')xs.push(state[1])
    frames.push(await page.screenshot({type:'png',animations:'allow',timeout:5000}))
  }
}
async function move(to,n,bend=0,fade=false){
  const from=cursor
  for(let i=1;i<=n;i++){
    const t=i/n, u=t*t*(3-2*t)
    cursor=[from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u+bend*4*u*(1-u)]
    await page.mouse.move(...cursor)
    await capture(1,fade?1-u:1)
  }
}
async function down(){
  lastClick=frames.length
  press=cursor
  await page.mouse.down()
  held=true
  await capture(3)
}
async function up(){
  await page.mouse.up()
  held=false
}

try{
  await el('.trigger').click()
  const rail=await el('.amount').boundingBox()
  await page.mouse.click(rail.x+rail.width*.14,rail.y+rail.height/2)
  await settled('Low')
  await delay(260)
  await page.evaluate(()=>document.fonts.ready)
  const low=await center('.grip')
  const start=Date.now()
  await page.clock.install({time:new Date(start)})
  await page.clock.pauseAt(new Date(start+500))
  await page.evaluate(()=>{
    window.animationBirth=new WeakMap()
    // A headless screenshot omits the pointer. Restore it and mark presses.
    const layer=document.createElement('div')
    layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:20000;overflow:hidden'
    layer.innerHTML='<div style="position:absolute;left:-18px;top:-18px;width:36px;height:36px;box-sizing:border-box;border-radius:50%;border:1.6px solid #7960ed;background:#8263eb1a"></div>'+
      '<svg width="22" height="26" viewBox="-2 -2 22 26" style="position:absolute;left:-2px;top:-2px;transform-origin:2px 2px;filter:drop-shadow(0 1px 1px #1114)"><path fill="#202531" stroke="white" stroke-width="1.5" stroke-linejoin="round" d="M0 0 1.2 17.2 5.2 13.6 8.6 20.8 12.3 19.1 8.8 12.1 14.3 11.5Z"/></svg>'
    document.body.append(layer)
    window.pointerDemo={arrow:layer.lastElementChild,pulse:layer.firstElementChild}
  })
  cursor=[low[0]-48,low[1]+17]
  keys.low=frames.length
  await move([low[0]+2,low[1]+4],16,-5)
  await down()
  await move([rail.x+rail.width-13.5,cursor[1]],49)
  assert.deepEqual([...titles],['Low','High','Max'])
  assert(xs.at(-1)-xs[0]>145 && xs.every((v,i)=>!i||v>=xs[i-1]))
  await up()
  await settled('Max')
  assert.equal(await el('.hx-burst i').count(),14)
  keys.max=frames.length
  const bolt=await center('.bolt')
  await move([cursor[0]+12,cursor[1]+17],10,2)
  await capture(11)
  await move([bolt[0]+3,bolt[1]+3],19,-16)
  await down()
  await up()
  await waitFor(async()=>await el('.bolt').getAttribute('aria-pressed')==='true','team')
  await settled('Max')
  assert(lab.ctx.agentTeams.isEnabled(lab.agent))
  keys.team=frames.length
  await capture(36)
  const loop=await center('.disc')
  assert.equal(await el('.bolt .help').evaluate(e=>getComputedStyle(e).opacity),'1')
  await move([bolt[0]-21,bolt[1]+28],10,2)
  await capture(5)
  await move([loop[0]+4,loop[1]+4],20,-10)
  await down()
  await up()
  await settled('Persistent')
  keys.persistent=frames.length
  assert.equal(await el('.loop').getAttribute('aria-pressed'),'true')
  assert.equal(await el('.bolt').getAttribute('aria-pressed'),'true')
  assert((await lab.api(lab.agent)).enabled)
  await move([loop[0]+37,loop[1]+17],12,0,true)
  await capture(44,0)
  assert(await el('.grip').isHidden())
  assert.equal(lab.agent.model.current().reasoningEffort,'max')
  assert.equal(lab.calls.length,0)
  assert.deepEqual(lab.errors,[])
  assert.deepEqual(lab.browserErrors,[])
} finally {await lab.close()}

const dest=path.join(artifacts,'slider.webp')
await sharp(frames,{join:{animated:true},limitInputPixels:false})
  .webp({lossless:true,loop:0,delay:frames.map(()=>step),minSize:true,effort:5}).toFile(dest)
const meta=await sharp(dest,{animated:true,limitInputPixels:false}).metadata()
const ms=meta.delay.reduce((a,b)=>a+b,0)
assert.equal(meta.loop,0)
assert.equal(meta.width,viewport.width*scale)
assert.equal(meta.pageHeight,viewport.height*scale)
assert.equal(ms,step*frames.length)
assert(meta.pages>175)
console.log({keys,step,duration:ms,persistentMs:(frames.length-keys.persistent)*step,frames:meta.pages,bytes:fs.statSync(dest).size})
