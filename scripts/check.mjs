import fs from 'node:fs'
const html=fs.readFileSync('docs/index.html','utf8')
for (const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if(!path.startsWith('./')||!fs.existsSync('docs/'+path))throw Error('Invalid project path '+path)
}
fs.writeFileSync('docs/.nojekyll','')
for(const f of fs.readdirSync('docs',{recursive:true})){
  if(/\.(bin|onnx|sqlite|zip|mcap|tsv|csv|map|png|jpe?g|exe)$/i.test(f))throw Error('Unexpected public file '+f)
}
console.log('Static resources verified')
import {pick,events} from '../src/encounters.js'
import assert from 'node:assert/strict'
assert.equal(events.length,21)
for(const task of ['Both','Cyclist','Pedestrian']){
 for(const order of ['Rare first','Drive and time']){
  for(const n of [2,3,4,5]){
   const q=pick(task,order,n)
   assert.equal(new Set(q.map(r=>r.drive)).size,n)
   assert.ok(q.every(r=>(task==='Both'||r.user===task)&&r.gap<=2&&r.actor>=r.end))
  }
 }
}
assert.equal(new Set(pick('Both','Rare first',3).map(r=>r.signature)).size,3)
assert.equal(new Set(pick('Both','Drive and time',3).map(r=>r.signature)).size,1)
console.log('Synthetic queue filters, budgets and coverage verified')
