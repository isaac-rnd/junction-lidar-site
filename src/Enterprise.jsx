import React,{useState} from 'react'
import data from './release20.json'

function Switch({label,options,current,set}){
 return <div className="filters16" role="group" aria-label={label}>
  {options.map((opt,i)=><button type="button" key={opt} aria-pressed={current===i} onClick={()=>set(i)}>{opt}</button>)}
 </div>
}
function Stats({rows}){
 return <div className="values16" aria-live="polite">{rows.map(([name,value])=>
  <div key={name}><strong>{value}</strong>{name}</div>)}</div>
}

function Search(){
 const [q,select]=useState(0)
 const key=['all','clustered','unrelated'][q]
 const current=data.scale.adaptive[key],fixed=data.scale.scale[key]
 return <>
  <p>Ten million generated events are grouped by similarity. Compare queries near a known group with queries that have no close group. Each search returns eight results.</p>
  <Switch label="Query family" options={['All queries','Near a group','Unrelated']} current={q} set={select}/>
  <Stats rows={[[ 'Median ranking time',current.median.toFixed(1)+' ms'],['Below 200 ms',current.under+' / '+current.queries],
      ['Shared with full scan',current.shared+' / '+8*current.queries],['Slowest query',current.max.toFixed(1)+' ms']]}/>
  <div className="timings20">{[['Fixed',fixed],['Adaptive',current]].map(([label,r])=>
   <div key={label}><span>{label}</span><div><i style={{width:100*r.median/400+'%'}}/></div><b>{r.median.toFixed(1)} ms</b></div>)}
   <small>Median ranking time · Center line marks the 200 ms target</small>
  </div>
  <p className="scope17">The fixed search reads four groups. The adaptive search can read just one when it stands out. Both methods missed 17 of 32 reference selections for unrelated queries. Use a full scan for an audit. These timings exclude ingestion, media loading and display.</p>
 </>
}
function Perception(){
 const [i,set]=useState(0)
 const rows=data.traffic[['standard','fine','large'][i]]
 const sum=(key,kind)=>rows.filter(r=>!kind||r.kind===kind).reduce((s,r)=>s+r[key],0)
 return <>
  <p>Four KITTI drives · 862 front-camera frames. Each projected reference center can match one same-class detection. Compare coverage with the number of boxes proposed for inspection.</p>
  <Switch label="Detector input" options={['Standard','High resolution','High resolution · size filter']} current={i} set={set}/>
  <Stats rows={[[ 'Pedestrian centers',sum('hit','pedestrian')+' / 46'],['Pedestrian boxes',sum('boxes','pedestrian')],
      ['Cyclist centers',sum('hit','cyclist')+' / 165'],['Cyclist boxes',sum('boxes','cyclist')]]}/>
  <p>{sum('missed')} missed time windows out of {sum('windows')} · {sum('extra')} unmatched grouped alerts</p>
  <p className="scope17">Standard uses 768 × 224 images. High resolution uses 1280 × 384. The exploratory filter keeps boxes at least 7% of image height. References cover 2–40 m. Detections can extend outside that range. Two drives had no qualifying references.</p>
  <p className="scope17">In a separate AHRV roadworks audit, the dual detector matched 36 of 96 beacon labels and produced 20 extra boxes. Lane closure accuracy and human review savings remain unmeasured.</p>
 </>
}
function Replay(){
 const [i,set]=useState(1)
 const r=data.replay[['solo','steady','replay'][i]]
 return <>
  <p>Compare live GPU perception alone with two adaptive mining schedules. Each run replayed 3,600 frames at 1080p for one minute offscreen.</p>
  <Switch label="Minimum mining interval" options={['Replay only','390 ms interval','190 ms interval']} current={i} set={set}/>
  <Stats rows={[[ 'Average FPS',r.offscreen_fps],['Background images',r.images],['Synchronized frames',r.matched_frames],
      ['Late frames',r.late]]}/>
  <p>Longest frame gap · {r.longest_gap_ms.toFixed(1)} ms</p>
  <p className="scope17">The scheduler delays background inference when the live detector needs more time. Every run missed some frame deadlines. These tests exclude on-screen presentation and a sustained 30-minute run.</p>
 </>
}
export function Enterprise(){
 const [tab,select]=useState(0)
 return <div className="evidence14 review19 release20">
  <div className="eyebrow"><b/> Scenario engineering &nbsp; / &nbsp; v0.20.0</div>
  <h2>How does search scale?</h2>
  <Switch label="Experiment" options={['10 million events','Perception accuracy','Replay under load']} current={tab} set={select}/>
  <div className="results16">{[<Search/>,<Perception/>,<Replay/>][tab]}</div>
  <p>In Studio, save a search to rerun it on new drives. Freeze an accepted collection to preserve its clip intervals, recording IDs and review revisions. <a href="#docs">Read the workspace guide</a></p>
 </div>
}
