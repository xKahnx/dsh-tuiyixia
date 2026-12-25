import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {lab,modules,source} from './lab.mjs'

export const artifacts=fileURLToPath(new URL('../artifacts/',import.meta.url))
const require=createRequire(import.meta.url)
export const qaModule=name=>require(process.env.QA_MODULES ? path.resolve(process.env.QA_MODULES,name) : name)
export const {chromium}=qaModule('playwright')
export const chromePath=process.env.CHROME_PATH||undefined

export async function browserLab(options={}) {
  fs.mkdirSync(artifacts,{recursive:true})
  const temp=fs.mkdtempSync(path.join(artifacts,'browser-'))
  process.env.TEMP=temp
  process.env.TMP=temp
  process.env.TMPDIR=temp
  const l=await lab(options)
  let chrome
  try {
    const agent=await l.agent()
    const second=await l.agent()
    // A closed persistence stub satisfies the task-board service dependency. Both sessions are in memory.
    l.ctx.provide('sessionPersistence',{create:()=>{throw Error('No disk in this test')}})
    l.ctx.provide('subagents',{rootOf:a=>a,waitForTreeWork:async()=>{}})
    await l.load('agent-team')
    if(!l.ctx.get('agentTeams'))throw Error('native agentTeams not running')
    const browserErrors=[]
    const captures=[]
    chrome=await chromium.launch({headless:true,executablePath:chromePath,args:[
      '--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions',
      '--disable-default-apps','--disable-gpu','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']})
    const page=await chrome.newPage({viewport:options.viewport||{width:820,height:454},
      extraHTTPHeaders:{'x-test-owner':l.headers['x-test-owner']},deviceScaleFactor:options.scale||1})
    page.setDefaultTimeout(3800)
    page.on('pageerror',e=>{browserErrors.push(e.message);console.error(e.stack)})
    page.on('console',msg=>{if(msg.type()==='error' && !msg.text().includes('Failed to load resource'))browserErrors.push(msg.text())})
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.origin===l.origin)return route.continue()
      browserErrors.push('Unexpected request outside isolated origin')
      return route.abort()
    })
    l.ctx.webServer.register({kind:'exact',path:'/hx-test',auth:'required',handler(req,res){
      res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'})
      res.end(fs.readFileSync(new URL('./fixture.html',import.meta.url)))
    }})
    await page.goto(l.origin+'/hx-test')
    // Load the shipped desktop curvature reset (it affects even a 50% radius).
    for(const sheet of ['base','corner-shape','focus']){
      const css=path.join(modules,'dsh-client-ui-theme','src','styles',sheet+'.css')
      await page.addStyleTag({content:fs.readFileSync(css,'utf8')})
    }
    const find=id=>[agent,second].find(a=>a.id===id)
    await page.exposeFunction('selectFixture',async(id,choice)=>{
      const a=find(id)
      a.model.select(choice)
      return a.model.current()
    })
    await page.exposeFunction('teamFixture',async(id,on)=>{
      const a=find(id)
      await l.ctx.agentTeams.setEnabled(a,on)
      return l.ctx.agentTeams.isEnabled(a)
    })
    await page.evaluate(()=>{
      window.chunks=new Map()
      window.__ModuleLoader__={load:r=>window.chunks.set(r.chunk||r.id,r)}
    })
    for(const part of ['dsh-client-ui-react','dsh-client-ui-slots','dsh-client-ui-model-selection']) {
      const dir=path.join(modules,part,'lib')
      for(const f of fs.readdirSync(dir).filter(f=>/^client.*\.js$/.test(f)))
        await page.addScriptTag({content:fs.readFileSync(path.join(dir,f),'utf8')})
    }
    await page.addScriptTag({content:fs.readFileSync(path.join(source,'client.js'),'utf8')})
    const {meta}=JSON.parse(fs.readFileSync(path.join(source,'locale','zh.json'),'utf8'))
    await page.evaluate(m=>{window.fixturePluginMeta=m},meta)
    await page.addScriptTag({content:fs.readFileSync(new URL('./shell.js',import.meta.url),'utf8')})
    await page.evaluate(ids=>window.startLab(ids),[agent.id,second.id])
    await page.locator('.hx-seat .trigger').waitFor()
    const shot=async(name,full=false)=>{
      const file=path.join(artifacts,name+'.png')
      await page.screenshot({path:file,clip:!full?await page.evaluate(()=>{
        const t=document.querySelector('[data-composer-card]').getBoundingClientRect()
        const p=document.querySelector('.hx-pop')?.getBoundingClientRect()
        const y=Math.max(0,Math.floor(Math.min(p?.top??Infinity,t.top-(document.querySelector('.hx-dock')?46:0))-20))
        return {x:0,y,width:innerWidth,height:innerHeight-y}
      }):undefined})
      captures.push(name)
    }
    const close=async()=>{
      try {await chrome.close()} finally {await l.stop()}
    }
    return {...l,agent,second,page,chrome,close,browserErrors,shot,captures}
  } catch(e) {try {await chrome?.close()} finally {await l.stop()};throw e}
}
