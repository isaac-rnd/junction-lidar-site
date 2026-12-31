import React,{useState} from 'react'
import {ArrowUpRight} from 'lucide-react'

export const searches=[
 ['Panels + road users','Pedestrian or cyclist within 1 second of panels tracked for at least 3 scans',174300,16,12,6498.422,120.256],
 ['Cyclists','Cyclist within half a second of a work zone',92166,20,20,550.281,78.170],
 ['All road users','Pedestrian or cyclist within 2 seconds of a work zone',831919,19,20,4814.406,76.077]
]
export function Intelligence(){
 const [id,select]=useState(0)
 const [,description,matches,drives,patterns,first,repeat]=searches[id]
 return <div className="evidence14 discovery16">
  <div className="eyebrow"><b/> Scenario intelligence &nbsp; / &nbsp; v0.16.0</div>
  <h2>Ten million intervals.<br/>Twenty clips for review.</h2>
  <p>Compare three measured searches across 10,000 simulated drives. Each queue takes up to two clips per drive and gives rare combinations first priority.</p>
  <div className="results16">
   <div className="filters16" role="group" aria-label="Measured searches">{searches.map(([name],i)=><button key={name} onClick={()=>select(i)} aria-pressed={id===i}>{name}</button>)}</div>
   <div aria-live="polite">
    <h3>{description}</h3>
    <div className="values16">{[[matches.toLocaleString('en-US'),'matches'],[drives,'drives selected'],[patterns,'combinations'],[repeat.toFixed(2)+' ms','repeat search']].map(([value,title])=><div key={title}><strong>{value}</strong>{title}</div>)}</div>
    <div className="clipGrid16" aria-hidden="true">{Array.from({length:20},(_,i)=><i key={i} className={i<patterns?'new16':''}/>)}</div>
    <p>{patterns} distinct combinations · {20-patterns} additional clips · {(first/1000).toFixed(2)} s for the first search</p>
   </div>
  </div>
  <p className="note detail">The first search counts combinations. Repeat timings are medians of five queries using saved counts and fresh review decisions. The 5.38 GB index took 377 seconds to build. This measures indexed metadata only. Camera search, inference and human review run separately.</p>
  <h3>Find scenes that look alike</h3>
  <p>Choose a camera example in Studio to compare events on other drives. The review assistant uses accepted, corrected and rejected examples to suggest which clips need a closer look. People make every decision. On three KITTI recordings, 111 camera events covered 110 distinct image files. The example search returned four clips on the other two drives in a median 143 ms with cached image features.</p>
  <a href="#docs">Explore the local workflow <ArrowUpRight size={16}/></a>
  <h3>What changed in perception?</h3>
  <div className="auditTable"><table aria-label="Reference observations matched by two settings"><thead><tr><th>Reference set</th><th>Previous matches</th><th>New matches</th><th>Extra predictions</th></tr></thead>
  <tbody>{[['Beacons · new recordings',66,120,360,20,33],['Beacons · prior audit',105,92,431,29,7],['Pedestrians · KITTI',97,111,135,177,285],['Cyclists · KITTI',29,33,37,6,12]].map(([name,b,a,n,old,now])=><tr key={name}><td>{name}</td><td>{b} / {n}</td><td>{a} / {n}</td><td>{old} → {now}</td></tr>)}</tbody></table></div>
  <p className="note detail">The expanded model trained on 571 images from <a href="https://doi.org/10.5281/zenodo.22914618">AHRV</a>. We matched individual beacons at 0.50 IoU. The separate road-user comparison changed the detector input from 768 × 224 to 960 × 288. It matched projected tracks within 1.25 m across 881 frames with only six pedestrian and two cyclist tracks. More matches came with extra review work. Scenario recall and customer savings remain unmeasured.</p>
  <h3>Live GPU results on every offscreen frame</h3>
  <p>We rendered a minute of synchronized camera and LiDAR replay at 1920 × 1080 for each input setting. Both runs averaged 60.01 frames/s, with a matching live result on all 3,600 frames per run. The standard setting finished two frames late. The larger input met every scheduled deadline in its run. The longest observed gaps were 26.97 and 21.84 ms respectively.</p>
  <p className="note detail"><strong>On-screen 60 FPS remains unverified.</strong> The Vega 8 rendered to a texture with up to 1,034,361 points. The RX 560X processed traffic predictions with five frames of lookahead. These tests exclude display presentation and the 30-minute foreground trial.</p>
 </div>
}
