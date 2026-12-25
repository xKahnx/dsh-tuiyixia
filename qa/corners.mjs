import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {browserLab} from './browser.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {source} from './lab.mjs'
const version=JSON.parse(fs.readFileSync(path.join(source,'package.json'),'utf8')).version
const lab=await browserLab({scale:2})
const {page:p}=lab
try {
  await p.locator('.trigger').click()
  await p.mouse.move(10,10)
  await delay(210)
  const shapes=()=>p.evaluate(()=>Object.fromEntries(['.fixture-send','.grip','.disc','.rail','.loop','.tag'].map(sel=>{
    const node=document.querySelector(sel)
    const st=getComputedStyle(node)
    return [sel,[st.getPropertyValue('corner-top-left-shape'),st.borderTopLeftRadius]]
  })))
  const geometry=await shapes()
  console.log('DSH theme',version,geometry)
  await lab.shot('native-shape-'+version)
  assert.equal(geometry['.fixture-send'][0],'superellipse(1.5)')
  // Chromium serializes the 'round' keyword as its equivalent superellipse(1).
  const round=/^(round|superellipse\(1\))$/
  for(const key of ['.grip','.disc','.rail','.loop','.tag'])assert.match(geometry[key][0],round,key)
  console.log('PASS · DSH 主题仍是 superellipse(1.5)，滑块、∞、轨道和标签单独使用 round')
  await p.locator('.loop').click()
  await p.locator('.readout:text-is("Persistent")').waitFor()
  await delay(240)
  const v=await shapes()
  assert.match(v['.disc'][0],round)
  assert.equal(v['.disc'][1],'50%')
  await lab.shot('native-shape-persistent-'+version)
  assert.deepEqual(lab.browserErrors,[])
  console.log('PASS · ∞ 开启后的圆形轮廓及 2 倍像素密度')
} finally{await lab.close()}
