import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,ArrowUpRight,BookOpen,Play,Pause,CarFront,PersonStanding,Bike,ScanLine,ChevronDown,Menu,X} from 'lucide-react'
import {scenes,renderCloud,point,actor} from './cloud.js'
import './style.css'

const git='https://github.com/isaac-rnd/junction-lidar-site'
const icons=[CarFront,PersonStanding,Bike]
function Brand(){
 return <a className="brand" href="#overview"><img src="./mark.svg" width="32" height="32" alt=""/>Junction <span>LiDAR</span></a>
}
function Header(){
 const [menu,toggle]=useState(false)
 return <header id="overview"><div className="wrap head">
  <Brand/>
  <nav className={menu?'open':''} onClick={()=>toggle(false)}>
   <a href="#demo">Replay</a><a href="#studio">Product tour</a><a href="#benchmarks">Benchmarks</a><a href="#docs">Documentation</a>
  </nav>
  <a className="github" href="#pilot">Plan a pilot <ArrowRight/></a>
  <button className="menu" aria-expanded={menu} aria-label="Toggle navigation" onClick={()=>toggle(!menu)}>{menu?<X/>:<Menu/>}</button>
 </div></header>
}
function Replay(){
 const canvas=useRef(null),draw=useRef(null)
 const [i,choose]=useState(0), [t,seek]=useState(.52),[playing,play]=useState(false)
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
    <div className="eyebrow"><b/> ADAS REVIEW PILOT &nbsp; / &nbsp; v0.11.0</div>
    <h1>Find the moment.<br/><em>Verify the scene.</em></h1>
    <p>Search recorded drives, check a cut-in against LiDAR and camera data, and export the evidence with your team’s decision.</p>
    <div className="actions"><button className="primary" onClick={start}>Play scene <ArrowRight/></button><a href="#studio"><BookOpen/> Take the tour</a></div>
   </div>
   <div className="visual" id="demo">
    <canvas ref={canvas} aria-label={scene.explain} role="img"/>
    <div className="target" style={{left:u/10.4+'%',top:v/7.28+'%'}}>{scene.object} {scene.id}<strong>{Math.hypot(x+1,y+6.7).toFixed(1)} m</strong></div>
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
 </main><Studio inspect={(n,t)=>{choose(n);seek(t);play(false);document.querySelector('#demo').scrollIntoView({block:'center',behavior:'smooth'})}}/></>
}
// Sample the same scene geometry used by the replay, including the host center.
const examples=scenes.map((scene,i)=>{
 const sample=Array.from({length:61},(_,n)=>{
   const t=n/60,[x,y]=actor(i,t)
   return {t,d:Math.hypot(x+1,y+6.7)}
 }).reduce((a,b)=>b.d<a.d?b:a)
 return {...scene,i,...sample,skew:[19.3,7.6,12.4][i]}
})
const steps=[
 ['Import','Start with three synthetic tracks.','The desktop importer reads ROS PointCloud2 in MCAP and ROS bags. Check timestamps and coordinate frames before analyzing a recording.'],
 ['Find','Narrow the review queue.','Try the 15 ms sensor filter or select a road user. In the desktop app you can also search descriptions and reviewer notes.'],
 ['Review','Check the closest frame.','Open a replay, inspect the motion, then return here to record a decision. A corrected label keeps the original alongside it.'],
 ['Export','Take the evidence with you.','Download the filtered examples with your decisions. The desktop app can also package timestamped sensor clips locally.']
]
const labels=['Cut-in','Crossing','Cyclist','Close pass','Following','Other']
const href=(content,type='plain')=>'data:text/'+type+';charset=utf-8,'+encodeURIComponent(content)
function Studio({inspect}){
 const [who,setWho]=useState('All'),[metres,setMetres]=useState(15),[good,check]=useState(false)
 const [step,jump]=useState(0),[reviews,save]=useState({})
 const matches=examples.filter(r=>(who==='All'||who===r.object)&&r.d<=metres&&(!good||r.skew<=15))
 const csv=['synthetic_id,original_scenario,road_user,nearest_m,seconds,spread_ms,decision,reviewed_scenario',...matches.map(r=>[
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
     <label>Road user<select value={who} onChange={e=>setWho(e.target.value)}>{['All','Vehicle','Pedestrian','Cyclist'].map(k=><option key={k}>{k}</option>)}</select></label>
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
const questions=['Identify one costly review task and a baseline time.','Confirm recording rights, retention and access.','Map sensor topics, clocks and coordinate frames.','Agree on reviewer labels and a held-out sample.','Set targets for review time, missed events and false alarms.']
function Pilot(){
 const [checked,set]=useState({})
 const count=Object.values(checked).filter(Boolean).length
 const brief=['Junction LiDAR 0.11.0 | Offline ADAS pilot','Team and owner _______________________','Target scenario _______________________','Recording format and duration _______________________','Review workstation _______________________','',
 ...questions.map((q,i)=>(checked[i]?'[x] ':'[ ] ')+q),'','Baseline minutes per verified clip ______','Target minutes per verified clip ______','Held-out reference positives ______','True positives ______   False positives ______   Missed positives ______','Timestamp tolerance ______ ms','Delivery and deletion date ______','','Scope • Recorded data for offline review only. Confirm calibration before enabling sensor fusion. Keep customer data on the agreed workstation.'].join('\r\n')
 return <section className="wrap pilot" id="pilot"><div>
  <div className="eyebrow"><b/> Commercial pilot &nbsp; / &nbsp; Windows</div>
  <h2>Start with one<br/><em>review task.</em></h2>
  <p>Try reviewing vehicle cut-ins that your team already checks by hand. Compare minutes per verified clip and missed events on the same licensed recordings.</p>
  <p>Use MCAP or ROS bags for a local data check. Live GPU replay currently requires the calibrated research pipeline.</p>
 </div><div className="readiness">
  <div className="match"><strong>Pilot checklist</strong><output aria-live="polite">{count} / 5 ready</output></div>
  {questions.map((q,i)=><label key={q}><input type="checkbox" checked={!!checked[i]} onChange={e=>set({...checked,[i]:e.target.checked})}/>{q}</label>)}
  <a className="primary" href={href(brief)} download="junction-pilot-brief.txt">Download pilot brief ↓</a>
 </div></section>
}
const topics=[
 ['Getting started',<><p>Try the synthetic replay above. Select a road user, press play or drag the timeline. The mint box marks the host vehicle. Amber shows the selected track and the estimated distance between centers.</p><p>The full application is a private Windows pilot build. The browser demo draws an original illustrative scene locally. It contains no recorded drive data.</p></>],
 ['Bring a recording',<><p>Use an authorized Windows checkout with Python 3.13. Set up the pilot environment, then import a short ROS2 CDR MCAP, a ROS1 .bag file or a ROS2 bag folder. Replace the topic names with those in your recording.</p><pre>{String.raw`python -m venv .venv
python -m pip --python .venv install -r pilot/requirements.txt
.venv/Scripts/python.exe pilot/recordings.py route.mcap --name route --cloud /points --imu /imu --limit 120
Start-Studio.cmd`}</pre><p>Choose the imported drive to inspect sensor-space points and matched samples. Image and IMU topics are optional. Imported data needs a separate calibration and integration step before live object detection or range estimates.</p></>],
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
 ['Live worker evaluation · v0.11.0',<><p>We ran the same 640 × 192 DirectML worker separately, in sequence, on 881 labeled-drive frames from KITTI 0009 and 0051. We paired observations by class and nearest assigned ground-plane center at 2–40 m. Matching tolerances were 2 m for vehicles and 1.25 m for pedestrians and cyclists.</p><table><thead><tr><th>Class</th><th>Matched /<br/>reference</th><th>Coverage</th><th>Predictions<br/>matched</th></tr></thead><tbody>{[['Vehicle','2,784 / 3,143','88.6%','65.1%'],['Pedestrian','95 / 135','70.4%','27.9%'],['Cyclist','11 / 37','29.7%','73.3%']].map(([k,a,b,c])=><tr key={k}><td>{k}</td><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table><p>The worker missed 26 of 37 cyclist references. Only 95 of 341 pedestrian predictions matched. Start with human review of vehicle candidates and check a separate sample for missed events. These observation counts cannot establish event accuracy or driving safety.</p></>],
 ['Offline tracking results · v0.10.0',<><p>The three-drive index contains 501 tracks and 43 additional review markers. We compared observations on two labeled KITTI drives, 0009 and 0051, from 2 to 40 metres. Matches require the same class and a ground-plane center distance below 2 m for vehicles or 1.25 m for pedestrians and cyclists.</p><table><thead><tr><th>Class</th><th>Prior<br/>coverage</th><th>New<br/>coverage</th><th>Predictions<br/>matched</th></tr></thead><tbody>{[['Vehicle','88.3%','90.2%','66.4%'],['Pedestrian','69.6%','83.0%','33.5%'],['Cyclist','24.3%','43.2%','94.1%']].map(([k,a,b,c])=><tr key={k}><td>{k}</td><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table><p>Coverage counts the share of reference observations recovered. The last column uses predictions as its denominator. Only 16 of 37 cyclist references matched, and most pedestrian predictions lacked a match. The vehicle match fraction fell from 70.2% to 66.4%. The rules produced no recorded crossing on these drives. Scenario labels require human review.</p></>],
 ['Developer notes on inference',<><p>Two DirectML profiles use rectangular YOLOX-S inputs. The 640 × 192 profile ran at 56.44 camera frames per second across 1,521 packed frames without the viewer. The 960 × 288 profile reads original PNGs and ran at 11.04 frames per second overall, with two drives below 10. These measurements exclude model startup and LiDAR fusion.</p><p>Studio uses the higher-resolution pass for the reported tracking results. In v0.11.0 the 640 × 192 detector runs during playback, with LiDAR depth and online association. The offline accuracy results do not measure this live path.</p></>],
 ['Data and licensing',<><p>Native research benchmarks use <a href="https://www.cvlibs.net/datasets/kitti/raw_data.php">KITTI raw data</a> under its noncommercial terms. The detector uses <a href="https://github.com/Megvii-BaseDetection/YOLOX">YOLOX</a>. A commercial deployment needs appropriately licensed data and a review of model rights.</p><p><a href={git}>The public repository</a> contains this React site and synthetic demo. The native application, weights and sensor recordings are separate.</p></>]]
function App(){
 return <><Header/><Replay/>
  <section className="wrap" id="benchmarks">
   <div className="eyebrow"><b/> Native benchmarks &nbsp; / &nbsp; v0.11.0</div>
   <h2>Live perception during 1080p replay.</h2>
   <div className="grid stats">{[['59.98 FPS','displayed over 60 seconds'],['578 / 578','sensor frames with a live result'],['35.6 ms','median time to process a frame']].map(([n,label])=><div key={n}><strong>{n}</strong>{label}</div>)}</div>
   <p className="note">In a foreground run across three KITTI drives, Windows verified all 3,599 refresh intervals. The Vega 8 rendered a median of 946,898 points per frame. The RX 560X ran DirectML camera detection. LiDAR depth and online tracking supplied the displayed overlays. Boxes appeared on 2,468 presentations.</p>
   <p className="note detail">The recording supplied 9.6 sensor frames per second. A 100 ms playback buffer brought median request-to-display time to 149.6 ms. An earlier run lost foreground focus, averaged 58.48 FPS and missed seven results on displayed frames. These measurements apply to recorded replay on one laptop. Field latency remains untested. See the live worker evaluation below for accuracy limits.</p>
  </section>
  <div className="light"><section className="wrap docs" id="docs"><div><div className="eyebrow"><b/> Field guide</div><h2>Documentation</h2></div><div>
   {topics.map(([title,content],i)=><details key={title} open={i===0}><summary>{title}<ChevronDown/></summary>{content}</details>)}
  </div></section></div>
  <Pilot/>
  <footer className="wrap"><Brand/><a href={git}>Site source <ArrowUpRight/></a><a href="#overview">Back to top ↑</a></footer>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
