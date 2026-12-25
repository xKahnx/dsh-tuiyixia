// Every test process is pointed at the standalone archive's unpacked files.
import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {host} from './lab.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const artifacts=path.join(root,'artifacts')
const stage=JSON.parse(fs.readFileSync(path.join(artifacts,'stage.json'),'utf8'))
assert.match(stage.dir,/^release-[a-z0-9_-]+$/)
assert.match(stage.archive,/^dsh-tuiyixia-[0-9.]+\.tgz$/)
const base=path.join(artifacts,stage.dir),plugin=path.join(base,'unpacked')
const sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
assert.equal(sha(path.join(base,stage.archive)),stage.sha256)
const rows=[]
const meta={node:process.version,dsh:host('dsh-agent/package.json').version,sha256:stage.sha256}
const logs=path.join(base,'tests')
fs.mkdirSync(logs,{recursive:true})
for(const [file,expected] of [
  ['smoke',1],['loader.test',5],['host.test',30],['settings.test',8],['restart.test',2],
  ['ui.test',27],['anchor-stress',3],['rail.test',6],['settings-ui',7],['corners',2],['preview',0]
]) {
  const result=spawnSync(process.execPath,['qa/'+file+'.mjs'],{cwd:root,encoding:'utf8',timeout:140000,
    windowsHide:true,env:{...process.env,TEST_PLUGIN:plugin,NO_COLOR:'1'}})
  if(result.error)throw result.error
  const log=(result.stdout+'\n'+result.stderr).trim().replaceAll(root,'').replaceAll(root.replaceAll('\\','/'),'')
  fs.writeFileSync(path.join(logs,file+'.txt'),log+'\n')
  if(result.status!==0){console.error(log.slice(-2300));process.exit(1)}
  if(file==='ui.test') {
    assert(log.includes('UI passed '+expected+' screenshots 20'))
    meta.browser=log.match(/browser ([\d.]+)/)?.[1]
  }else if(['anchor-stress','rail.test','settings-ui','corners'].includes(file)) {
    assert.equal(log.split('\n').filter(line=>line.startsWith('PASS · ')).length,expected)
  }else if(file.endsWith('.test')) {
    assert.match(log,new RegExp('pass '+expected+'\\b'))
    assert.match(log,/fail 0\b/)
    assert.match(log,/skipped 0\b/)
  }
  if(expected)rows.push({name:file,pass:expected,failed:0,skipped:0})
  console.log('PASS',file,expected||log)
}
const total=rows.reduce((n,x)=>n+x.pass,0)
assert.equal(total,91)
fs.writeFileSync(path.join(logs,'result.json'),JSON.stringify({...meta,total,rows},null,2))
console.log('PASS · unpacked',total,'checks',stage.sha256)
