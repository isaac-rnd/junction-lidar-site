import React,{useState} from 'react'
import {Bike,PersonStanding,ChevronRight} from 'lucide-react'
import {pick,events,parseExample} from './encounters'
import results from './v14.json'

export function Queue(){
 const [task,filter]=useState('Both'),[order,sort]=useState('Rare first'),[budget,limit]=useState(3),[key,choose]=useState('')
 const [gapLimit,setGap]=useState(2),[error,warn]=useState('')
 const example='Find 3 work zones with cyclists within 1 second'
 const [phrase,type]=useState('Find 3 work zones with pedestrians or cyclists within 2 seconds')
 function search(text){
  type(text)
  const parsed=parseExample(text)
  if(!parsed){warn('Try “'+example+'”. Use 2–5 clips, pedestrians or cyclists and a gap of 0–2 seconds. The previous results are still shown.');return}
  warn('');choose('');filter(parsed.task);sort('Rare first');limit(parsed.budget);setGap(parsed.gap)
 }
 const rows=pick(task,order,budget,gapLimit)
 const combinations=new Set(rows.map(r=>r.signature)).size
 const chosen=rows.find(r=>r.id===key)??rows[0]
 const controls=[['Road user',task,filter,['Both','Cyclist','Pedestrian']],['Max gap (s)',gapLimit,v=>setGap(+v),[...new Set([0,0.5,1,1.5,2,gapLimit])].sort((a,b)=>a-b)],['Order',order,sort,['Rare first','Drive and time']],['Clip budget',budget,v=>limit(+v),[2,3,4,5]]]
 const {gear,user,drive,start,end,actor,frequency,frames,gap}=chosen??{}
 const Icon=user==='Cyclist'?Bike:PersonStanding
 return <div className="light"><section className="wrap finder" id="queue">
  <div className="eyebrow"><b/> Try the queue &nbsp; / &nbsp; Synthetic example</div>
  <h2>Which clips would you review first?</h2>
  <p>Pick a budget for {events.length} work-zone encounters across eight drives. Take one clip per drive. Switch the order to see how often the same combination comes up.</p>
  <form className="sceneSearch" onSubmit={e=>{e.preventDefault();search(phrase)}}>
    <label htmlFor="phrase">Search the example drives</label>
    <div><input id="phrase" type="search" required maxLength={140} value={phrase} onChange={e=>{type(e.target.value);warn('')}} placeholder={example}/><button type="submit">Find clips <ChevronRight size={18}/></button></div>
    <div className="suggestions"><button type="button" onClick={()=>search('Can you find five construction zones with people on foot within 500 ms?')}>Try plain English</button><button type="button" onClick={()=>search(example)}>Cyclists within 1 s</button><button type="button" onClick={()=>search('Find 4 work zones with pedestrians within 0.5 seconds')}>Pedestrians within 0.5 s</button>
    <button type="button" onClick={()=>search('Find 3 work zones with pedestrians or cyclists within 2 seconds')}>All road users</button></div>
    {error&&<p role="alert">{error}</p>}
  </form>
  <div className="queryStrip">{controls.map(([name,value,set,options])=><label key={name}>{name}
   <select value={value} onChange={e=>{choose('');type('');warn('');set(e.target.value)}}>{options.map(o=><option key={o}>{o}</option>)}</select>
  </label>)}<output aria-live="polite">{combinations} {combinations===1?'combination':'combinations'} in {rows.length} clips</output></div>
  {!chosen?<p>No matches within this gap. Try a longer interval.</p>:<div className="picks"><div>{rows.map((r,i)=><button key={r.id} onClick={()=>choose(r.id)} aria-pressed={chosen.id===r.id}>
    <span>0{i+1}</span><div><strong>{r.signature}</strong><small>{r.drive} · {r.start} s</small></div><ChevronRight size={18}/>
   </button>)}</div>
   <div className="intervals" aria-live="polite">
    <div className="eyebrow"><Icon size={20}/> {drive} &nbsp; / &nbsp; {start}–{end} s</div>
    <h3>{gear} / {user}</h3>
    <div className="laneTime"><span style={{left:'6%',width:'50%'}}>{gear}</span>
    <span style={{left:(56+gap*10)+'%',width:'26%'}}>{user}</span></div>
    <div className="qTimes"><span>{start} s</span><span>{end} s</span><span>{actor.toFixed(1)} s user</span></div>
    <p>This combination matches on {frequency} of 8 drives with the current filters. Equipment appears for {frames} consecutive scans. The road user {gap?'appears '+gap.toFixed(1)+' s later':'appears as the interval ends'}.</p>
    <p>Check the camera and LiDAR to see if their paths overlap. Timing alone cannot tell you.</p>
   </div></div>}
 </section></div>
}

export function Evidence(){
 const {query,repeat,latency,models}=results
 return <div className="evidence14">
  <div className="eyebrow"><b/> Earlier measurements &nbsp; / &nbsp; v0.14.0</div>
  <h2>From one million events to 20 clips.</h2>
  <div className="grid stats">{[[query+' ms','median search time'],['20 / 20','distinct combinations in the queue'],[latency+' ms','p95 offscreen GPU worker time']].map(([n,label])=><div key={n}><strong>{n}</strong>{label}</div>)}</div>
  <p className="note">We indexed one million synthetic intervals from 1,000 simulated drives. Of 83,193 matches, a budget of 20 with a two-clip cap per drive produced 20 combinations across 19 drives. Drive order gave nine combinations. Median search time was {query} ms on the first build and {repeat} ms on a second build that also returned the recording list. Each median covers five local searches. Timings exclude sensor processing, the Studio library load and human review.</p>
  <p className="note detail"><strong>Real sensor data.</strong> Three prepared <a href="https://www.cvlibs.net/datasets/kitti/">KITTI</a> sequences supplied 1,521 camera-paired scans and 182.3 million LiDAR points. The CPU mining test sampled every third scan. The recordings lack independent labels for work zones with pedestrians or cyclists, so this checks the workflow only.</p>
  <p className="note detail"><strong>GPU timing.</strong> On an RX 560X, the compact detector processed 30 paired KITTI scans four times. The worker timing excludes queuing, interprocess transfer and display. <strong>There is no 30-minute on-screen result for v0.14.0.</strong></p>
  <h3>What the detector missed</h3>
  <p>The compact model made fewer extra proposals and missed more labeled objects. The original detector remains the default.</p>
  <div className="auditTable"><table><thead><tr><th>Full image</th><th>Matched</th><th>Extra</th><th>Missed</th><th>Precision</th><th>Recall</th></tr></thead>
  <tbody>{models.map(([name,m,e,t])=><tr key={name}><td>{name}</td><td>{m}</td><td>{e}</td><td>{t-m}</td><td>{(100*m/(m+e)).toFixed(1)}%</td><td>{(100*m/t).toFixed(1)}%</td></tr>)}</tbody></table></div>
  <p className="note detail">60 unseen <a href="https://huggingface.co/datasets/StarLineResearch/Roadwork_Cones_Dataset">StarLine</a> test images with 242 distinct boxes. Same-class, one-to-one matching at 0.25 IoU. The compact model missed all 22 sign or board labels. These are object counts. Scenario accuracy and customer time savings still require independent review.</p>
 </div>
}
