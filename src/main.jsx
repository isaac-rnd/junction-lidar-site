import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,ArrowUpRight,BookOpen,Github,Play,Pause,CarFront,PersonStanding,Bike,ScanLine,ChevronDown,Menu,X} from 'lucide-react'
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
   <a href="#demo">Interactive demo</a><a href="#studio">Studio</a><a href="#benchmarks">Benchmarks</a><a href="#docs">Documentation</a>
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
 return <><main className="wrap">
  <div className="hero">
   <div className="intro">
    <div className="eyebrow"><b/> ADAS SCENARIO REVIEW &nbsp; / &nbsp; v0.10.0</div>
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
function Studio({inspect}){
 const [who,setWho]=useState('All'),[metres,setMetres]=useState(15),[good,check]=useState(false)
 const matches=examples.filter(r=>(who==='All'||who===r.object)&&r.d<=metres&&(!good||r.skew<=15))
 const csv=['synthetic_id,scenario,road_user,nearest_m,seconds,spread_ms',...matches.map(r=>[r.id,r.label,r.object,r.d.toFixed(2),(r.t*6).toFixed(2),r.skew].join(','))].join('\r\n')
 return <div className="light"><section id="studio" className="wrap">
  <div className="eyebrow"><b/> Scenario Studio &nbsp; / &nbsp; Synthetic examples</div>
  <h2>Find a moment worth reviewing.</h2>
  <p>Filter three sample tracks, open the closest frame in the replay, then export a CSV of your matches.</p>
  <div className="lab">
   <div className="builder">
    <label>Road user<select value={who} onChange={e=>setWho(e.target.value)}>{['All','Vehicle','Pedestrian','Cyclist'].map(k=><option key={k}>{k}</option>)}</select></label>
    <label>Within {metres} m<input type="range" min="3" max="15" value={metres} onChange={e=>setMetres(+e.target.value)}/></label>
    <label className="tick"><input type="checkbox" checked={good} onChange={e=>check(e.target.checked)}/>Sensor spread ≤ 15 ms</label>
    <button onClick={()=>{check(false);setWho('All');setMetres(15)}}>Reset filters</button>
   </div>
   <div className="examples">
    <div className="match"><strong aria-live="polite">{matches.length} {matches.length===1?'match':'matches'}</strong>
    {matches.length>0&&<a href={'data:text/csv;charset=utf-8,'+encodeURIComponent(csv)} download="junction-synthetic.csv">Export CSV ↓</a>}</div>
    {matches.map(r=>{const Icon=icons[r.i];return <button className="example" key={r.key} onClick={()=>inspect(r.i,r.t)}>
     <Icon/><strong>{r.label}</strong><span>{r.d.toFixed(1)} m</span><span>{r.skew} ms</span><b>Replay <ArrowRight/></b>
    </button>})}
    {!matches.length&&<p>Try a larger distance or clear the sensor filter.</p>}
   </div>
  </div>
  <p className="footnote">The demo samples synthetic positions every 0.1 seconds and uses illustrative timestamp spreads. The private desktop app adds real camera thumbnails, LiDAR replay and synchronized clip exports.</p>
 </section></div>
}
const topics=[
 ['Getting started',<><p>Try the synthetic replay above. Select a road user, press play or drag the timeline. The mint box marks the host vehicle. Amber shows the selected track and the estimated distance between centers.</p><p>The full application is a private Windows research preview. The browser demo draws an original illustrative scene locally. It contains no recorded drive data.</p></>],
 ['Studio walkthrough',<><p>In the Windows application, choose Cut-in, set the range to 20 m and select a result. Play the camera clip or scrub to the event peak. Open 3D replay to inspect the highlighted object alongside motion-compensated LiDAR. Use the timestamp spread filter to exclude loosely aligned sensor sets.</p><p>Select up to eight clips. Choose how much time to include on each side of the peak, then export locally. Every bundle includes camera frames, point packets, telemetry, track observations, calibration and original frame IDs.</p></>],
 ['Native setup',<><p>The full viewer needs an authorized engine checkout, Windows, Python 3.13 and MinGW-w64. After preparing the three drives using the private guide, set up a separate DirectML environment and build the index.</p><pre>{String.raw`python -m venv data/dml
data/dml/Scripts/python.exe -m pip install -r studio/requirements.txt
data/dml/Scripts/python.exe studio/accelerate.py --size 960 288 --original
data/dml/Scripts/python.exe studio/build.py
studio\build.cmd
Start-Studio.cmd`}</pre><p>Keep the local server console open during review. Stop it with Ctrl+C. Close Studio before rebuilding the index.</p></>],
 ['Data quality and batch export',<><p>Each drive score is the percentage of expected sensor sets that have LiDAR returns and a timestamp spread of at most 15 ms across camera, LiDAR and inertial data. Missing sets reduce the score. Use it for review only.</p><pre>{`python studio/library.py --event cut_in --distance 20 --context 1 --limit 2`}</pre><p>Run this command inside the prepared Python environment. It exports up to two matching clips, each with a second of context on each side. Files stay in the local Studio export directory.</p></>],
 ['Interpreting a match',<><p>Tracks combine a camera detector, LiDAR returns and an estimated object size. Distance is measured to the estimated center. Following clearance uses an approximate bumper gap. TTC assumes constant closing speed in the current path.</p><p>Occlusion, turns, sparse returns and class errors can split or misidentify tracks. Review each candidate manually. These estimates are unsuitable for driving decisions, collision warnings or safety certification.</p></>],
 ['Tracking results · v0.10.0',<><p>The three-drive index contains 501 tracks and 43 additional review markers. We compared observations on two labeled KITTI drives, 0009 and 0051, from 2 to 40 metres. Matches require the same class and a ground-plane center distance below 2 m for vehicles or 1.25 m for pedestrians and cyclists.</p><table><thead><tr><th>Class</th><th>Prior<br/>coverage</th><th>New<br/>coverage</th><th>Predictions<br/>matched</th></tr></thead><tbody>{[['Vehicle','88.3%','90.2%','66.4%'],['Pedestrian','69.6%','83.0%','33.5%'],['Cyclist','24.3%','43.2%','94.1%']].map(([k,a,b,c])=><tr key={k}><td>{k}</td><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table><p>Coverage counts the share of reference observations recovered. The last column uses predictions as its denominator. Only 16 of 37 cyclist references matched, and most pedestrian predictions lacked a match. The vehicle match fraction fell from 70.2% to 66.4%. The rules produced no recorded crossing on these drives. Scenario labels require human review.</p></>],
 ['Developer notes on inference',<><p>Two DirectML profiles use rectangular YOLOX-S inputs. The 640 × 192 profile ran at 56.44 camera frames per second across 1,521 packed frames without the viewer. The 960 × 288 profile reads original PNGs and ran at 11.04 frames per second overall, with two drives below 10. These measurements exclude model startup and LiDAR fusion.</p><p>Studio uses the higher-resolution pass for the reported tracking results. The display test used a separate, paced 640 × 192 detector. Neither test measures closed-loop reaction time.</p></>],
 ['Data and licensing',<><p>Native research benchmarks use <a href="https://www.cvlibs.net/datasets/kitti/raw_data.php">KITTI raw data</a> under its noncommercial terms. The detector uses <a href="https://github.com/Megvii-BaseDetection/YOLOX">YOLOX</a>. A commercial deployment needs appropriately licensed data and a review of model rights.</p><p><a href={git}>The public repository</a> contains this React site and synthetic demo. The native application, weights and sensor recordings are separate.</p></>]]
function App(){
 return <><Header/><Replay/>
  <section className="wrap" id="benchmarks">
   <div className="eyebrow"><b/> Native benchmarks &nbsp; / &nbsp; v0.10.0</div>
   <h2>Multi-drive playback at 1080p.</h2>
   <div className="grid stats">{[['59.98 FPS','verified native playback'],['11.93 FPS','concurrent camera detection'],['182.3M','recorded points across three drives']].map(([n,label])=><div key={n}><strong>{n}</strong>{label}</div>)}</div>
   <p className="note">In one 60-second foreground run, Radeon Vega 8 rendered indexed tracks and a median of 946,898 points per frame. Windows verified 3,599 consecutive refresh intervals across two drive changes. A separate RX 560X processed 716 camera frames from a recorded drive using DirectML at a target of 12 FPS.</p>
   <p className="note detail">The detector ran independently. Its output did not feed the displayed tracks. A prior run on one adapter lost foreground focus, skipped two sensor sets and failed the playback check. These native measurements exclude the web demo.</p>
  </section>
  <div className="light"><section className="wrap docs" id="docs"><div><div className="eyebrow"><b/> Field guide</div><h2>Documentation</h2></div><div>
   {topics.map(([title,content],i)=><details key={title} open={i===0}><summary>{title}<ChevronDown/></summary>{content}</details>)}
  </div></section></div>
  <footer className="wrap"><Brand/><a href={git}>Site source <ArrowUpRight/></a><a href="#overview">Back to top ↑</a></footer>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
