import React,{useState} from 'react'
import report from './release21.json'

function Switch({label,options,value,change}){
 return <div className="filters16" role="group" aria-label={label}>
  {options.map((o,i)=><button type="button" key={o} aria-pressed={value===i} onClick={()=>change(i)}>{o}</button>)}
 </div>
}
function Values({rows}){
 return <div className="values16" aria-live="polite">{rows.map(([key,n])=>
  <div key={key}><strong>{n}</strong>{key}</div>)}</div>
}
function Compare({rows,total}){
 return <div className="bars21">{rows.map(([label,n])=>
  <div key={label}><span>{label}</span><div aria-hidden="true"><i style={{width:(100*n/total)+'%'}}/></div><b>{n} / {total}</b></div>)}</div>
}

export function Retrieval(){
 const [size,setSize]=useState(0)
 const [family,setFamily]=useState(0)
 const d=report.search
 const index=size===0?d.repeat:d.guard
 const r=index[['unrelated','known','all'][family]]
 const local=d.local
 return <>
  <Switch label="Library" options={['100M signatures','10M vectors','111 recorded events']} value={size} change={setSize}/>
  {size===2?<><h3>How much information does compression lose?</h3>
   <p>Each of 111 events from three research drives served as a query. Compare selected IDs against the full 8-bit vector scan, with at most two matches per other drive.</p>
   <Compare rows={[[ 'Binary only',local.signatures],['Rerank 16 per drive',local.reranked],['Guarded search',local.guarded]]} total={local.reference}/>
   <p className="scope17">These are the same selections counted across repeated searches. This small library fits in three groups. Binary ranking remains experimental. Studio uses full features for distributed scoring.</p>
  </>:<>
   <h3>{size===0?'100 million generated events':'10 million generated events'}</h3>
   <Switch label="Query family" options={['Unfamiliar','Known cluster','All queries']} value={family} change={setFamily}/>
   <p>{r.total/8} queries · eight results each. Bars show how many returned IDs also appeared in the exhaustive reference for the same representation.</p>
   <Compare rows={[[ 'First pass',r.first],['After fallback',r.final]]} total={r.total}/>
   <Values rows={size===0?[
    ['First-pass median',r.median.toFixed(1)+' ms'],['First-pass maximum',r.maximum.toFixed(1)+' ms'],
    ['Queries rescanned',family===1?0:4],['Shared scan time',family===1?'—':index.batch_s.toFixed(1)+' s']
   ]:[
    ['Final median',r.median>1000?(r.median/1000).toFixed(1)+' s':r.median.toFixed(1)+' ms'],
    ['Final maximum',r.maximum>1000?(r.maximum/1000).toFixed(1)+' s':r.maximum.toFixed(1)+' ms'],
    ['Final under 200 ms',r.under+' / '+r.total/8],['Queries rescanned',family===1?0:4]
   ]}/>
   <p className="scope17">{size===0?
   'Each event uses a 1,152-bit signature. The first pass reads one or four groups. Four ambiguous queries shared one additional pass over 14.4 GB. Its duration is the full batch time.':
   'Each vector has three 384-component channels. Four ambiguous queries each needed a separate full scan. Their reported times include this extra work.'} Encoding, display and human relevance judgments are outside these tests. The two libraries use different data and scoring methods.</p>
  </>}
 </>
}

export function People(){
 const [p,choose]=useState(0)
 const key=['fine','small_only'][p],d=report.tracking[key],raw=report.people[key]
 return <>
  <p>Six KITTI tracking clips · 120 frames. A match requires a one-to-one intersection over union of at least 0.5 with a labeled pedestrian. The filter checks weak, small boxes against the previous two frames.</p>
  <Switch label="Pedestrian filter" options={['High resolution','Temporal support']} value={p} change={choose}/>
  <Values rows={[[ 'Matched boxes',d.matched+' / '+d.references],['False positives',d.extra],['Small matches',d.small_hits+' / '+d.small],['Ignored boxes',d.ignored]]}/>
  <p className="scope17">Small labels are up to 45 pixels high. This is a selected camera sample with its own matching rules. It does not measure detection performance across a whole fleet.</p>
  <h3>Separate check on projected centers</h3>
  <p>On 862 frames, {raw.boxes} pedestrian proposals covered {raw.hits} of {raw.refs} projected pedestrian centers and {raw.small_hits} of {raw.small} small references. Cyclists matched {raw.cyclists} of {raw.cyclist_refs} centers. All {raw.windows} time windows matched, with {raw.extra} extra grouped alerts.</p>
  <p className="scope17">These centers come from 3D track labels. Here the small-object threshold is 12% of frame height. The filter stays off by default.</p>
 </>
}

export function Work(){
 const d=report.work
 return <>
  <p>One frame per video, selected from the ROADWork dataset. Eleven descriptions explicitly identify a blocked lane. The other 24 images come from work zones tagged with no travel alteration.</p>
  <Values rows={[[ 'Flagged blocked lanes',d.tp+' / '+d.positive],['Missed blocked lanes',d.fn],['False alerts',d.fp+' / '+d.negative],['Correct negatives',d.tn]]}/>
  <p>Work-zone objects appeared in the model’s output for {d.with_proposal} of {d.workzone_images} images. A simple rule based on their position in the picture missed more than half of the blocked lanes.</p>
  <p className="scope17">This camera cue is experimental. Full-drive lane closure accuracy remains unmeasured. Review the footage before assigning a closure label. <a href="https://www.cs.cmu.edu/~roadwork/">ROADWork dataset</a></p>
 </>
}

export function Endurance(){
 const [active,set]=useState(0)
 const r=report.replay,minute=r.minutes[active]
 return <>
  <p>30 minutes at 1920 × 1080 offscreen. Each minute repeats the same three research drives with live perception and paced background detection.</p>
  <Values rows={[[ 'Average FPS',r.fps.toFixed(4)],['Late frames',r.late.toLocaleString('en-US')],['Synchronized', (100*r.synced/r.frames).toFixed(2)+'%'],['Background images',r.images.toLocaleString('en-US')]]}/>
  <div className="trace21" role="group" aria-label="Select a minute to inspect late frames">
   {r.minutes.map((m,i)=><button type="button" key={i} title={'Minute '+(i+1)+' · '+m.late+' late'} aria-label={'Minute '+(i+1)+', '+m.late+' late frames'} aria-pressed={i===active} onClick={()=>set(i)}>
    <i style={{height:Math.max(3,95*m.late/Math.max(1,...r.minutes.map(x=>x.late)))+'%'}}/></button>)}
  </div>
  <div className="read21" aria-live="polite"><b>Minute {active+1}</b><span>{minute.fps.toFixed(3)} FPS</span><span>{minute.late} late</span><span>{minute.synced.toLocaleString('en-US')} / 3,600 synchronized</span><span>{minute.gap.toFixed(1)} ms longest gap</span></div>
  <p>{(100*r.late/r.frames).toFixed(2)}% of frames missed their deadlines. The longest gap was {r.gap.toFixed(1)} ms. Background detection processed {r.images.toLocaleString('en-US')} images while the viewer replayed {r.frames.toLocaleString('en-US')} frames.</p>
  <p className="scope17">Select a bar to inspect a minute. Taller bars mean more missed frame deadlines. A synchronized frame can still be late. The test measures GPU completion on a texture. On-screen presentation remains unverified.</p>
 </>
}

export function Coverage(){
 const [tab,choose]=useState(0)
 return <div className="evidence14 review19 release20 release21">
  <div className="eyebrow"><b/> Reliability study &nbsp; / &nbsp; v0.21.0</div>
  <h2>What did the first search miss?</h2>
  <Switch label="Study" options={['Search coverage','Pedestrians','Blocked lanes','30-minute replay']} value={tab} change={choose}/>
  <div className="results16">{[<Retrieval/>,<People/>,<Work/>,<Endurance/>][tab]}</div>
  <p>Compare results across drives with Studio’s distributed workers. <a href="#docs">Open the field guide</a></p>
 </div>
}
