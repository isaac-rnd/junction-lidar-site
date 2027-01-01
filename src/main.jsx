import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,ArrowUpRight,BookOpen,Play,Pause,CarFront,PersonStanding,Bike,TrafficCone,ScanLine,ChevronDown,Menu,X} from 'lucide-react'
import {scenes,renderCloud,point,actor,distance} from './cloud.js'
import {Corridor} from './Corridor.jsx'
import {Coverage} from './Coverage.jsx'
import {Enterprise} from './Enterprise.jsx'
import {Reliability} from './Reliability.jsx'
import {Alerts} from './Alerts.jsx'
import {Regression} from './Regression.jsx'
import {Intelligence} from './Intelligence.jsx'
import {Findings} from './Findings.jsx'
import {Queue,Evidence} from './Queue.jsx'
import trial from './measures.json'
import './style.css'
import './coverage.css'

const git='https://github.com/isaac-rnd/junction-lidar-site'
const icons=[CarFront,PersonStanding,Bike,TrafficCone]
function Brand(){
 return <a className="brand" href="#overview"><img src="./mark.svg" width="32" height="32" alt=""/>Junction <span>LiDAR</span></a>
}
function Header(){
 const [menu,toggle]=useState(false)
 return <header id="overview"><div className="wrap head">
  <Brand/>
  <nav className={menu?'open':''} onClick={()=>toggle(false)}>
   <a href="#demo">Replay</a><a href="#queue">Review queue</a><a href="#benchmarks">Benchmarks</a><a href="#docs">Docs</a><a href="#score">Pilot metrics</a>
  </nav>
  <a className="github" href="#pilot">Plan a pilot <ArrowRight/></a>
  <button className="menu" aria-expanded={menu} aria-label="Toggle navigation" onClick={()=>toggle(!menu)}>{menu?<X/>:<Menu/>}</button>
 </div></header>
}
function Replay(){
 const canvas=useRef(null),draw=useRef(null)
 const [i,choose]=useState(3), [t,seek]=useState(.52),[playing,play]=useState(false)
 const scene=scenes[i], [x,y]=actor(i,t), [u,v]=point(x,y,2)
 useEffect(()=>{draw.current=renderCloud(canvas.current)},[])
 useEffect(()=>{draw.current(i,t)},[i,t])
 useEffect(()=>{
  if(!playing)return
  let id,prev=performance.now()
  function tick(now){
   if(now-prev>40){const dt=Math.min(now-prev,200);prev=now;seek(z=>(z+dt/6000)%1)}
   id=requestAnimationFrame(tick)
  }
  id=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(id)
 },[playing])
 function start(){play(true);document.querySelector('#demo').scrollIntoView({block:'center',behavior:'smooth'})}
 return <><main className="wrap">
  <div className="hero">
   <div className="intro">
    <div className="eyebrow"><b/> ADAS SCENARIO MINING &nbsp; / &nbsp; v0.21.0</div>
    <h1>Find rare events.<br/><em>Review by clip.</em></h1>
    <p>Find work zones with pedestrians or cyclists. Match clips across drives using camera images, LiDAR geometry and text. Save repeatable searches and freeze reviewed clips for the next model comparison.</p>
    <div className="actions"><button className="primary" onClick={start}>Play scene <ArrowRight/></button><a href="#queue"><BookOpen/> Try a search</a></div>
   </div>
   <div className="visual" id="demo">
    <canvas ref={canvas} aria-label={scene.explain} role="img"/>
    <div className="target" style={{left:u/10.4+'%',top:v/7.28+'%'}}>{scene.object} {scene.id}<strong>{distance(i,t).toFixed(1)} m</strong></div>
    <div className="hud"><i/> Synthetic replay</div>
   </div>
  </div>
  <div className="panel">
   <div className="controls">
    <div className="switches">{scenes.map(({key,label},n)=>{
     const Icon=icons[n]
     return <button key={key} onClick={()=>{choose(n);seek(.52)}} aria-pressed={i===n}><Icon/>{label}</button>
    })}</div>
    <div className="player">
     <button className="play" onClick={()=>play(!playing)} aria-label={playing?'Pause':'Play'}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>
     <input aria-label="Replay position in seconds" type="range" min="0" max="6" step=".01" value={t*6} style={{'--p':t*100+'%'}} onChange={e=>{play(false);seek(Number(e.target.value)/6)}}/>
     <output>{(t*6).toFixed(2)} <span>/ 6.00 s</span></output>
    </div>
   </div>
   <div className="caption" aria-live="polite"><span><ScanLine/> {scene.query}</span><p>{scene.explain}</p></div>
  </div>
 </main><Queue/><Corridor/><Studio inspect={(n,t)=>{choose(n);seek(t);play(false);document.querySelector('#demo').scrollIntoView({block:'center',behavior:'smooth'})}}/></>
}
// Sample the same scene geometry used by the replay, including the host center.
const examples=scenes.map((scene,i)=>{
 const sample=Array.from({length:61},(_,n)=>{
   const t=n/60
   return {t,d:distance(i,t)}
 }).reduce((a,b)=>b.d<a.d?b:a)
 return {...scene,i,...sample,skew:[19.3,7.6,12.4,9.1][i]}
})
const steps=[
 ['Import','Start with four synthetic tracks.','The desktop importer reads ROS PointCloud2 in MCAP and ROS bags. Check timestamps and coordinate frames before analyzing a recording.'],
 ['Find','Narrow the review queue.','Try the 15 ms sensor filter or select a road user. In the desktop app you can also search descriptions and reviewer notes.'],
 ['Review','Check the closest frame.','Open a replay, inspect the motion, then return here to record a decision. A corrected label keeps the original alongside it.'],
 ['Export','Take the evidence with you.','Download the filtered examples with your decisions. The desktop app can also package timestamped sensor clips locally.']
]
const labels=['Cut-in','Crossing','Cyclist','Roadworks','Possible lane closure','Close pass','Following','Other']
const href=(content,type='plain')=>'data:text/'+type+';charset=utf-8,'+encodeURIComponent(content)
function Studio({inspect}){
 const [who,setWho]=useState('All'),[metres,setMetres]=useState(15),[good,check]=useState(false)
 const [step,jump]=useState(0),[reviews,save]=useState({})
 const matches=examples.filter(r=>(who==='All'||who===r.object)&&r.d<=metres&&(!good||r.skew<=15))
 const csv=['synthetic_id,original_scenario,subject,nearest_m,seconds,spread_ms,decision,reviewed_scenario',...matches.map(r=>[
  r.id,r.label,r.object,r.d.toFixed(2),(r.t*6).toFixed(2),r.skew,reviews[r.id]?.state||'Pending',reviews[r.id]?.label||r.label
 ].join(','))].join('\r\n')
 function change(r,state,label=r.label){save(v=>({...v,[r.id]:{state,label}}))}
 const reset=()=>{check(false);setWho('All');setMetres(15)}
 return <div className="light"><section id="studio" className="wrap">
  <div className="eyebrow"><b/> Guided tour &nbsp; / &nbsp; Scenario Studio</div>
  <h2>From a drive to a decision.</h2>
  <div className="rail">{steps.map(([name],i)=><button key={name} aria-pressed={step===i} onClick={()=>jump(i)}><span>0{i+1}</span>{name}</button>)}</div>
  <div className="lab">
   <div className="builder">
    <div aria-live="polite"><h3>{steps[step][1]}</h3><p>{steps[step][2]}</p></div>
    {step===1&&<>
     <label>Subject<select value={who} onChange={e=>setWho(e.target.value)}>{['All','Vehicle','Pedestrian','Cyclist','Work zone'].map(k=><option key={k}>{k}</option>)}</select></label>
     <label>Within {metres} m<input type="range" min="3" max="15" value={metres} onChange={e=>setMetres(+e.target.value)}/></label>
     <label className="tick"><input type="checkbox" checked={good} onChange={e=>check(e.target.checked)}/>Sensor spread ≤ 15 ms</label>
     <button onClick={reset}>Reset filters</button></>}
    {step<3?<button className="next" onClick={()=>jump(step+1)}>{['Filter samples','Review matches','Export decisions'][step]} <ArrowRight/></button>:
     <a href="#pilot">Plan a pilot <ArrowRight/></a>}
   </div>
   <div className="examples">
    <div className="match"><strong aria-live="polite">{matches.length} synthetic {matches.length===1?'track':'tracks'}</strong>
    {step===3&&matches.length>0?<a href={href(csv,'csv')} download="junction-synthetic.csv">Export CSV ↓</a>:<span>Range / spread</span>}</div>
    {matches.map(r=>{
     const Icon=icons[r.i],state=reviews[r.id]?.state||'Pending'
     return <div key={r.key}><button className="example" onClick={()=>inspect(r.i,r.t)}>
      <Icon/><strong>{r.label}</strong><span>{r.d.toFixed(1)} m</span><span>{r.skew} ms</span><b>Replay <ArrowRight/></b></button>
      {step===2&&<div className="judge"><label>Decision<select aria-label={r.label+' decision'} value={state} onChange={e=>change(r,e.target.value,e.target.value==='Corrected'?'Other':r.label)}>
       {['Pending','Accepted','Rejected','Corrected'].map(s=><option key={s}>{s}</option>)}</select></label>
       {state==='Corrected'&&<label>New label<select aria-label={r.label+' correction'} value={reviews[r.id].label} onChange={e=>change(r,state,e.target.value)}>
        {labels.filter(v=>v!==r.label).map(s=><option key={s}>{s}</option>)}</select></label>}</div>}
      {step===3&&<div className="judge">{state}{state==='Corrected'?' · '+reviews[r.id].label:''}</div>}
     </div>})}
    {!matches.length&&<button className="recover" onClick={reset}>No matches. Clear filters</button>}
   </div>
  </div>
  <p className="footnote">These examples use synthetic positions sampled every 0.1 seconds and illustrative timing. Decisions stay in this tab until you reload. No file upload is required.</p>
 </section></div>
}
const sampleMetrics={manual:75,assisted:50,matched:16,falsePositives:4,missed:3}
function Calculator(){
 const [values,set]=useState(sampleMetrics)
 const {manual,assisted,matched,falsePositives,missed}=values
 const valid=Object.values(values).every(x=>Number.isFinite(x)&&x>=0&&x<=1000000)&&manual>0&&
   [matched,falsePositives,missed].every(Number.isInteger)
 const pct=(n,d)=>valid&&d?(n/d*100).toFixed(1)+'%':'—'
 const points=[['Time saved',pct(manual-assisted,manual)],['Precision',pct(matched,matched+falsePositives)],['Recall',pct(matched,matched+missed)]]
 const fields={manual:'Manual minutes',assisted:'Assisted minutes',matched:'Matched events',falsePositives:'False positives',missed:'Missed events'}
 return <div className="light"><section id="score" className="wrap forecast">
  <div><div className="eyebrow"><b/> Pilot metrics &nbsp; / &nbsp; Illustrative inputs</div>
   <h2>Was review faster?<br/>What did it miss?</h2>
   <p>Enter totals for the same recording and task. Count each reference event once. The desktop dashboard can match candidates against independent time windows.</p>
   <p className="footnote">These editable examples stay in this tab. They illustrate the calculation and make no claim about customer results.</p>
  </div>
  <div className="calculator">
   <div className="match"><strong>Review comparison</strong><button onClick={()=>set(sampleMetrics)}>Reset example</button></div>
   <div className="fields">{Object.entries(fields).map(([k,label],i)=><label key={k}>{label}
    <input type="number" min="0" max="1000000" step={i<2?'any':'1'} value={values[k]} onChange={e=>set({...values,[k]:e.target.value===''?'':Number(e.target.value)})}/>
   </label>)}</div>
   <div className="readout" aria-live="polite">{points.map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
   <p>{!valid?'Use positive baseline minutes and whole event counts.':(manual>=assisted?(manual-assisted).toFixed(1)+' minutes saved':(assisted-manual).toFixed(1)+' additional minutes')+' · '+(matched+missed)+' reference events'}</p>
  </div>
 </section></div>
}
const questions=['Identify one costly review task and a baseline time.','Confirm recording rights, retention and access.','Map sensor topics, clocks and coordinate frames.','Agree on reviewer labels and a held-out sample.','Set targets for review time, missed events and false alarms.']
function Pilot(){
 const [checked,set]=useState({})
 const count=Object.values(checked).filter(Boolean).length
 const brief=['Junction LiDAR 0.21.0 | Offline ADAS pilot','Team and owner _______________________','Target scenario _______________________','Recording format and duration _______________________','Review workstation _______________________','',
 ...questions.map((q,i)=>(checked[i]?'[x] ':'[ ] ')+q),'','Search mode ______   Worker count ______','Unfamiliar queries ______   Shared results at eight ______','First results (ms) ______   Complete results (ms) ______','Review budget ______   Per drive cap ______','Verified distinct encounters per reviewer-hour ______','Precision at budget ______   Extra proposals per hour ______','Baseline minutes per verified clip ______','Target minutes per verified clip ______','Held-out reference positives ______','True positives ______   False positives ______   Missed positives ______','Clear-road duration ______   Non-blocking works ______','Independent reviewer ______   Assisted reviewer ______','Lane width ______ m   Sensor offset ______ m','Timestamp tolerance ______ ms','Delivery and deletion date ______','','Scope • Recorded data for offline review only. Confirm calibration before enabling sensor fusion. Keep customer data on the agreed workstation.'].join('\r\n')
 return <section className="wrap pilot" id="pilot"><div>
  <div className="eyebrow"><b/> Commercial pilot &nbsp; / &nbsp; Windows</div>
  <h2>Start with one<br/><em>review task.</em></h2>
  <p>Choose work zones where pedestrians or cyclists appear. Reserve entire routes for evaluation before tuning. Include ordinary traffic, roadside equipment and work zones that leave the lane open.</p>
  <p>Have one reviewer label the full route without predictions. Compare the same clip budget in drive order and rare-first order with separate reviewers. Compare missed events, extra reviews per hour and time per verified clip.</p>
 </div><div className="readiness">
  <div className="match"><strong>Pilot checklist</strong><output aria-live="polite">{count} / 5 ready</output></div>
  {questions.map((q,i)=><label key={q}><input type="checkbox" checked={!!checked[i]} onChange={e=>set({...checked,[i]:e.target.checked})}/>{q}</label>)}
  <a className="primary" href={href(brief)} download="junction-pilot-brief.txt">Download pilot brief ↓</a>
 </div></section>
}
const {partial,clips}=trial
const number=n=>n.toLocaleString('en-US')
const ms=n=>n.toFixed(2)+' ms'
function WorkzoneScores(){
 const ratio=pair=>pair[1]?pair.join(' / '):'—'
 return <><p>We tested a binary <a href="https://huggingface.co/AutowareFoundation/domain_seg">DomainSeg</a> mask with equipment rules and a separate sign search on <a href="https://huggingface.co/datasets/StarLineResearch/Roadwork_Cones_Dataset">StarLine Research</a> imagery. The study used 30 development images and 30 different images reserved for evaluation, ten per camera in each set. Nearby views may share equipment.</p>
 <table><thead><tr><th>Profile</th><th>Cones</th><th>Panels</th><th>Sign group</th></tr></thead>
 <tbody>{trial.equipment.map(r=><tr key={r.split+String(r.tiles)}><td>{r.split==='development'?'Dev':'Held out'} · {r.tiles?'tiles':'full'}</td>{Object.entries(r.counts).map(([k,pair])=><td key={k}>{ratio(pair)}</td>)}</tr>)}</tbody></table>
 <p>Each cell shows matched boxes over references of that type at an overlap of at least 0.25. A sign or board uses the dataset’s broad roadworks category. Each box can match once. Exact duplicate annotations are removed.</p>
 <table><thead><tr><th>Profile</th><th>Proposed</th><th>Typed hits<br/>0.25 / 0.50</th><th>Extra<br/>at 0.25</th></tr></thead>
 <tbody>{trial.equipment.map(r=><tr key={r.split+String(r.tiles)}><td>{r.split==='development'?'Dev':'Held out'} · {r.tiles?'tiles':'full'}</td><td>{r.proposed}</td><td>{r.matched} / {r.strict}</td><td>{r.unmatched}</td></tr>)}</tbody></table>
 <p>On the 30 held-out images, tiles increased typed matches from 17 to 39 of 159 references. Extra proposals rose from 92 to 244. Both modes found just two of eleven labeled sign regions, both via the warning-board rule.</p>
 <p>“Extra” includes unclassified regions, barriers without corresponding labels and class errors. These selected images cannot establish a clear-road false-alarm rate. Barrier types and lane closures still need independently labeled sequences.</p></>
}
const topics=[
 ['Search across workers · v0.21.0',<><p>In Studio, open Find rare events and choose a search engine under Search by example. Click Match scene next to a clip. Full scan checks all events. Local parallel divides drives across this computer. Distributed workers requires an administrator to configure a private query share and matching drive partitions.</p>
 <p>Hold the recording set and review decisions fixed. Check that each mode returns the same events as Full scan. A missing worker stops the search. Test unfamiliar scenes separately and record the time until all results arrive.</p>
 <p>For blocked lanes, review complete recordings and include work zones where traffic flows normally. <a href="https://www.cvlibs.net/datasets/kitti/eval_tracking.php">KITTI tracking</a> and <a href="https://www.cs.cmu.edu/~roadwork/">ROADWork</a> supplied research labels. Human savings remain unmeasured.</p></>],
 ['Build a regression collection · v0.20.0',<><p>In Studio, open Find rare events. Set the encounter, review budget and per-drive cap. Under Saved searches and regression collections, give the filters a name and choose Save search. Reopen it to run against the latest library.</p><p>Review the required markers, including the linked road user where applicable. Use a separate name and choose Freeze accepted. Open the collection to inspect its coverage or download the original manifest. If a report has changed, verify the source before replay.</p></>],
 ['Check coverage · v0.19.0',<><p>In Studio, open Find rare events and expand Review repeated and isolated alerts. Choose Tracked equipment with road user to see camera observations shared by a pedestrian or cyclist and a persistent equipment track. Check the clip before calling it a lane closure.</p><p>Under Pilot dashboard, choose Compare regression trends. Open numbered paired reports that share the same labels and tolerance. Check the missed windows on each drive, including those missed by both models.</p></>],
 ['Search by example · v0.18.0',<><p>In the desktop demo, open Find rare events. Choose Match scene next to a clip. Studio builds a local index in the background and reuses unchanged drives on the next refresh. Add a phrase such as “a person riding a bicycle” to replace the text part of the example. Compare the same search using a single sensor or all three signals.</p>
 <p>The combined score uses 35% camera, 30% LiDAR and 35% text. Text is compared with machine descriptions. Camera and LiDAR compare the example with each candidate. A high score can reflect road shape or lighting. Inspect the synchronized clip before accepting any proposal.</p>
 <p>Under Review repeated and isolated alerts, choose a drive and a road user. Check both queues for rare cases. For continuous validation, run the local comparison on fixed reference windows. Missing human timing blocks any required time-saving threshold.</p><a href="#benchmarks">Compare alert queues</a></>],
 ['Compare model versions · v0.17.0',<><p>In Studio, try “Find five construction zones with people on foot within 500 ms, two per drive”. You can require both a pedestrian and a cyclist, or specify an inclusive gap range. Studio shows each filter before review. Unsupported descriptions need a more specific search.</p>
 <p>For a pilot, record the same routes with both versions. Ask a separate reviewer to label complete drives in the reference player, including negative drives. Capture each mining report with <code>pilot/trial17.py</code>. Compare both snapshots with the same reference file. Open the resulting JSON in the Pilot dashboard under Compare model versions.</p>
 <p>The report lists gains, losses, missed windows, unmatched alerts and review time when provided. The public comparison uses aggregate research results. Keep all recordings and pilot reports local.</p><a href="#benchmarks">Compare beacon detections</a></>],
 ['Scenario intelligence · v0.16.0',<><p>In the prepared desktop demo, open Start-Discovery-Demo.cmd. Select Visually similar on a work-zone candidate to see pending clips from other recordings. Inspect the camera and LiDAR together. A high visual score can reflect the background or lighting.</p>
 <p>Open Suggest next reviews to sample different scenes. After positive and negative examples of an event type are available, the assistant prioritizes cases near the learned decision boundary. Corrected labels count against the original proposal. Save coverage exports local totals by drive. Keep an independent reference pass to measure missed events.</p>
 <p>Optional GPU profiles include an expanded beacon checkpoint and a higher-resolution road-user input. The original settings remain available. <a href="#benchmarks">Compare the measurements</a>.</p></>],
 ['Search and batch mining · v0.15.0',<><p>Try the <a href="#queue">synthetic search</a> with a road user, a clip budget of 2–5 and a gap of 0–2 seconds. In the Windows app, open Find rare events. You can also specify equipment, distance and consecutive scans. Unrecognized words produce a search error.</p>
 <pre>{`Find 5 rare work zones with pedestrians within 1 second at least 3 scans, 2 per drive`}</pre>
 <p>Inspect the zone and the linked road user. Accept both markers to include a compound result in the regression manifest. Export uses the original search budget and records the recording, times and review revisions. Store the source recordings separately.</p>
 <p>DirectML batch mining is optional. With the local models prepared, run this from the checkout root using your import IDs and adapter number.</p>
 <pre>{`data/dml/Scripts/python.exe pilot/batch15.py routeA routeB --adapter 1 --batch 4`}</pre>
 <p>The new profile uses traffic beacons for work-zone suggestions. It can miss cones, workers and unsigned closures. Review unflagged samples and measure missed scenarios on independently labeled drives.</p></>],
 ['Find rare events · v0.14.0',<><p>In Scenario Studio, open Find rare events. Choose a road user, review budget and per-drive cap. The queue merges overlapping work-zone and closure intervals and checks for road users within two seconds on the same drive. A sensor gap stops the join.</p>
 <pre>{String.raw`.venv/Scripts/python.exe pilot/mine.py route --traffic --roadworks
.venv/Scripts/python.exe pilot/fleet.py --task vru --limit 20 --cap 2 --out queue.json`}</pre>
 <p>Frequency counts distinct eligible point streams with the same equipment, road-user types, closure status and track persistence. Inspect the peak or jump to the user. Save decisions and rebuild to replace completed clips. Use unflagged samples to look for omissions. Full recordings need separate blind review to estimate misses.</p>
 <p><a href="#queue">Try the synthetic queue</a> · <a href="#studio">Review a scene</a> · <a href="#corridor">Test a lane closure</a></p></>],
 ['Train with reviewed labels',<><p>The optional research detector covers cones, vertical panels and a combined sign or board category. It lacks a barrier class. The model used 196 training and 28 tuning images. No weights or training images are bundled.</p>
 <p>On authorized data, export local proposals with <code>pilot/labels14.py</code>. Correct or remove every box and add missing objects. Verify empty images too. Keep training, tuning and evaluation routes separate. Use the holdout only after freezing the model.</p></>],
 ['Equipment detection results · v0.13.0',<WorkzoneScores/>],
 ['Reviewing a possible lane closure',<><p>Import a route with camera data and verify the calibration and timing. Confirm that the LiDAR X axis points forward and Y points left. For a straight 3.5 m lane centered on the sensor, run the commands below from a prepared engine checkout. Set the actual width and lateral offset for your rig.</p>
 <pre>{String.raw`.venv/Scripts/python.exe pilot/mine.py route --roadworks --lane-width 3.5 --lane-offset 0
Start-Studio.cmd`}</pre>
 <p>Select Possible lane closure in Studio. One barrier or three markers must span the center within a six-metre depth band. The miner checks for at least six nearby returns per object and 55% coverage of lane width in three consecutive sampled images. Review the supporting frames for bends, occlusion and equipment in adjacent lanes.</p>
 <p>Junction proposes equipment using a binary mask and color and shape rules. Warning signs and striped boards can draw attention to a scene. They cannot establish a closure by themselves. The software does not read signs, infer direction or determine whether a lane is safe.</p></>],
 ['Independent reference pass',<><p>On a separate review pass, launch <code>Start-Studio.cmd --reference</code> before looking at suggestions. Choose the recording and task, start the timer and inspect every scan. Mark each start and end, including events that the detector may have missed. Playback and timing pause when the tab loses focus.</p><p>Save the timed pass, then load its JSON file in the regular dashboard on the same recording and category. The file includes a source fingerprint, manual seconds and labels. The operator must confirm that the review is complete and independent. A CSV can also carry intervals alone. Choose Compare multiple routes to pool saved studies of the same task. Include negative drives and check for overlap.</p></>],
 ['GPU review for imported clips',<><p>For a camera-paired import in a prepared Windows checkout, choose the live traffic or equipment action. The viewer opens up to 120 scans around the selected frame and runs fresh DirectML inference on camera previews. Space pauses, arrows step, A and D rotate, and the mouse wheel zooms.</p><p>Only the current LiDAR scan is shown. Camera range requires calibration and at most 15 ms skew. Playback waits for the matching response, so heavy models may slow it down. The 30-minute benchmark measures a separate three-drive replay path.</p>
 <p>In two short checks on the same KITTI clip repackaged as MCAP, traffic submitted {clips.traffic.submitted_with_result} of {clips.traffic.scans} scans with their matching response. Equipment submitted {clips.roadworks.submitted_with_result} of {clips.roadworks.scans}. The respective p95 request-to-ready times were {ms(clips.traffic.request_to_ready_ms[1])} and {ms(clips.roadworks.request_to_ready_ms[1])}. These checks measure pairing and worker latency. Display timing and customer recordings remain unverified on this path.</p></>],
 ['Live road users · v0.13.0',<><p>We compared two DirectML profiles on 881 frames from KITTI 0009 and 0051. Both used 768 × 224 inputs and same-class ground-plane matching. These drives helped tune the thresholds.</p>
 <table><thead><tr><th>Class</th><th>Reference<br/>observations</th><th>Matches<br/>v0.12 → v0.13</th><th>Unmatched<br/>predictions</th></tr></thead><tbody>{[['Vehicle','3,143','2,816 → 2,816','1,575 → 1,575'],['Pedestrian','135','99 → 97','248 → 177'],['Cyclist','37','14 → 29','2 → 6']].map(row=><tr key={row[0]}>{row.map(v=><td key={v}>{v}</td>)}</tr>)}</tbody></table>
 <p>Fewer pedestrian proposals went unmatched, at the cost of two fewer matches. Cyclist coverage rose from 37.8% to 78.4% on just two cyclists. Six cyclist predictions lacked a match. Fast runners may trigger the motion rule. These are frame observations and do not establish event recall on a new fleet.</p></>],
 ['Measuring pilot outcomes',<><p>Select a drive and event category in Pilot dashboard. Enter baseline and assisted review seconds for the same task. Paste a two-column CSV with start_s and end_s in seconds from the start of the drive. Include the full set of independently labeled events. Empty reference lists require explicit confirmation.</p><p>One candidate peak can match one reference interval within the chosen tolerance. Unmatched peaks count as false positives, and unused references count as misses. Precision uses all candidate peaks as its denominator. Recall uses all reference windows. The percentage of time saved can be negative.</p></>],
 ['Automatic sensor alignment',<><p>Studio uses the camera intrinsics and the static transform chain recorded in CameraInfo and /tf_static. It checks for a stable clock offset against recording time and retains the original sensor timestamps. Inspect the before and after spread and verify mint LiDAR returns against camera edges.</p><p>For a rig without a transform, a dedicated recording of a bright reflective target can supply an estimate. The solver checks separate target views. A good fit on the target does not validate a moving fleet. Without calibration, the reviewer can inspect image candidates with range disabled.</p></>],
 ['Roadworks and road users',<><p>On an imported camera drive, run the offline miner. <a href="https://huggingface.co/AutowareFoundation/domain_seg">Autoware DomainSeg</a> finds regions that resemble work-zone equipment. Two distinct images are required for a roadworks candidate. Red outlines mark these regions. Amber outlines show road users. Confirm lane impact and whether a work zone is active by hand.</p><pre>{String.raw`.venv/Scripts/python.exe pilot/mine.py --prepare
.venv/Scripts/python.exe pilot/mine.py route --roadworks --traffic --export-clips 5
Start-Studio.cmd`}</pre><p>Review sensor timing, event counts and processed image coverage in the pilot dashboard. The miner scores intervals offline. A separate GPU viewer lets you inspect fresh equipment proposals on camera previews. For small equipment, import with --full-resolution and use --tiles with the optional DirectML miner. This increases storage and review load.</p></>],
 ['Getting started',<><p>Try the synthetic replay above. Select a road user, press play or drag the timeline. The mint box marks the host vehicle. Amber shows the selected track and the estimated distance between centers.</p><p>The full application is a private Windows pilot build. The browser demo draws an original illustrative scene locally. It contains no recorded drive data.</p></>],
 ['Bring a recording',<><p>Use an authorized Windows checkout with Python 3.13. Set up the pilot environment, then import a short ROS2 CDR MCAP, a ROS1 .bag file or a ROS2 bag folder. Replace the topic names with those in your recording.</p><pre>{String.raw`python -m venv .venv
python -m pip --python .venv install -r pilot/requirements.txt
.venv/Scripts/python.exe pilot/recordings.py route.mcap --name route --cloud /points --camera /front/image/compressed --imu /imu --limit 120
Start-Studio.cmd`}</pre><p>Choose the imported drive to inspect sensor-space points and matched samples. Image and IMU topics are optional. Check the intake report before trusting any projection. A paired camera enables short GPU inspection clips on a configured workstation.</p></>],
 ['Search and human review',<><p>Prepare the pinned <a href="https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2">MiniLM model</a> once with <code>python pilot/semantic.py --prepare</code>. Type “car cutting into my lane” and select Rank matches. The local search compares descriptions and notes. Find similar also weighs range, speed, TTC and timing where available.</p><p>Open Review to accept a candidate, reject a false alarm or correct a label. Save a note explaining your decision. The app retains the original prediction and records revisions. Rejected clips are hidden by default. These edits do not retrain the model.</p></>],
 ['Studio walkthrough',<><p>In the Windows application, choose Cut-in, set the range to 20 m and select a result. Play the camera clip or scrub to the event peak. Open 3D replay to inspect the highlighted object alongside motion-compensated LiDAR. Use the timestamp spread filter to exclude loosely aligned sensor sets.</p><p>Select up to eight clips. Choose how much time to include on each side of the peak, then export locally. These KITTI bundles include camera frames, point packets, telemetry, track observations, calibration and original frame IDs.</p></>],
 ['Native setup',<><p>The full viewer needs an authorized engine checkout, Windows, Python 3.13 and MinGW-w64. After preparing the three drives using the private guide, set up a separate DirectML environment and build the index.</p><pre>{String.raw`python -m venv data/dml
data/dml/Scripts/python.exe -m pip install -r studio/requirements.txt
data/dml/Scripts/python.exe studio/accelerate.py --size 960 288 --original
data/dml/Scripts/python.exe studio/build.py
pilot\build.cmd
Start-Studio.cmd --adapter 0`}</pre><p>Select the DirectML adapter for your workstation. Choose Live GPU to generate new overlays or Open 3D replay to review the stored tracks. Keep the local server console open during review. Stop it with Ctrl+C. Close Studio before rebuilding the index.</p></>],
 ['Data quality and batch export',<><p>Each drive score is the percentage of expected sensor sets that have LiDAR returns and a timestamp spread of at most 15 ms across camera, LiDAR and inertial data. Missing sets reduce the score. Use it for review only.</p><pre>{`python studio/library.py --event cut_in --distance 20 --context 1 --limit 2`}</pre><p>Run this command inside the prepared Python environment. It exports up to two matching clips, each with a second of context on each side. Files stay in the local Studio export directory.</p></>],
 ['Interpreting a match',<><p>Tracks combine a camera detector, LiDAR returns and an estimated object size. Distance is measured to the estimated center. Following clearance uses an approximate bumper gap. TTC assumes constant closing speed in the current path.</p><p>Occlusion, turns, sparse returns and class errors can split or misidentify tracks. Review each candidate manually. These estimates are unsuitable for driving decisions, collision warnings or safety certification.</p></>],
 ['Work-zone detection results · v0.12.0',<><p>We tested <a href="https://huggingface.co/AutowareFoundation/domain_seg">Autoware DomainSeg</a> on 30 annotated images from three cameras in the <a href="https://huggingface.co/datasets/StarLineResearch/Roadwork_Cones_Dataset">StarLine Research Roadwork Cones Dataset</a>. Removing 51 duplicate boxes left 125 references. We paired each proposed region with at most one reference using the overlap of their bounding boxes.</p>
 <table><thead><tr><th>Offline mode</th><th>Regions</th><th>Matches<br/>IoU ≥ 0.25</th><th>Matches<br/>IoU ≥ 0.50</th></tr></thead><tbody><tr><td>Full frame</td><td>78</td><td>33</td><td>21</td></tr><tr><td>Nine tiles</td><td>220</td><td>61</td><td>37</td></tr></tbody></table>
 <p>At 0.25 overlap, tiling matched 10 of 47 cones and 51 of 68 upright panels. Both modes missed all 10 roadworks sign boxes. Processing the sample on the RX 560X took 9.1 seconds in full-frame mode and 76.3 seconds with tiles after warmup. Tiling increased the number of unmatched regions from 45 to 159.</p>
 <p>The model proposes a single equipment class. These positive images helped us choose settings. They cannot establish a false-alarm rate on clear roads or the recall of continuous work-zone events. Review all candidates manually.</p></>],
 ['Live road users · v0.12.0',<><p>We compared the updated DirectML worker on 881 frames from two labeled KITTI drives, using the same matching rules as v0.11.0. The new input is 768 × 224, resampled from the same camera previews. The worker associates people with bicycles and carries recent bicycle evidence across frames.</p>
 <table><thead><tr><th>Class</th><th>Matched /<br/>reference</th><th>Coverage<br/>prior → now</th><th>Predictions<br/>matched</th></tr></thead><tbody>{[['Vehicle','2,816 / 3,143','88.6 → 89.6%','64.1%'],['Pedestrian','99 / 135','70.4 → 73.3%','28.5%'],['Cyclist','14 / 37','29.7 → 37.8%','87.5%']].map(([k,a,b,c])=><tr key={k}><td>{k}</td><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table>
 <p>Of 347 pedestrian predictions, 248 lacked a match. The worker missed 23 cyclist references. The vehicle match fraction fell from 65.1% to 64.1%. These development measurements compare observations. A commercial pilot needs independent event labels on different recordings.</p></>],
 ['Live worker evaluation · v0.11.0',<><p>We ran the same 640 × 192 DirectML worker separately, in sequence, on 881 labeled-drive frames from KITTI 0009 and 0051. We paired observations by class and nearest assigned ground-plane center at 2–40 m. Matching tolerances were 2 m for vehicles and 1.25 m for pedestrians and cyclists.</p><table><thead><tr><th>Class</th><th>Matched /<br/>reference</th><th>Coverage</th><th>Predictions<br/>matched</th></tr></thead><tbody>{[['Vehicle','2,784 / 3,143','88.6%','65.1%'],['Pedestrian','95 / 135','70.4%','27.9%'],['Cyclist','11 / 37','29.7%','73.3%']].map(([k,a,b,c])=><tr key={k}><td>{k}</td><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table><p>The worker missed 26 of 37 cyclist references. Only 95 of 341 pedestrian predictions matched. Start with human review of vehicle candidates and check a separate sample for missed events. These observation counts cannot establish event accuracy or driving safety.</p></>],
 ['Offline tracking results · v0.10.0',<><p>The three-drive index contains 501 tracks and 43 additional review markers. We compared observations on two labeled KITTI drives, 0009 and 0051, from 2 to 40 metres. Matches require the same class and a ground-plane center distance below 2 m for vehicles or 1.25 m for pedestrians and cyclists.</p><table><thead><tr><th>Class</th><th>Prior<br/>coverage</th><th>New<br/>coverage</th><th>Predictions<br/>matched</th></tr></thead><tbody>{[['Vehicle','88.3%','90.2%','66.4%'],['Pedestrian','69.6%','83.0%','33.5%'],['Cyclist','24.3%','43.2%','94.1%']].map(([k,a,b,c])=><tr key={k}><td>{k}</td><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table><p>Coverage counts the share of reference observations recovered. The last column uses predictions as its denominator. Only 16 of 37 cyclist references matched, and most pedestrian predictions lacked a match. The vehicle match fraction fell from 70.2% to 66.4%. The rules produced no recorded crossing on these drives. Scenario labels require human review.</p></>],
 ['Developer notes on inference',<><p>Two DirectML profiles use rectangular YOLOX-S inputs. The 640 × 192 profile ran at 56.44 camera frames per second across 1,521 packed frames without the viewer. The 960 × 288 profile reads original PNGs and ran at 11.04 frames per second overall, with two drives below 10. These measurements exclude model startup and LiDAR fusion.</p><p>Studio uses the higher-resolution pass for the reported tracking results. In v0.11.0 the 640 × 192 detector runs during playback, with LiDAR depth and online association. The offline accuracy results do not measure this live path.</p></>],
 ['Data and licensing',<><p>Native research benchmarks use <a href="https://www.cvlibs.net/datasets/kitti/raw_data.php">KITTI raw data</a> under its noncommercial terms. The detector uses <a href="https://github.com/Megvii-BaseDetection/YOLOX">YOLOX</a>. A commercial deployment needs appropriately licensed data and a review of model rights.</p><p><a href={git}>The public repository</a> contains this React site and synthetic demo. The native application, weights and sensor recordings are separate.</p></>]]
function RunChart(){
 const [selected,set]=useState(()=>trial.minutes.findIndex(m=>m.focus<m.sent)>=0?trial.minutes.findIndex(m=>m.focus<m.sent):0)
 const row=trial.minutes[selected]
 return <div className="run">
  <div className="match"><strong>30-minute replay</strong><span>One bar per minute</span></div>
  <div className="bars" aria-label="Inspect playback by minute">{trial.minutes.map((m,i)=>
   <button key={i} aria-pressed={i===selected} aria-label={'Minute '+(i+1)} title={'Minute '+(i+1)} onClick={()=>set(i)} onFocus={()=>set(i)}
     className={m.focus===m.sent?'':'lost'}><i style={{height:Math.min(100,100*m.sent/3600)+'%'}}><span style={{height:100*m.focus/Math.max(1,m.sent)+'%'}}/></i></button>
  )}</div>
  <div className="scale"><span>01</span><span>10</span><span>20</span><span>30</span></div>
  <div className="runLine" aria-live="polite">
   <b>Minute {selected+1}</b><span>{(row.sent/60).toFixed(2)} FPS submitted</span><span>{row.focus.toLocaleString('en-US')} of {row.sent.toLocaleString('en-US')} in front</span><span>{row.ready.toLocaleString('en-US')} with live results</span>
  </div>
  <p>Bar height shows application submissions relative to 60 FPS. Green shows submissions in front. Orange shows submissions while the viewer was inactive. Windows display feedback is evaluated separately.</p>
 </div>
}
function App(){
 return <><Header/><Replay/>
  <section className="wrap" id="benchmarks">
   <Coverage/>
   <details className="archive21"><summary>Earlier studies · v0.13.0 to v0.20.0 <ChevronDown aria-hidden="true"/></summary>
   <Enterprise/><Reliability/><Alerts/><Regression/><Intelligence/><Findings/><Evidence/><div className="eyebrow"><b/> Previous replay test &nbsp; / &nbsp; v0.13.0</div>
   <h2>30 minutes of 1080p replay.</h2>
   <div className="grid stats">{[[trial.submission_fps.toFixed(2)+' FPS','submitted by the application'],[ms(trial.request_to_ready_ms[1]),'p95 time to a live result'],[ms(partial.request_to_display_ms[1]),'p95 to display on the foreground subset']].map(([n,label])=><div key={n}><strong>{n}</strong>{label}</div>)}</div>
   <p className="note"><strong>Uninterrupted 60 FPS was not verified.</strong> The viewer was inactive for {(trial.inactive_seconds/60).toFixed(1)} minutes. The Windows display check returned {trial.display}. The application submitted {number(trial.submissions)} frames on the Vega 8, including {number(trial.ready)} with a matching live result from the RX 560X. {trial.minutes_fully_active} of 30 minutes had uninterrupted foreground focus.</p>
   <RunChart/>
   <p className="note detail">Windows provided no matching presentation ID for {number(partial.no_feedback)} submissions. Gaps in background feedback crossed a discontinuity in the source recording. The application also skipped {partial.skipped_submitted_scans} scans. The longest measured sequence of consecutive foreground frames with matching results lasted about 58 seconds.</p>
   <p className="note detail">Of {number(trial.packets)} sensor packets, {number(partial.foreground_packets)} had usable foreground timing from request to first display. Of those, {number(partial.under_100ms)} took under 100 ms and {number(partial.foreground_packets-partial.under_100ms)} took at least 100 ms. The maximum measured delay was {ms(partial.request_to_display_ms[2])}. The remaining {number(trial.packets-partial.foreground_packets)} lack a verified latency.</p>
   <p className="note detail">The test repeated two minutes of KITTI data from three drives 15 times at about 9.6 sensor updates per second. It measured live road-user inference. The imported-clip and work-zone tests ran separately.</p>
   </details>
  </section>
  <div className="light"><section className="wrap docs" id="docs"><div><div className="eyebrow"><b/> Field guide</div><h2>Documentation</h2></div><div>
   {topics.map(([title,content],i)=><details key={title} open={i===0}><summary>{title}<ChevronDown/></summary>{content}</details>)}
  </div></section></div>
  <Calculator/><Pilot/>
  <footer className="wrap"><Brand/><a href={git}>Site source <ArrowUpRight/></a><a href="#overview">Back to top ↑</a></footer>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
