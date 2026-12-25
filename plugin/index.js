import {Tuiyixia} from './lib/runtime.js'
import {route} from './lib/http.js'

export const name='dsh-tuiyixia'
export const inject=['agents','goals','systemPrompt','tools','webServer','storageDomain']

export async function apply(ctx,config={}) {
  const service=new Tuiyixia(ctx,config)
  await service.preferences.open(ctx.storageDomain)
  ctx.effect(()=>()=>service.preferences.close(),'推一下 · 关闭默认参数存储')
  const on=(name,fn)=>ctx.on(name,fn,{global:true})
  const guarded=(agent,fn)=>{
    const state=service.states.get(agent)
    return service.protect(state,()=>fn(state))
  }
  ctx.effect(()=>()=>service.stop(),'推一下 · 回收会话与计时器')
  ctx.effect(()=>ctx.webServer.register(route(service)),'推一下 · 本机控制')
  ctx.systemPrompt.context({
    name:'tuiyixia:goal',order:710,interpolate:false,required:true,
    text:({session})=>session ? service.context(session) : ''
  })
  on('agent/inbox/inserted',({agent,message})=>service.inserted(agent,message))
  on('agent/inbox/discarded',({agent,message})=>{service.states.get(agent)?.inputs.delete(message.id)})
  on('agent/pre-step',async (proposal,next)=>{
    const decision=guarded(proposal.agent,()=>service.preStep(proposal))
    if (decision==='reject') return {kind:'reject'}
    return next()
  })
  on('session/event',(session,event)=>service.event(session,event))
  on('goal/changed',({agent,change})=>{guarded(agent,s=>service.goalChanged(s,change))})
  on('goal/activation-changed',({sessionId})=>{
    const s=service.states.get(ctx.agents.get(sessionId))
    if (s) service.defer(s,()=>{
      const g=ctx.goals.get(s.agent)
      if (s.on && g?.id===s.goal && g.phase==='active' && g.activation==='disarmed') {
        s.on=false
        s.clock=null
        s.inputs.clear()
        service.stopDeadline(s)
        s.note='续跑已停止，请在目标栏手动恢复。'
        service.signal(s,true)
      }
    })
  })
  on('agent/status',({agent,status})=>{if(status==='idle') guarded(agent,s=>service.idle(s))})
  on('agent/disposed',({agent})=>service.dispose(agent))
}
