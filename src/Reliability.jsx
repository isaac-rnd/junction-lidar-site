import React,{useState} from 'react'
import data from './release19.json'

function Toggle({label,choices,index,change}){
 return <div className="filters16" aria-label={label} role="group">
  {choices.map((text,i)=><button type="button" key={text} aria-pressed={index===i} onClick={()=>change(i)}>{text}</button>)}
 </div>
}

function Numbers({items}){
 return <div className="values16" aria-live="polite">
 {items.map(([name,n])=><div key={name}><strong>{n}</strong>{name}</div>)}
 </div>
}

export function Reliability(){
 const [drive,setDrive]=useState(0),[load,setLoad]=useState(0)
 const routes=data.routes.filter(x=>!drive||x.drive===['','0005','0013'][drive])
 const total=(key,kind)=>routes.filter(x=>!kind||x.kind===kind).reduce((v,x)=>x[key]+v,0)
 const centers=kind=>total('refs',kind)?total('hits',kind)+' / '+total('refs',kind):'No labels'
 const run=data.runs[load],rank=data.ranks.at(-1)
 return <div className="evidence14 review19">
  <div className="eyebrow"><b/> Recording audit &nbsp; / &nbsp; v0.19.0</div>
  <h2>Which scenarios did we miss?</h2>
  <p>A pedestrian alert can occur at the right time and still point to the wrong person. Compare time windows and image locations on two additional KITTI drives. The fixed detector processed 298 front-camera frames.</p>
  <div className="results16">
   <Toggle label="Recording coverage" choices={['Both drives','0005 · 154 frames','0013 · 144 frames']} index={drive} change={setDrive}/>
   <Numbers items={[['Reference windows',total('windows')],['Missed windows',total('missed')],['Extra alerts before grouping',total('before')],['Extra alerts after grouping',total('after')]]}/>
   <div className="spatial19" aria-live="polite">
    {['pedestrian','cyclist'].map(k=><div key={k}>
     <b>{k==='pedestrian'?'Pedestrian':'Cyclist'}</b><span>{centers(k)}</span>
     <div className="meter19">{total('refs',k)>0&&<i style={{width:100*total('hits',k)/total('refs',k)+'%'}}/>}</div>
     <small>{total('boxes',k)} proposed boxes</small>
    </div>)}
   </div>
   <p className="scope17">The bars show how many projected reference centers fell inside a matching box. Each center and box can match once. Only labeled people and cyclists 2–40 m away count as references. Camera detections can extend beyond that range.</p>
   <p className="scope17">{total('isolated')} isolated alerts stayed available for review. {drive===2?'This drive had no qualifying reference windows. Recall cannot be estimated here.':'All three labeled windows came from drive 0005. A time match alone cannot verify location.'} Human review savings remain unmeasured.</p>
  </div>
  <div className="notes17">
   <div><h3>Search a million events</h3>
    <p>A compact first pass selected 4,096 candidates for closer comparison. Median ranking took <b>{rank.ms.toFixed(1)} ms</b> across five queries, including partition checks. The top eight shared {rank.overlap} of 40 selections with a full-precision reference.</p>
    <p>This Windows CPU test used generated vectors. It excludes model loading, building the index, verifying original media and displaying clips. The real drive test covered 111 events on three recordings.</p>
   </div>
   <div><h3>Replay while mining</h3>
    <Toggle label="Mining interval" choices={['Every 250 ms','Every 500 ms']} index={load} change={setLoad}/>
    <div aria-live="polite">
     <p>At 1080p, replay averaged <b>{run.offscreen_fps} FPS</b> while the GPU processed {run.mined} additional images. {run.matched_frames.toLocaleString('en-US')} of 3,600 frames had synchronized results.</p>
     <p>{run.late} frames missed their deadline. The longest gap was {run.longest_gap_ms.toFixed(2)} ms. Each test lasted one minute offscreen. Sustained 30-minute on-screen performance remains unverified.</p>
    </div>
   </div>
  </div>
 </div>
}
