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
export function pick(task,order,budget){
 const eligible=events.filter(e=>task==='Both'||e.user===task)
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
