import React,{useState} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {sets,compareModel} from './regression.js'

export function Regression(){
 const [sample,choose]=useState(0),[model,select]=useState('Dual')
 const group=sets[sample]
 const {retained,gained,lost,missed,extra,total,detected,precision,recall}=compareModel(group,model)
 const segments=[['Retained',retained],['Gained',gained],['Lost',lost],['Missed by both',missed]]
 return <div className="evidence14 comparison17">
  <div className="eyebrow"><b/> Model comparison &nbsp; / &nbsp; v0.17.0</div>
  <h2>Which detections changed?</h2>
  <p>Compare two optional roadworks detectors with the standard model. Each labeled traffic beacon counts once. A lost detection is a beacon the standard model found and the selected model missed.</p>
  <div className="results16">
   <div className="choices17">
    <div><small>Recording sample</small><div className="filters16" role="group" aria-label="Recording sample">{sets.map(({name},i)=><button key={i} onClick={()=>choose(i)} aria-pressed={sample===i}>{name}</button>)}</div></div>
    <div><small>Compare with standard</small><div className="filters16" role="group" aria-label="Detector">{['Expanded','Dual'].map(k=><button key={k} onClick={()=>select(k)} aria-pressed={model===k}>{k}</button>)}</div></div>
   </div>
   <div aria-live="polite">
    <h3>{model} found {detected} of {total} beacons. Standard found {group.standard[0]}.</h3>
    <div className="track17" aria-hidden="true">{segments.map(([key,n])=><span key={key} style={{flex:n}}/>)}</div>
    <div className="values16 splits17">{segments.map(([key,n])=><div key={key}><strong>{n}</strong>{key}</div>)}</div>
    <p>{recall}% recall · {precision}% precision · {extra} unmatched predictions, compared with {group.standard[1]} for standard.</p>
    <p className="scope17">{group.note}</p>
   </div>
  </div>
  <p className="note detail">We matched boxes one to one at 0.50 IoU using <a href="https://doi.org/10.5281/zenodo.22914618">AHRV</a> labels. Dual combines the expanded detector with the earlier high-resolution detector. We chose thresholds on a separate 74-image sample. Individual beacon counts cannot establish detection rates for entire work zones.</p>
  <div className="notes17">
   <div><h3>One million vectors</h3><p>Exact top-ten search took a median 132 ms over five queries on generated 384-dimensional vectors. Opening and verifying the 1.54 GB index took 1.66 seconds. All five rankings matched the double-precision reference.</p>
   <p>The camera test used 111 real KITTI events across three drives. Each search returned four other-drive examples. Median search time was 31.5 ms after a 1.62-second build. A million real images remain untested.</p></div>
   <div><h3>More alerts to review</h3><p>On 881 KITTI frames, standard and detail settings both matched four pedestrian and two cyclist time windows. Unmatched alerts rose from 23 to 44 with the larger input.</p>
   <p>This small test compares time windows only. The pilot dashboard accepts paired reports with elapsed review times. Human time savings remain unmeasured.</p><a href="#docs">Read the pilot workflow <ArrowUpRight size={16}/></a></div>
  </div>
  <h3>How steady was replay?</h3>
  <p>Three one-minute 1080p runs with live GPU traffic perception averaged about 60 FPS offscreen. Each rendered 3,600 frames. The standard input is 768 × 224. Detail uses 960 × 288.</p>
  <div className="auditTable"><table aria-label="Offscreen frame pacing"><thead><tr><th>Input · lookahead</th><th>Synchronized frames</th><th>Late frames</th><th>Longest gap</th></tr></thead>
  <tbody>{[['Standard · 5 frames','3,593',49,55.56],['Detail · 5 frames','3,598',14,48.71],['Standard · 6 frames','3,600',11,71.28]].map(([name,count,late,gap])=><tr key={name}><td>{name}</td><td>{count}</td><td>{late}</td><td>{gap} ms</td></tr>)}</tbody></table></div>
  <p className="note detail">Longer lookahead gave the worker more time, with a larger replay buffer. Each setting was measured once. A 30-minute on-screen run remains unverified.</p>
 </div>
}
