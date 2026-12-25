import {createRequire} from 'node:module'
import {randomUUID} from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'

const require=createRequire(import.meta.url)
if (!process.env.DSH_MODULES) throw new Error('Set DSH_MODULES to the @deepseek-ai directory. See DEVELOPMENT.md.')
export const modules=path.resolve(process.env.DSH_MODULES)
export const source=path.resolve(process.env.TEST_PLUGIN || fileURLToPath(new URL('../plugin',import.meta.url)))
export const host=name=>require(path.join(modules,name))
export const waitFor=async (check,label='predicate',limit=3000)=>{
  const until=Date.now()+limit
  do {
    const result=await check()
    if (result) return result
    await delay(5)
  } while (Date.now()<until)
  throw new Error('Timeout: '+label)
}
const {Context}=host('cordis')
const {LlmAdapter,createUserMessage}=host('dsh-llm')
const plugin=await import(pathToFileURL(path.join(source,'index.js')))
export const prompt=(text,source={kind:'user',rpcId:randomUUID()})=>createUserMessage({source,content:[{type:'text',text}]})
export async function lab(options={}) {
  // No application bootstrap. No physical session store, provider or credentials.
  const ctx=new Context()
  const calls=[],errors=[]
  const gate=randomUUID()
  const model=new class extends LlmAdapter {
    async resolveModel(provider,id) {
      const base=await super.resolveModel(provider,id)
      if(provider==='fixture')return base
      return {...base,reasoning:{defaultEffort:'high',efforts:['off','low','high','max'].map(id=>({id,name:id}))}}
    }
    async *stream(req) {
      calls.push(req)
      const result=await options.respond?.(req,calls.length,ctx)??{text:'已处理 '+calls.length}
      if (result instanceof Error) throw result
      if (result.wait) await result.wait
      if (result.delay) await delay(result.delay)
      let block
      if (result.tool) {
        const id=randomUUID()
        const args=JSON.stringify(result.args||{})
        block={type:'tool-call',id,name:result.tool,arguments:args}
        yield {type:'block-start',index:0,blockType:'tool-call'}
        yield {type:'tool-call-delta',index:0,id,name:result.tool,argumentsDelta:args}
      } else {
        const text=result.text??'合成结果'
        block={type:'text',text}
        yield {type:'block-start',index:0,blockType:'text'}
        yield {type:'text-delta',index:0,text}
      }
      yield {type:'block-end',index:0,block}
      if (result.usage!==false) yield {type:'usage',usage:result.usage||{inputTokens:11,outputTokens:3,totalTokens:14}}
      yield {type:'finish',reason:{kind:result.finish??(result.tool?'tool-calls':'stop')}}
    }
  }()
  const load=async(name,config={})=>{
    const part=typeof name==='string'?host('dsh-'+name):name
    const f=ctx.plugin(part.default||part,config)
    await f.await()
    if (f.error) throw f.error
    return f
  }
  try {
    ctx.provide('workspaceRegistry',{list:()=>[]})
    ctx.provide('attachments',{imageHostPath:()=>{throw Error('fixture forbids attachments')}})
    for(const name of ['session-store','session-data-persisted','session-projection','system-prompt',
      'agent','llm','tools','tool-registry-native','agent-loop','goal','goal-round-driver']) await load(name)
    if (options.tools!==false) await load('tool-goal')
    ctx.llm.registerAdapter(['fixture','deepseek-official','deepseek-account'],model)
    ctx.on('agent/error',({error})=>{errors.push(error)},{global:true})
    const peer={principal:{kind:'owner'},signal:new AbortController().signal}
    ctx.on('webserver/authorize',(req,policy)=>req.headers['x-test-owner']===gate?{kind:'allow',peer}:{kind:'deny',status:403},{global:true})
    await load('host-webserver',{host:'127.0.0.1',port:0,compression:'none'})
    const scratch=fileURLToPath(new URL('../artifacts/',import.meta.url))
    fs.mkdirSync(scratch,{recursive:true})
    const storageRoot=options.storageRoot||fs.mkdtempSync(path.join(scratch,'prefs-'))
    if(!path.resolve(storageRoot).startsWith(path.resolve(scratch)+path.sep))throw Error('Storage must be isolated')
    await load('storage')
    await load('storage-json',{root:storageRoot})
    await load('storage-domain',{backend:'json'})
    const mount=()=>load(plugin,options.config||{rounds:4,minutes:2})
    const fiber=await mount()
    const origin=ctx.webServer.getOrigin()
    const headers={'x-test-owner':gate,'x-tuiyixia':'local-v1','content-type':'application/json'}
    const api=async (agent,params={op:'read'},extras={})=>{
      const res=await fetch(origin+'/api/tuiyixia/v1',{
        method:'POST',headers,body:JSON.stringify({id:agent.id,...params}),...extras
      })
      const body=await res.json()
      if (!res.ok) throw Object.assign(new Error(body.error||'http '+res.status),{status:res.status})
      return body
    }
    const set=async(agent,enabled=true,limits)=>api(agent,{op:'set',version:(await api(agent)).version,enabled,limits})
    const agent=async (provider='deepseek-official',id=randomUUID())=>ctx.agentLoop.create(id,
      {provider,model:'deepseek-flash'}, {cwd:path.resolve('.')})
    const prefs=async patch=>api({},patch?{op:'savePreferences',...patch}:{op:'preferences'})
    return {agent,api,set,prefs,storageRoot,origin,headers,calls,ctx,errors,mount,fiber,load,stop:()=>ctx.fiber.dispose()}
  } catch(e) {await ctx.fiber.dispose();throw e}
}
