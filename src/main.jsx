import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,ArrowUpRight,BookOpen,Github,Play,Pause,CarFront,PersonStanding,Bike,Layers3,ScanLine,Route,ChevronDown,Menu,X} from 'lucide-react'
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
   <a href="#demo">Interactive demo</a><a href="#benchmarks">Benchmarks</a><a href="#docs">Documentation</a>
  </nav>
  <a className="github" href={git} aria-label="GitHub site source"><Github/>GitHub<ArrowUpRight size={15}/></a>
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
 return <main className="wrap">
  <div className="hero">
   <div className="intro">
    <div className="eyebrow"><b/> ADAS SCENARIO REVIEW</div>
    <h1>Search the drive.<br/><em>See the scene.</em></h1>
    <p>Find cut-ins, close approaches and pedestrian crossings across synchronized LiDAR, camera and vehicle data.</p>
    <div className="actions"><button className="primary" onClick={start}>Explore demo <ArrowRight/></button><a href="#docs"><BookOpen/> Read docs</a></div>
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
 </main>
}
const steps=[
 [Layers3,'Align the sensors','Pair each LiDAR sweep with a camera frame and vehicle pose. Inspect timestamps and gaps before reviewing a drive.'],
 [Route,'Follow road users','Use image detections and LiDAR depth to estimate the positions of vehicles, pedestrians and cyclists across frames.'],
 [ScanLine,'Review the evidence','Search for a maneuver or distance, then jump straight to the corresponding frame. Check each candidate against the original recording.']]
const topics=[
 ['Getting started',<><p>Try the synthetic replay above. Select a road user, press play or drag the timeline. The mint box marks the host vehicle. Amber shows the selected track and the estimated distance between centers.</p><p>The full application is a private Windows research preview. The browser demo draws an original illustrative scene locally. It contains no recorded drive data.</p></>],
 ['Native setup',<><p>With an authorized engine checkout, install the Windows C++ build tools, Direct3D 11 support and Python. Follow the drive preparation guide to pack synchronized recordings and calibration. In a prepared checkout, run these commands from the project root.</p><pre>{String.raw`perception\build.cmd
.venv\Scripts\python.exe -m pip install -r perception\requirements.txt
.venv\Scripts\python.exe perception\worker.py
Start-Perception.cmd`}</pre><p>Indexing runs separately from the viewer. Open the viewer after the first index is ready. Reopen it to pick up new tracks.</p></>],
 ['Searching a drive',<><p>The native query tool recognizes a small vocabulary of road users, maneuvers, drive IDs, distance and time to collision (TTC). It runs against a local SQLite index.</p><pre>{`python perception/search.py "Find pedestrians crossing within 15 m"
python perception/search.py "Show vehicles cutting in within 20 m"
python perception/search.py "Find cyclists within 10 m"
python perception/search.py "vehicles with TTC under 3 seconds" --open`}</pre><p>Use <code>--open</code> to inspect the first match. An empty result means no tracks met the rules. An event may still have occurred.</p></>],
 ['Interpreting a match',<><p>Tracks combine a camera detector, LiDAR returns and an estimated object size. Distance is measured to the estimated center. Following clearance uses an approximate bumper gap. TTC assumes constant closing speed in the current path.</p><p>Occlusion, turns, sparse returns and class errors can split or misidentify tracks. Review each candidate manually. These estimates are unsuitable for driving decisions, collision warnings or safety certification.</p></>],
 ['Tracking results · v0.9.0',<><p>The three-drive index contains 478 tracks with 7,102 observations. We checked two labeled KITTI drives, 0009 and 0051, in the front camera view from 2 to 40 metres. Each row counts individual frame observations. A match required the same class and a center within 2 m for vehicles or 1.25 m for people and cyclists.</p><table><thead><tr><th>Class</th><th>Reference<br/>coverage</th><th>Predictions<br/>matched</th></tr></thead><tbody>{[['Vehicle','88.3%','70.2%'],['Pedestrian','69.6%','31.9%'],['Cyclist','24.3%','64.3%']].map(([k,a,b])=><tr key={k}><td>{k}</td><td>{a}</td><td>{b}</td></tr>)}</tbody></table><p>Only 9 of 37 cyclist references matched. Most pedestrian predictions had no reference match. The evaluation checks positions and classes, leaving cut-ins, projected near misses and crossings for manual review. The crossing demo is illustrative. No recorded crossing cleared the rule in these drives.</p></>],
 ['Data and licensing',<><p>Native research benchmarks use <a href="https://www.cvlibs.net/datasets/kitti/raw_data.php">KITTI raw data</a> under its noncommercial terms. The detector uses <a href="https://github.com/Megvii-BaseDetection/YOLOX">YOLOX</a>. A commercial deployment needs appropriately licensed data and a review of model rights.</p><p><a href={git}>The public repository</a> contains this React site and synthetic demo. The native application, weights and sensor recordings are separate.</p></>]]
function App(){
 return <><Header/><Replay/>
  <div className="light"><section className="wrap workflow"><div className="eyebrow"><b/> Workflow</div><h2>From raw drives to review clips.</h2>
   <div className="grid">{steps.map(([Icon,title,body])=><article key={title}><Icon/><h3>{title}</h3><p>{body}</p></article>)}</div></section></div>
  <section className="wrap" id="benchmarks">
   <div className="eyebrow"><b/> Native benchmarks &nbsp; / &nbsp; v0.9.0</div>
   <h2>Multi-drive playback at 1080p.</h2>
   <div className="grid stats">{[['3','synchronized KITTI drives'],['182.3M','recorded points across the catalog'],['59.98 FPS','verified in the second 60-second run']].map(([n,label])=><div key={n}><strong>{n}</strong>{label}</div>)}</div>
   <p className="note">We measured two one-minute foreground runs on Radeon Vega 8 with cached tracks and a separate CPU detector. Windows verified 3,597 of 3,598 refresh intervals on the first run and all 3,598 on the second. The native viewer drew a median of 946,898 points per frame and switched drives twice per run.</p>
   <p className="note detail">The recorded sensors update about 9.6 times per second. The detector processed 1.47 camera frames per second during the second run. The display result applies to playback of indexed data. Browser performance and live detection are separate measurements.</p>
  </section>
  <div className="light"><section className="wrap docs" id="docs"><div><div className="eyebrow"><b/> Field guide</div><h2>Documentation</h2></div><div>
   {topics.map(([title,content],i)=><details key={title} open={i===0}><summary>{title}<ChevronDown/></summary>{content}</details>)}
  </div></section></div>
  <footer className="wrap"><Brand/><a href={git}>Site source <ArrowUpRight/></a><a href="#overview">Back to top ↑</a></footer>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
