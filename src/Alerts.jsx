import React,{useState} from 'react'
import {profiles,alertCounts} from './alerts'
import results from './measures18.json'

function Control({label,choices,value,onChange}){
 return <div><small>{label}</small><div className="filters16" role="group" aria-label={label}>
  {choices.map((choice,i)=><button type="button" key={choice} aria-pressed={i===value} onClick={()=>onChange(i)}>{choice}</button>)}
 </div></div>
}
export function Alerts(){
 const [idx,select]=useState(0),[type,choose]=useState(0)
 const profile=profiles[idx]
 const {matched,before,after,merged,isolated,change}=alertCounts(profile,type)
 return <div className="evidence14 report18">
  <div className="eyebrow"><b/> Temporal review &nbsp; / &nbsp; v0.18.0</div>
  <h2>How many alerts need review?</h2>
  <p>One cyclist can trigger several alerts. Junction groups nearby observations of the same road-user class and sets single observations aside for inspection. Compare the main queue with the original alerts on two recorded drives.</p>
  <div className="results16">
   <div className="choices17">
    <Control label="Road user" choices={['Both classes','Pedestrians','Cyclists']} value={type} onChange={choose}/>
    <Control label="Traffic input" choices={['Standard','Detail']} value={idx} onChange={select}/>
   </div>
   <section aria-live="polite" className="plot18">
    <h3>{change}% fewer unmatched alerts in the main queue</h3>
    <div className="legend18"><span>Matched windows</span><span>Unmatched alerts</span></div>
    {[['Original',before],['Grouped',after]].map(([name,n])=><div className="bar18" key={name}>
     <b>{name}</b><div><span style={{width:100*matched/(before+matched)+'%'}}>{matched}</span><span style={{width:100*n/(before+matched)+'%'}}>{n}</span></div><strong>{matched+n}</strong>
    </div>)}
    <p>{profile.input} input · {matched} of {matched} reference windows matched in both queues. Unmatched alerts fell from {before} to {after}.</p>
    <p className="scope17">{merged} {merged===1?'alert':'alerts'} merged into other groups · {isolated} moved to the isolated queue · 0 previously matched windows lost.</p>
   </section>
  </div>
  <p className="note detail">This research exercise covers 881 KITTI frames. We matched alert times against labeled intervals. An alert inside a window can refer to a different person. Two observations can join within 300 ms if the sensor timeline is continuous. A single observation remains available separately. Human review time was unmeasured.</p>
  <div className="notes17">
   <div><h3>Search across sensors</h3><p>Choose a clip, add a description and see the contribution of the camera, LiDAR geometry and text. Studio searches other drives and excludes clips already reviewed. On 111 real camera events, adding the third drive reused both earlier partitions.</p>
    <p>In a separate test with a million generated events, each with three 384-dimensional vectors, compact search took a median {results.time} per query. Its top eight shared {results.overlap} of 40 selections with a full-precision reference across five queries.</p>
   </div>
   <div><h3>Check every model change</h3><p>Compare two reports against the same reference labels. The release check flags lost windows and additional false positives. A required time saving also needs recorded review times.</p>
   <p>One minute of live GPU traffic replay averaged 60.009 FPS at 1080p offscreen. All 3,600 frames had synchronized results. Three frames were late, with a longest gap of 28.13 ms. The 30-minute on-screen target remains unverified.</p>
   <a href="#docs">Read the review guide</a></div>
  </div>
 </div>
}
