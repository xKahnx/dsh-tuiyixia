// Verify the offline delivery viewer without opening the user's browser profile.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {artifacts,chromePath,chromium} from './browser.mjs'
const src=fileURLToPath(new URL('../',import.meta.url))
const version=JSON.parse(fs.readFileSync(path.join(src,'plugin/package.json'),'utf8')).version
const folder=path.resolve(src,'output/Tuiyixia_v'+version)
const temp=fs.mkdtempSync(path.join(artifacts,'gallery-'))
process.env.TEMP=temp;process.env.TMP=temp;process.env.TMPDIR=temp
const browser=await chromium.launch({executablePath:chromePath,headless:true,args:[
  '--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--no-first-run',
  '--disable-default-apps','--disable-gpu','--host-resolver-rules=MAP * ~NOTFOUND']})
try {
  const p=await browser.newPage({viewport:{width:1040,height:742}})
  const failures=[]
  p.on('pageerror',e=>failures.push(e.message))
  p.on('requestfailed',req=>failures.push(req.url()))
  p.on('console',msg=>{if(msg.type()==='error')failures.push(msg.text())})
  await p.route('**/*',route=>{
    if(!route.request().url().startsWith(pathToFileURL(folder+path.sep).href)){
      failures.push('External dependency')
      return route.abort()
    }
    return route.continue()
  })
  await p.goto(pathToFileURL(path.join(folder,'预览.html')).href)
  await p.locator('nav button').first().waitFor({timeout:3000})
  const buttons=p.locator('nav button')
  const count=await buttons.count()
  assert.equal(count,14)
  const test=async()=>{
    await p.waitForFunction(()=>document.querySelector('#screen').complete,{},{timeout:3000})
    assert(await p.locator('#screen').evaluate(el=>el.naturalWidth>0))
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  }
  await test()
  assert((await p.locator('#screen').getAttribute('src')).endsWith('.webp'))
  await p.screenshot({path:path.join(artifacts,'gallery-desktop.png'),fullPage:true})
  for(let i=0;i<count;i++){
    await buttons.nth(i).click()
    await test()
    assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true')
  }
  await p.setViewportSize({width:360,height:780})
  await buttons.nth(12).click()
  await test()
  await p.screenshot({path:path.join(artifacts,'gallery-small.png'),fullPage:true})
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.reload()
  await test()
  assert((await p.locator('#screen').getAttribute('src')).endsWith('.png'))
  assert.deepEqual(failures,[])
  console.log('PASS · offline viewer, 14 views, 2 viewport widths, reduced motion, zero remote requests')
} finally {await browser.close()}
