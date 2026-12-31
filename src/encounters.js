// Independent, fictional intervals to illustrate drive frequency and a review budget.
const patterns=[
 ['Cones','Pedestrian',6],['Panels','Cyclist',3],['Cones + panels','Cyclist',1],
 ['Barrier','Pedestrian',2],['Warning board','Cyclist',5],['Panels','Pedestrian',4]
]
export const events=patterns.flatMap(([gear,user,count],g)=>Array.from({length:count},(_,j)=>{
 const drive=(g*3+j)%8, start=28+g*59+j*3
 const gap=[0,0.6,1.4,0.2,1.1][(g+2*j)%5], frames=3+((g+j*2)%7)
 return {gear,user,drive:'Route '+String.fromCharCode(65+drive),id:g+'-'+j,
  start,end:start+5,gap,actor:start+5+gap,frames,signature:gear+' / '+user}
}))
export function pick(task,order,budget,maxGap=2){
 const eligible=events.filter(e=>(task==='Both'||e.user===task)&&e.gap<=maxGap)
 const freq=new Map()
 for(const e of eligible){
  if(!freq.has(e.signature))freq.set(e.signature,new Set())
  freq.get(e.signature).add(e.drive)
 }
 const rows=eligible.map(e=>({...e,frequency:freq.get(e.signature).size})).sort((a,b)=>b.frames-a.frames||a.start-b.start)
 const seen=new Map()
 for(const r of rows){
  r.round=seen.get(r.signature)??0
  seen.set(r.signature,r.round+1)
 }
 rows.sort((a,b)=>order==='Rare first'?a.round-b.round||a.frequency-b.frequency||b.frames-a.frames:a.drive.localeCompare(b.drive)||a.start-b.start)
 const used=new Set()
 return rows.filter(row=>{
  if(used.has(row.drive))return false
  used.add(row.drive)
  return true
 }).slice(0,budget)
}

export function parseExample(input){
 const numbers={two:2,three:3,four:4,five:5,one:1}
 const phrase=input.trim().toLowerCase().replace(/\s+/g,' ').replace(/\?$/,'')
  .replace(/^(?:can|could) you /,'').replace(/^show me /,'show ')
  .replace(/\b(one|two|three|four|five)\b/g,v=>numbers[v])
  .replace(/\bconstruction (?:sites?|zones?)\b/,'work zones')
  .replace(/\bpeople on foot\b/,'pedestrians').replace(/\bbicycle riders?\b/,'cyclists')
  .replace(/\b(\d+) ?(?:ms|milliseconds)\b/,(_,n)=>Number(n)/1000+' seconds')
 const match=/^(?:find |show )?([2-5]) (?:rare )?(?:work zones?|roadworks) with (pedestrians? or cyclists?|pedestrians?|cyclists?) within (0(?:\.\d+)?|1(?:\.\d+)?|2(?:\.0+)?) ?(?:s|seconds?)$/.exec(phrase)
 if(!match)return null
 const [,number,person,gap]=match
 return {task:person.includes(' or ')?'Both':person.startsWith('cyclist')?'Cyclist':'Pedestrian',budget:+number,gap:+gap}
}
