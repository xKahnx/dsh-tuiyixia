import {randomUUID,createHash} from 'node:crypto'
import {charge,exhausted,limitsOf,newBudget,rates} from './budget.js'

import {Preferences,UserError} from './preferences.js'
export {UserError}
const human=m=>m?.source?.kind==='user' && typeof m.source.rpcId==='string' && !!m.source.rpcId && !m.source.principal
const ref=g=>({id:g.id,revision:g.revision})
const textOf=m=>(m?.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n').trim()
const own=(s,g)=>!!s.goal && s.goal===g?.id
const active=(s,g)=>own(s,g) && g.phase==='active' && g.activation==='armed'
const supported=(ctx,agent)=>['get_goal','update_goal'].every(n=>!!ctx.tools.get(n,agent))
const pendingOther='这个会话已有目标，请先在原生目标栏处理。'
const unavailable='当前预设没有提供目标工具，请切换到标准预设。'

// Only live, explicitly opened root sessions have a record. Never replay a user's old messages.
export class Tuiyixia {
  constructor(ctx,config={},now=Date.now) {
    this.ctx=ctx
    this.preferences=new Preferences(config)
    this.now=now
    this.states=new Map()
    this.stopped=false
  }
  alive(s) {
    return !this.stopped && this.states.get(s.agent)===s && this.ctx.agents.get(s.agent.id)===s.agent
  }
  fresh(agent){
    const session=agent.session
    return agent.status==='idle' && session.firstLiveSeq===0 && !session.header.origin &&
      !session.header.parentSession && !session.header.isSeeded && !session.requestHeader() &&
      !agent.inbox.nextTurn.length && !agent.inbox.nextStep.length && !this.ctx.goals.get(agent)
  }
  adoptDefaults(s){
    // A running or suspended job owns its original limits. On returning to
    // idle, apply deferred edits without arming an already-open chat.
    if(s.on||s.turn||s.prefs===this.preferences.values)return false
    const g=s.goal&&this.ctx.goals.get(s.agent)
    if(own(s,g)&&g.phase!=='complete')return false
    s.offer=false
    s.prefs=this.preferences.values
    if(!s.custom)s.limits=s.prefs.limits
    return true
  }
  async savePreferences(msg){
    const result=await this.preferences.save(msg)
    for(const s of this.states.values()){
      if(this.adoptDefaults(s))this.signal(s,true)
    }
    return result
  }
  forId(id) {
    const agent=this.ctx.agents.get(id)
    if (this.stopped || !agent || agent.session.header.origin==='subagent')
      throw new UserError('请在已打开的主会话中使用持续模式。')
    if (this.states.has(agent)) return this.states.get(agent)
    const prefs=this.preferences.values
    const s={agent,nonce:randomUUID(),index:0,sequence:0,watchers:new Set(),inputs:new Set(),
      on:false,turn:null,clock:null,goal:null,budget:null,prefs,limits:prefs.limits,custom:false,note:'',halt:false,
      offer:prefs.enabledByDefault&&this.fresh(agent)}
    this.states.set(agent,s)
    return s
  }
  signal(s,change=false) {
    if (change) s.index++
    s.sequence++
    for (const wake of [...s.watchers]) wake()
  }
  snapshot(s) {
    if (!this.alive(s)) throw new UserError('会话已关闭，请重新打开。')
    const g=this.ctx.goals.get(s.agent)
    const b=s.budget
    const reason=g && g.phase!=='complete' && !own(s,g) ? pendingOther :
      !supported(this.ctx,s.agent) ? unavailable : ''
    return {
      version:s.nonce+'-'+s.index, cursor:s.nonce+'-'+s.sequence, enabled:s.on,
      reason, note:s.note, limits:s.limits, priced:!!rates(s.agent.model.current()),
      effort:s.prefs.effort, autoStart:!!(s.offer&&!reason&&this.fresh(s.agent)),
      customLimits:s.custom,defaultLimits:this.preferences.values.limits,
      phase:own(s,g)?g.phase:null, active:active(s,g),
      clock:s.clock, now:this.now(),
      usage:b ? {calls:b.calls,children:b.children,tokens:b.tokens,yuan:b.yuan,
        unpriced:b.unpriced,missing:b.missing,rounds:b.rounds,started:b.started,deadline:b.deadline} : null
    }
  }
  set(s,{version,enabled,limits,auto=false,inherit=false}) {
    const current=this.snapshot(s)
    if (version!==current.version) throw new UserError('会话状态已变化，请刷新后重试。')
    if (typeof enabled!=='boolean') throw new UserError('开关值无效。')
    if(auto!==false && (auto!==true||!enabled||!current.autoStart))
      throw new UserError('当前会话已开始，不自动开启持续模式。')
    if(typeof inherit!=='boolean'||(inherit&&limits!==undefined))throw new UserError('上限来源无效。')
    let next=s.limits
    if (limits!==undefined||inherit) {
      if (current.active) throw new UserError('请先暂停目标再调整上限。')
      try {next=inherit?this.preferences.values.limits:limitsOf(limits,s.limits)}
      catch(e) {throw new UserError(e.message)}
    }
    const g=this.ctx.goals.get(s.agent)
    if (enabled && current.reason) throw new UserError(current.reason)
    if (enabled && !s.on && own(s,g) && g.phase!=='complete')
      throw new UserError('当前目标已暂停。请在目标栏恢复，或先清除旧目标。')
    s.offer=false
    if (limits!==undefined||inherit)s.custom=!inherit
    s.limits=next
    if (s.on!==enabled) {
      s.on=enabled
      s.note=''
      s.inputs.clear()
      if (!enabled) {
        s.clock=null
        this.adoptDefaults(s)
        this.stopDeadline(s)
        if (s.turn) {s.turn.manual=false;s.turn.proposal=null;s.turn.revoked=true}
        // A native pause cancels a running driver. If this is a human request, let it finish.
        if (active(s,g)) {
          this.ctx.goals.disarm(s.agent)
          if (s.agent.status==='running' && !s.turn?.automatic) s.pauseAtIdle=ref(g)
          else this.ctx.goals.pause(s.agent,ref(g))
        }
      }
    }
    this.signal(s,true)
    return this.snapshot(s)
  }
  stopDeadline(s) {
    clearTimeout(s.alarm)
    s.alarm=undefined
  }
  begin(s,at) {
    this.stopDeadline(s)
    const b=s.budget=newBudget(s.limits,at)
    s.signature=null
    s.note=''
    s.halt=false
    s.pauseAtIdle=null
    s.alarm=setTimeout(()=>{
      if (this.alive(s) && s.on && s.budget===b) this.protect(s,()=>this.enforce(s))
    },Math.max(1,b.deadline-this.now()))
    s.alarm.unref?.()
  }
  protect(s,fn) {
    if (!s || !this.alive(s)) return
    try {return fn()} catch {
      // Never damage the original prompt on a plugin failure. Fail closed for our own continuation.
      s.on=false
      s.clock=null
      s.inputs.clear()
      this.stopDeadline(s)
      s.note='持续状态异常，已停止插件续跑。请检查原生目标栏。'
      try {if (active(s,this.ctx.goals.get(s.agent))) this.ctx.goals.disarm(s.agent)} catch {}
      this.signal(s,true)
    }
  }
  defer(s,fn) {
    queueMicrotask(()=>this.protect(s,fn))
  }
  enforce(s,between=false) {
    if (!s.budget || !s.on) return false
    const g=this.ctx.goals.get(s.agent)
    if (!active(s,g)) return false
    const hit=exhausted(s.budget,this.now(),between)
    if (!hit) return false
    this.stopDeadline(s)
    s.halt=true
    if(s.turn)s.turn.revoked=true
    s.note=hit[1]
    this.ctx.goals.block(s.agent,ref(g),{code:'tuiyixia-'+hit[0],message:s.note})
    return true
  }
  goalChanged(s,change) {
    if (change.operation==='create' && s.creating) {
      s.goal=change.goal.id
      this.signal(s,true)
      return
    }
    if (!own(s,change.ref)) {
      if (change.operation==='create' && s.on) {s.on=false;s.clock=null;s.inputs.clear();s.note=pendingOther}
      this.signal(s,true)
      return
    }
    if (change.operation==='resume') {
      if (s.turn?.revoked && this.ctx.agents.currentInitiator()===s.agent) {
        this.ctx.goals.disarm(s.agent)
        s.pauseAtIdle=ref(change.goal)
        this.signal(s,true)
        return
      }
      // Only a new native resume edge can rearm a stopped goal. Its lifetime round cap still applies.
      // A rapid pause/resume can precede the cancelled turn's final events.
      if (s.turn?.enrolled) s.turn.superseded=true
      s.on=true
      s.clock=null
      this.begin(s,this.now())
    } else if (change.operation==='edit') {
      s.signature=null
      if (s.budget) s.budget.repeats=0
    } else {
      this.stopDeadline(s)
      // A goal tool can settle before the model writes its final answer.
      const closing=change.operation==='complete' || change.operation==='block'
      if (!closing || !s.turn?.enrolled) s.clock=null
      if (change.operation==='complete') {
        s.note=''
      } else {
        s.on=false
        s.inputs.clear()
        if (change.operation==='clear') {
          s.goal=null
          s.note=''
          s.budget=null
          s.halt=false
          this.adoptDefaults(s)
        } else if (change.operation==='block') {
          s.note=change.goal.blockedReason?.code?.startsWith('tuiyixia-') ?
            change.goal.blockedReason.message : '目标已阻塞，详见目标栏。'
        } else s.note='目标已暂停，可在目标栏恢复。'
      }
    }
    this.signal(s,true)
  }
  idle(s) {
    if(this.adoptDefaults(s))this.signal(s,true)
    if (s.pauseAtIdle) {
      const r=s.pauseAtIdle
      s.pauseAtIdle=null
      const g=this.ctx.goals.get(s.agent)
      if (g?.id===r.id && g.revision===r.revision && g.phase==='active' && g.activation==='disarmed')
        this.ctx.goals.pause(s.agent,r)
    }
    this.enforce(s,true)
  }
  inserted(agent,message) {
    const s=this.states.get(agent)
    if(!s||!human(message))return
    s.offer=false
    if(!s.on)return
    const g=this.ctx.goals.get(agent)
    if(s.prefs.steering==='pause'&&active(s,g)){
      // Disarm future rounds, never discard or cancel the inserted human turn.
      s.on=false
      s.clock=null
      this.stopDeadline(s)
      s.inputs.clear()
      if(s.turn){s.turn.manual=false;s.turn.proposal=null;s.turn.revoked=true}
      this.ctx.goals.disarm(agent)
      if(agent.status==='running')s.pauseAtIdle=ref(g)
      else this.ctx.goals.pause(agent,ref(g))
      s.note='收到新指示，已暂停持续模式。'
      this.signal(s,true)
      return
    }
    s.inputs.add(message.id)
  }
  preStep({agent,messages,turn,step,signal}) {
    const s=this.states.get(agent)
    if (!s || !this.alive(s) || s.turn?.number!==turn || signal.aborted) return
    const t=s.turn
    const direct=messages.some(human)
    if (s.halt && t.enrolled && !direct) return 'reject'
    if (!s.on) return
    const auto=messages.some(m=>m.source.kind==='goal' && m.source.goalId===s.goal)
    if (this.enforce(s,auto) && !direct && (auto || t.enrolled)) return 'reject'
    if (step!==1) return
    const m=messages.find(m=>human(m) && s.inputs.has(m.id))
    if (!m) return
    const g=this.ctx.goals.get(agent)
    if (g && g.phase!=='complete' && !active(s,g)) return
    if (!supported(this.ctx,agent)) {
      s.on=false
      s.clock=null
      s.note=unavailable
      this.signal(s,true)
      return
    }
    // Proposal for prompt context only. Refusal or cancellation before admission creates no goal.
    t.proposal=m.id
  }
  context(session) {
    const agent=this.ctx.agents.get(session?.id)
    const s=this.states.get(agent)
    if (!s?.on || !s.turn || session!==agent.session) return ''
    const running=active(s,this.ctx.goals.get(agent))
    const first=!!s.turn.proposal && !s.turn.enrolled && !running
    if (!first && !running) return ''
    const b=s.budget
    return [
      '本会话启用了「推一下」的持续模式。'+(first?'本轮直接发送的请求会自动登记为 DSH 目标，请勿重复创建。':'请以 get_goal 读取的当前目标和用户的最新指示为准。'),
      '遵守原有权限与用户的暂停、停止、范围变更要求。分阶段取得可验证的进展。不要为续跑而重复调用工具。',
      ...s.prefs.progress==='native'?[]:[(s.prefs.progress==='turn'?'每轮结束时':'每个阶段完成时')+
        '，在本会话中简要记录成果、验证依据和下一步。不要为此另建文件。'],
      '完成前核对全部验收条件，在证据充分后用 get_goal 获取当前版本并用 update_goal 标记 complete。需要用户决策时明确说明，不可代替用户授权。遵循原生目标工具的阻塞规则。',
      '本次自动续跑上限 '+s.limits.rounds+' 轮，最长 '+s.limits.minutes+' 分钟。'+
       (b && !first && (b.rounds+1>=s.limits.rounds || b.yuan>=s.limits.yuan*.8 || b.tokens>=s.limits.tokens*.8)
         ? '接近上限，请及时整理进度与续接方法。' : '')
    ].join('\n')
  }
  admitted(s,m,t) {
    if (!s.on) return
    if (m.source.kind==='goal' && m.source.goalId===s.goal && m.source.round>0 && !t.automatic) {
      t.automatic=true
      t.enrolled=true
      // A native resume may start with an automatic turn.
      s.clock??={turn:t.number,started:t.start}
      t.digest=createHash('sha256')
      t.reads=new Set()
      if (s.budget) s.budget.rounds++
      this.signal(s)
      return
    }
    if (!human(m) || !s.inputs.delete(m.id) || t.proposal!==m.id) return
    t.manual=true
    const g=this.ctx.goals.get(s.agent)
    if (!s.clock || !active(s,g)) s.clock={turn:t.number,started:t.start}
    this.signal(s)
    if (active(s,g)) {
      t.enrolled=true
      if (s.budget) s.budget.repeats=0
      s.signature=null
      return
    }
    // Keep raw prompt text out of the plugin state and HTTP responses. The native log owns the goal.
    const body=textOf(m)
    const objective=body.length>8192 ? body.slice(0,8100)+'\n（完整要求和约束见本会话第 '+t.number+' 轮原始消息。）' :
      body || '完成本会话第 '+t.number+' 轮用户随附件发出的要求。若意图不明，请向用户澄清。'
    this.defer(s,()=>{
      if (!s.on || s.turn!==t || !t.manual || t.proposal!==m.id) return
      const existing=this.ctx.goals.get(s.agent)
      if (existing && existing.phase!=='complete') {
        if (!active(s,existing)) {s.on=false;s.clock=null;s.note=pendingOther;this.signal(s,true)}
        return
      }
      s.creating=true
      try {
        const created=this.ctx.goals.create(s.agent,{objective,maxGoalRounds:s.limits.rounds})
        s.goal=created.id
        this.begin(s,t.start)
        t.enrolled=true
        this.signal(s,true)
      } finally {s.creating=false}
    })
  }
  finish(s,t,reason) {
    if (t.automatic && t.digest && s.budget && s.on) {
      const signature=t.digest.digest('hex')
      s.budget.repeats=s.signature===signature?s.budget.repeats+1:1
      s.signature=signature
    }
    // A turn can end while the same task is waiting for its next automatic round.
    if (!s.on || (t.enrolled && reason!=='completed') || !active(s,this.ctx.goals.get(s.agent))) s.clock=null
    s.turn=null
    this.signal(s)
    if (!t.enrolled || !s.on) return
    if (reason!=='completed') {
      s.on=false
      s.inputs.clear()
      this.stopDeadline(s)
      s.note=reason==='aborted'?'本轮已停止，自动续跑已关闭。':'本轮未正常完成，自动续跑已关闭。'
      const g=this.ctx.goals.get(s.agent)
      if (active(s,g)) this.ctx.goals.disarm(s.agent)
      this.signal(s,true)
    } else this.defer(s,()=>this.enforce(s,true))
  }
  // Include locally reported descendant usage. Ordinary forks never inherit a budget.
  owner(agent) {
    const seen=new Set()
    while (agent && !seen.has(agent)) {
      seen.add(agent)
      if (agent.session.header.origin!=='subagent') return this.states.get(agent)
      agent=this.ctx.agents.get(agent.session.header.parentSession)
    }
  }
  event(session,e) {
    const agent=this.ctx.agents.get(session.id)
    if (agent?.session!==session) return
    const settlement=e.type==='assistant/message' || e.type==='assistant/attempt'
    const s=settlement ? this.owner(agent) : this.states.get(agent)
    if (!s) return
    this.protect(s,()=>{
      const t=s.turn,d=e.data
      if (agent===s.agent && t?.superseded && e.type!=='turn/start') {
        if (e.type==='turn/end' && d.turn===t.number) s.turn=null
        return
      }
      if (settlement && s.budget && (t?.enrolled || active(s,this.ctx.goals.get(s.agent)))) {
        charge(s.budget,d,agent.model.current(),agent!==s.agent)
        this.signal(s)
        this.defer(s,()=>this.enforce(s))
      }
      if (agent!==s.agent) return
      if (e.type==='turn/start') {
        s.offer=false
        s.turn={number:d.turn,start:e.time,proposal:null,manual:false,automatic:false,enrolled:false}
        return
      }
      if (!t) return
      if (e.type==='user/message') this.admitted(s,d,t)
      if (d.turn!==t.number) return
      if (e.type==='turn/end') this.finish(s,t,d.reason.kind)
      if (!t.digest || e.type==='turn/end') return
      // Goal snapshots contain a new round counter even on an otherwise identical no-op.
      if (e.type==='tool/call' && d.name==='get_goal') {t.reads.add(d.callId);return}
      if (e.type==='tool/result' && t.reads.delete(d.message.toolCallId))return
      if (e.type==='assistant/message' || e.type==='tool/result') {
        const text=textOf(d.message)
        if (text || e.type==='tool/result')t.digest.update(JSON.stringify([e.type,text,!!d.message.isError]))
      }
      if (e.type==='tool/call') t.digest.update(JSON.stringify([d.name,d.arguments]))
    })
  }
  dispose(agent) {
    const s=this.states.get(agent)
    if (!s) return
    this.stopDeadline(s)
    s.inputs.clear()
    this.states.delete(agent)
    try {
      if (this.ctx.agents.get(agent.id)===agent && active(s,this.ctx.goals.get(agent))) this.ctx.goals.disarm(agent)
    } finally {this.signal(s,true)}
  }
  stop() {
    this.stopped=true
    for (const agent of this.states.keys()) this.dispose(agent)
  }
}
