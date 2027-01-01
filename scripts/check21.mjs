import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {buildSync} from 'esbuild'

const require=createRequire(import.meta.url)
const report=JSON.parse(fs.readFileSync('src/release21.json','utf8'))
assert.equal(report.version,'0.21.0')
for(const k of ['human_savings','presented_fps','full_drive_closure_accuracy'])assert.equal(report[k],null)
assert.equal(report.search.guard.unrelated.first,15)
assert.equal(report.search.repeat.unrelated.first,5)
assert.equal(report.search.repeat.unrelated.final,32)
assert.equal(report.replay.frames,108000)
assert.equal(report.replay.minutes.length,30)
for(const key of ['late','synced','images']){
 assert.equal(report.replay.minutes.reduce((n,m)=>n+m[key],0),report.replay[key])
}
const src=buildSync({entryPoints:['src/Coverage.jsx'],bundle:true,write:false,external:['react'],platform:'node',format:'cjs'}).outputFiles[0].text
let count=0
function render(name,...states){
 const mod={exports:{}}
 const loader=id=>id==='react'?{...React,useState:initial=>[states.shift()??initial,()=>{}]}:require(id)
 new Function('require','module','exports',src)(loader,mod,mod.exports)
 const html=renderToStaticMarkup(React.createElement(mod.exports[name]))
 assert.ok(!/NaN|undefined|Infinity/.test(html))
 count++
 return html
}
for(let i=0;i<4;i++)assert.ok(render('Coverage',i).includes('aria-pressed="true"'))
for(const [i,lib] of ['repeat','guard'].entries()){
 for(const [j,f] of ['unrelated','known','all'].entries()){
  const r=report.search[lib][f],html=render('Retrieval',i,j)
  assert.ok(html.includes(r.first+' / '+r.total) && html.includes(r.final+' / '+r.total))
 }
}
assert.ok(render('Retrieval',2).includes('417 / 444'))
for(const [i,k] of ['fine','small_only'].entries()){
 const d=report.tracking[k]
 assert.ok(render('People',i).includes(d.matched+' / '+d.references))
}
assert.ok(render('Work').includes('8 / 24'))
for(const [i,m] of report.replay.minutes.entries()){
 const html=render('Endurance',i)
 assert.ok(html.includes('Minute '+(i+1)+'</b>')&&html.includes(m.late+' late</span>'))
}
console.log('Verified v0.21 evidence and',count,'rendered dashboard states')
