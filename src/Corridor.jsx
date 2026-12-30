import React,{useState} from 'react'

// Fixed synthetic barrier. Lateral coordinates represent its 10th and 90th percentile returns.
export function Corridor(){
 const [offset,move]=useState(0),[width,widen]=useState(3.5),[missing,drop]=useState(false)
 const half=width/2
 const left=Math.max(-half,offset-1.06),right=Math.min(half,offset+1.06)
 const span=Math.abs(offset)<=half&&left<0&&right>0?(right-left)/width:0
 const qualify=span>=.55
 const checks=[qualify,qualify&&!missing,qualify]
 const outcome=checks.every(Boolean)?'Flag for closure review':missing?'Insufficient sensor evidence':span?'Below the 55% threshold':'No qualifying center span'
 const display=meters=>280+meters*61
 const striped=Array.from({length:14},(_,j)=>j)
 function select(x,fail){move(x);drop(fail);widen(3.5)}
 return <section className="wrap corridor" id="corridor">
   <div>
    <div className="eyebrow"><b/> Work zone 042 &nbsp; / &nbsp; Synthetic exercise</div>
    <h2>Is the lane blocked?</h2>
    <p>Move a barrier across a straight lane. Junction checks whether its LiDAR returns cross the center and span at least 55% of the lane in three consecutive images.</p>
    <div className="presets">{[['Across lane',0,false],['On shoulder',2.5,false],['Missing scan',0,true]].map(([k,x,gap])=>
     <button key={k} aria-pressed={offset===x&&missing===gap&&width===3.5} onClick={()=>select(x,gap)}>{k}</button>)}</div>
    <label>Barrier offset <output>{offset===0?'Centered':Math.abs(offset).toFixed(2)+' m '+(offset>0?'right':'left')}</output>
     <input type="range" min="-2.5" max="2.5" step=".05" value={offset} onChange={e=>move(+e.target.value)} style={{'--p':(offset+2.5)*20+'%'}}/></label>
    <label>Lane width <output>{width.toFixed(1)} m</output>
     <input type="range" min="2.5" max="4.5" step=".1" value={width} onChange={e=>widen(+e.target.value)} style={{'--p':(width-2.5)*50+'%'}}/></label>
   </div>
   <div className="plan">
    <svg viewBox="0 0 560 284" role="img" aria-label={'Synthetic plan view. '+outcome}>
     <defs><pattern id="mesh" width="30.5" height="30.5" patternUnits="userSpaceOnUse"><path d="M0 30.5V0H30.5" fill="none" stroke="#203446" strokeWidth="1"/></pattern>
      <pattern id="stripe" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="24" height="24" fill="#ff8043"/><rect width="11" height="24" fill="#fff4db"/></pattern></defs>
     <rect x="0" y="0" width="560" height="284" fill="url(#mesh)"/>
     <rect x={display(-half)} y="0" width={width*61} height="284" fill="#5bcac51a"/>
     <path d={'M'+display(-half)+' 0v284 M'+display(half)+' 0v284'} stroke="#80dcc8" opacity=".86" fill="none"/>
     <path d="M280 0v284" stroke="#8be5cd" strokeDasharray="7 6" opacity=".65"/>
     <g fill="#a1c1d4" fontFamily="Plex,monospace" fontSize="14"><text x="20" y="30">PLAN VIEW</text><text x="540" y="30" textAnchor="end">12 m</text></g>
     <path d="M260 269V214Q260 207 267 207H293Q300 207 300 214V269Z" fill="#0c202f" stroke="#72ffdb"/>
     <path d="M268 218H292V230H268Z M268 253H292V260H268Z" fill="#63b1aa"/>
     <path d="M280 192V168m-7 7 7-7 7 7" stroke="#72ffdb" fill="none"/>
     <g transform={'translate('+display(offset)+',100)'}>
      <rect x="-79" y="-10" width="158" height="20" fill="url(#stripe)" rx="3"/>
      {striped.map(j=><circle key={j} r="2.8" cx={-64.66+129.32*j/13} cy={19+(j%3)*2} fill="#ffb15d"/>)}
      <path d="M-65 -28v-10H65v10" stroke="#ffb15d" fill="none"/>
      <text y="-48" textAnchor="middle" fill="#ffd095" fontFamily="Plex,monospace" fontSize="16">2.12 m</text>
     </g>
     {span>0&&<path d={'M'+display(left)+' 141H'+display(right)} stroke={qualify?'#70ffce':'#ffb15d'} strokeWidth="4"/>}
    </svg>
    <div className="verdict" aria-live="polite"><strong>{outcome}</strong><span>{(span*100).toFixed(1)}% qualifying span</span></div>
    <div className="samples">{checks.map((ok,i)=><span key={i} className={ok?'ok':''}>0.{i} s · {missing&&i===1?'Gap':ok?'Pass':'Below'}</span>)}</div>
    <p>Synthetic returns illustrate a screening rule. A reviewer still needs to confirm the lane geometry, signs and traffic flow.</p>
   </div>
 </section>
}
