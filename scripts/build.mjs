import fs from 'node:fs'
import vm from 'node:vm'
const read=file=>fs.readFileSync(new URL('../ui/'+file,import.meta.url),'utf8').replaceAll('\r\n','\n').trim()
const {version}=JSON.parse(fs.readFileSync(new URL('../plugin/package.json',import.meta.url),'utf8'))
const bundle=[
  '// 推一下 · Generated from ui/*.js and ui/style.css by scripts/build.mjs',
  "window.__ModuleLoader__.load({id:'dsh-tuiyixia',factory:require=>{",
  "'use strict'",
  "const React=require('react')",
  'const VERSION='+JSON.stringify(version),
  'const STYLE='+JSON.stringify(read('style.css')),
  ...['motion.js','connection.js','controls.js','preferences.js','picker.js'].map(read),
  "return {inject:['slots','sessions','modelDirectories','remote','locale'],apply}",
  '}})',''
].join('\n')
new vm.Script(bundle,{filename:'client.js'})
fs.writeFileSync(new URL('../plugin/client.js',import.meta.url),bundle)
console.log('Built client.js',Buffer.byteLength(bundle),'bytes')
