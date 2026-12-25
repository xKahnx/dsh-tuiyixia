// Model usage comes only from durable, live DSH settlements. No account or billing calls.
export const defaults = Object.freeze({rounds:30, minutes:120, yuan:5, tokens:1_000_000, repeats:3})
const ranges = Object.freeze({rounds:[1,256], minutes:[1,1440], yuan:[0.01,500], tokens:[1,100_000_000], repeats:[2,20]})

export function limitsOf(config={}, base=defaults) {
  if (!config || typeof config!=='object' || Array.isArray(config)) throw new Error('持续设置格式无效')
  const limits={}
  for (const [key,[min,max]] of Object.entries(ranges)) {
    const v=config[key]===undefined ? base[key] : config[key]
    if (!Number.isFinite(v) || v<min || v>max || (key!=='yuan' && !Number.isInteger(v)))
      throw new Error('持续设置超出范围 · '+key+' '+min+'–'+max)
    limits[key]=v
  }
  return Object.freeze(limits)
}

// RMB / 1M cache hit, new input, output. Peak API rates, independent of the local clock.
// https://api-docs.deepseek.com/zh-cn/quick_start/pricing/   2026-12-25
export function rates(route) {
  if (!['deepseek-account','deepseek-official'].includes(route?.provider)) return null
  if (['deepseek-flash','deepseek-v4-flash','deepseek-v4-flash-vision-exp'].includes(route.model)) return [.04,2,8]
  if (route.model==='deepseek-v4-pro') return [.30,9,27]
  return null
}
const count = value => Number.isSafeInteger(value) && value>=0 ? value : 0
export function cost(usage,route) {
  const cached=count(usage?.cacheReadTokens)
  const uncached=count(usage?.inputTokens)+count(usage?.cacheWriteTokens)
  // DSH outputTokens already includes reasoning tokens.
  const output=count(usage?.outputTokens)
  const tokens=Math.max(cached+uncached+output,count(usage?.totalTokens))
  const price=rates(route)
  const known=price!==null && tokens>0 && cached+uncached+output===tokens
  const yuan=known ? (price[0]*cached+price[1]*uncached+price[2]*output)/1_000_000 : 0
  return {tokens,yuan,known}
}

export function newBudget(limits,now) {
  return {limits, started:now, deadline:now+limits.minutes*60_000, calls:0, children:0,
    tokens:0, yuan:0, unpriced:0, missing:0, nextYuan:0, nextTokens:0, rounds:0, repeats:0}
}

export function charge(b,data,route,child=false) {
  // The final usage record is cumulative. An attempt can be committed without a message.
  const usage=data.usage ?? data.stream?.findLast(x=>x.chunk?.type==='usage')?.chunk.usage
  const c=cost(usage,data.message?.source ?? route)
  b.calls++
  if (child) b.children++
  if (!c.known) b.unpriced++
  if (!c.tokens) b.missing++
  b.tokens+=c.tokens
  b.yuan+=c.yuan
  if (!child) {
    b.nextYuan=c.yuan
    b.nextTokens=c.tokens
  }
}

export function exhausted(b, now, nextRound=false) {
  const {limits:l}=b
  if (now>=b.deadline) return ['duration','本次持续时间已到 '+l.minutes+' 分钟。']
  if (b.yuan+1e-10>=l.yuan) return ['budget','本次用量按 API 高峰价估算已达 ¥'+l.yuan+'。']
  if (b.tokens>=l.tokens) return ['tokens','本次已达到 '+l.tokens+' Token。']
  if (b.repeats>=l.repeats) return ['repeat','连续 '+l.repeats+' 轮回复和工具结果相同，请核对进展。']
  if (nextRound) {
    if (b.rounds>=l.rounds) return ['rounds','已达到 '+l.rounds+' 轮自动续跑。']
    if (b.yuan+b.nextYuan>l.yuan) return ['budget','按上一次主模型用量估算，剩余金额不足以再跑一轮。']
    if (b.tokens+b.nextTokens>l.tokens) return ['tokens','按上一次主模型用量估算，剩余 Token 不足以再跑一轮。']
  }
  return null
}
