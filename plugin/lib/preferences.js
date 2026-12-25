import {randomUUID} from 'node:crypto'
import {limitsOf,defaults} from './budget.js'

export class UserError extends Error {}
const exact=(obj,keys)=>obj && typeof obj==='object' && !Array.isArray(obj) &&
  Object.keys(obj).length===keys.length && keys.every(key=>Object.hasOwn(obj,key))

function parse(value){
  if(!exact(value,['enabledByDefault','effort','progress','steering','limits']) ||
      typeof value.enabledByDefault!=='boolean' ||
      !['current','low','high','max'].includes(value.effort) ||
      !['stage','turn','native'].includes(value.progress) ||
      !['adjust','pause'].includes(value.steering) ||
      !exact(value.limits,Object.keys(defaults)))
    throw new UserError('默认参数不完整或包含不支持的选项。')
  let limits
  try {limits=limitsOf(value.limits)}
  catch(e){throw new UserError(e.message)}
  if(Math.abs(limits.yuan*100-Math.round(limits.yuan*100))>1e-7)
    throw new UserError('参考预算最多保留两位小数。')
  return Object.freeze({...value,limits})
}

// Store only defaults in DSH's own data domain. No chat text or session ids.
// One durable replacement per save. Reject stale drafts across windows or reloads.
export class Preferences {
  constructor(config){
    this.initial=parse({enabledByDefault:false,effort:'current',progress:'stage',steering:'adjust',limits:limitsOf(config)})
    this.values=this.initial
    this.version=randomUUID()
    this.domain=null
    this.writing=false
  }
  async open(storage){
    try {
      this.domain=await storage.open({name:'dsh_tuiyixia_settings',version:1,tables:{},
        global:{initial:this.initial,schema:{parse}}})
      this.values=this.domain.global.get()
    } catch {
      // Never overwrite corrupt or incompatible settings with a fallback.
      this.failure='默认设置暂时无法读取，已使用初始值。请检查 DSH 本地存储后重新加载插件。'
    }
  }
  view(){
    return {version:this.version,values:this.values,initial:this.initial,error:this.failure}
  }
  async save({version,values}){
    if(!this.domain||this.failure)throw new UserError('本地设置不可用，请重新加载插件。')
    if(this.writing||this.version!==version)throw new UserError('其他窗口已在修改默认值，请重新读取后再保存。')
    const next=parse(values)
    this.writing=true
    try {
      await this.domain.global.set(next)
      this.values=next
      this.version=randomUUID()
      return this.view()
    } catch {throw new UserError('保存失败，默认值尚未更改。请检查 DSH 本地存储。')}
    finally {this.writing=false}
  }
  async close(){await this.domain?.close()}
}
