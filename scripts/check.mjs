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
import {parseExample} from '../src/encounters.js'
for(const bad of ['','10 work zones','Find 3 work zones with cyclists within 3s','Find 3 work zones with cyclists within 1s at night']){
 assert.equal(parseExample(bad),null)
}
for(const [text,task,gap,budget] of [
 ['Find 3 work zones with cyclists within 1 second','Cyclist',1,3],
 ['Find 4 work zones with pedestrians within 0.5 seconds','Pedestrian',0.5,4],
 ['Find 3 work zones with pedestrians or cyclists within 2 seconds','Both',2,3]
]){
 assert.deepEqual(parseExample(text),{task,budget,gap})
 const q=pick(task,'Rare first',budget,gap)
 assert.ok(q.length>0&&q.length<=budget)
 assert.equal(q.length,new Set(q.map(r=>r.drive)).size)
 assert.ok(q.every(r=>r.gap<=gap&&(task==='Both'||r.user===task)))
}
const bundle=fs.readdirSync('docs/assets').filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync('docs/assets/'+f,'utf8')).join('')
for(const term of ['v0.15.0','Find clips','traffic beacons','123.52','60 FPS'])assert.ok(bundle.includes(term),term)
console.log('v0.15.0 search examples, interval limits and public measurements verified')
for(const term of ['v0.16.0','Scenario intelligence','Ten million intervals','60.01','174300','120.256'])assert.ok(bundle.includes(term),term)
console.log('Search comparison and live texture measurements present')
import {sets,compareModel} from '../src/regression.js'
assert.deepEqual(parseExample('Can you find five construction zones with people on foot within 500 ms?'),{task:'Pedestrian',budget:5,gap:0.5})
assert.equal(parseExample('Find 4 construction zones with cyclists within 2100 ms'),null)
for(const g of sets)for(const name of ['Expanded','Dual']){
 const r=compareModel(g,name)
 assert.equal(r.lost+r.retained,g.standard[0])
 assert.equal(r.missed+r.gained+r.retained+r.lost,g.total)
 assert.ok(r.missed>=0 && r.gained>=0)
}
assert.equal(compareModel(sets[0],'Dual').gained,18)
for(const term of ['v0.17.0','Which detections changed','71.28','3,598','31.5 ms'])assert.ok(bundle.includes(term),term)
console.log('v0.17 plain English example, paired model changes and measurements verified')
import {profiles,alertCounts} from '../src/alerts.js'
for(const profile of profiles)for(const type of [0,1,2]){
 const r=alertCounts(profile,type)
 assert.equal(r.merged+r.isolated,r.before-r.after)
 assert.equal(r.matched,[6,4,2][type])
}
assert.equal(alertCounts(profiles[0],0).change,39)
assert.equal(alertCounts(profiles[1],0).change,55)
for(const term of ['v0.18.0','5.37 s','28.13','How many alerts need review'])assert.ok(bundle.includes(term),term)
console.log('v0.18 temporal groups, isolated alerts and published results verified')
for(const term of ['v0.19.0','Which scenarios did we miss','Every 500 ms','4,096 candidates','0013 · 144 frames'])assert.ok(bundle.includes(term),term)
const release=JSON.parse(fs.readFileSync('src/release19.json','utf8'))
assert.equal(release.version,'0.19.0')
assert.equal(release.human_savings,null)
assert.equal(release.presented_fps,null)
const totals=k=>release.routes.reduce((sum,r)=>sum+r[k],0)
assert.deepEqual(['windows','missed','before','after','isolated'].map(totals),[3,0,23,9,6])
assert.deepEqual(release.runs.map(r=>[r.period,r.mined,r.matched_frames,r.late]),[[250,233,3599,26],[500,118,3599,23]])
assert.equal(release.ranks.at(-1).overlap,39)
assert.ok(release.ranks.at(-1).ms>0)
console.log('v0.19 matched centers, route coverage and concurrent replay present')
const r20=JSON.parse(fs.readFileSync('src/release20.json','utf8'))
assert.equal(r20.version,'0.20.0')
for(const key of ['closure_accuracy','human_savings','presented_fps'])assert.equal(r20[key],null)
for(const term of ['v0.20.0','10 million events','390 ms interval','High resolution','Freeze accepted'])assert.ok(bundle.includes(term),term)
assert.equal(r20.scale.adaptive.all.shared,143)
assert.equal(r20.scale.adaptive.unrelated.shared,15)
assert.equal(r20.replay.steady.matched_frames,3600)
assert.equal(r20.traffic.large.reduce((n,row)=>n+row.missed,0),1)
console.log('Verified v0.20 query groups, missed windows and replay results')
for(const term of ['v0.21.0','100M signatures','Blocked lanes','30-minute replay','What did the first search miss'])assert.ok(bundle.includes(term),term)
await import('./check21.mjs')
