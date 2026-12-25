import {UserError} from './runtime.js'

const local=new Set(['127.0.0.1','::1','::ffff:127.0.0.1'])
export const endpoint='/api/tuiyixia/v1'

function authorized(req,peer) {
  // DSH Desktop validates its app origin before relaying. A normal browser must be same-origin.
  if (peer?.principal?.kind!=='owner' || !local.has(req.socket.remoteAddress)) return false
  const h=req.headers
  return /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d{1,5})?$/i.test(h.host||'') &&
    (!h.origin || [ 'http://'+h.host, 'https://'+h.host ].includes(h.origin)) &&
    (!h['sec-fetch-site'] || h['sec-fetch-site']==='same-origin') &&
    h['x-tuiyixia']==='local-v1' && h['content-type']?.split(';')[0]==='application/json'
}

async function read(req) {
  const chunks=[]
  let size=0
  for await (const part of req) {
    size+=part.length
    if (size>2048) throw new UserError('请求过大。')
    chunks.push(part)
  }
  try {return JSON.parse(Buffer.concat(chunks).toString('utf8'))}
  catch {throw new UserError('请求格式无效。')}
}

// One outstanding subscription per displayed, enabled session. A reconnect does not change the mode.
function wait(s,res) {
  if (s.watchers.size>=16) throw new UserError('这个会话打开的窗口过多。')
  return new Promise(resolve=>{
    const done=()=>{
      s.watchers.delete(done)
      res.off('close',done)
      clearTimeout(deadline)
      resolve()
    }
    const deadline=setTimeout(done,20000)
    deadline.unref?.()
    s.watchers.add(done)
    res.once('close',done)
    if (res.destroyed) done()
  })
}

export function route(service) {
  return {kind:'exact',path:endpoint,auth:'required',async handler(req,res,peer) {
    const reply=(status,data)=>{
      if (res.destroyed || res.writableEnded) return
      res.writeHead(status,{'content-type':'application/json; charset=utf-8',
        'cache-control':'private, no-store','x-content-type-options':'nosniff',
        'cross-origin-resource-policy':'same-origin'})
      res.end(JSON.stringify(data))
    }
    if (req.method!=='POST' || !authorized(req,peer)) return reply(403,{error:'只允许 DSH 本机用户。'})
    try {
      const msg=await read(req)
      if(msg?.op==='preferences')return reply(200,service.preferences.view())
      if(msg?.op==='savePreferences')return reply(200,await service.savePreferences(msg))
      if (!msg || typeof msg.id!=='string' || !msg.id || msg.id.length>256 ||
          !['read','watch','set'].includes(msg.op)) throw new UserError('无效的会话操作。')
      const s=service.forId(msg.id)
      if (msg.op==='set') return reply(200,service.set(s,msg))
      if (msg.op==='watch' && msg.cursor===service.snapshot(s).cursor) await wait(s,res)
      reply(200,service.snapshot(s))
    } catch (e) {
      if (e instanceof UserError) reply(409,{error:e.message})
      else reply(500,{error:'无法读取持续状态，请核对 DSH 版本和当前预设。'})
    }
  }}
}
