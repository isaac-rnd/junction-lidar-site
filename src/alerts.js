// Recorded aggregates only. Order is pedestrian, then cyclist.
export const profiles=[
 {name:'Standard',input:'768 × 224',rows:[[4,17,10,7,0],[2,6,4,1,1]]},
 {name:'Detail',input:'960 × 288',rows:[[4,37,18,13,6],[2,7,2,5,0]]}
]
export function alertCounts(profile,kind){
 const rows=kind===0?profile.rows:[profile.rows[kind-1]]
 const [matched,before,after,merged,isolated]=rows.reduce((a,b)=>b.map((v,i)=>v+a[i]),[0,0,0,0,0])
 return {matched,before,after,merged,isolated,change:Math.round(100*(before-after)/before)}
}
