// Illustrative local coordinates, in metres. No survey data is loaded.
const sin=Math.sin, cos=Math.cos, pi=Math.PI
const W=1040,H=728
export const scenes=[
 {key:'cut',label:'Cut-in',object:'Vehicle',id:'014',color:'#ffb15d',query:'Show vehicles cutting in within 20 m',explain:'The amber vehicle moves into the ego corridor. Check the lateral motion before the lane change.'},
 {key:'cross',label:'Crossing',object:'Pedestrian',id:'027',color:'#ffb15d',query:'Find pedestrians crossing within 15 m',explain:'A pedestrian crosses from the left. Scrub the scene to inspect the closest approach.'},
 {key:'bike',label:'Cyclist',object:'Cyclist',id:'035',color:'#ffb15d',query:'Find cyclists within 10 m',explain:'A cyclist travels alongside the vehicle on the right. Compare the spacing as the vehicle draws closer.'},
 {key:'works',label:'Roadworks',object:'Work zone',id:'042',color:'#ffb15d',query:'Find cones and barriers beside the travel lane',explain:'The amber outline marks a temporary barricade. Follow the cone taper and check which lane remains clear.'}
]
export function point(x,y,z=0){return [544+27*(.83*x+.558*y),388+27*(.31*x-.464*y-.83*z)]}
export function host(i,t){return [-1,i===3?-11+8*t:-6.7]}
export function distance(i,t){
 const [x,y]=actor(i,t),[u,v]=host(i,t)
 return Math.hypot(x-u,y-v)
}
export function actor(i,t){
 const ease=(1-Math.cos(pi*t))/2
 if(i===3)return [4.45,.8,0,0]
 if(i===1)return [-5.3+11*t,1.4,0,0]
 if(i===2)return [4.15,6-10*t,0,.03]
 return [4.8-4.7*ease,-1.9+5.5*t,0,-.36*sin(pi*t)]
}
export function renderCloud(canvas){
 const ctx=canvas.getContext('2d'),scale=Math.min(2,Math.max(1,devicePixelRatio))
 canvas.width=W*scale;canvas.height=H*scale
 ctx.scale(scale,scale)
 let seed=967
 function r(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const J=()=>r()-.5
 const shades=['#163753','#235880','#377baf','#4bb9ef','#70ddec','#56edc4','#99f4a4','#ffd578','#ff9661']
 const dots=new Map()
 function dot(x,y,z=0,c=shades[0],size=1.35,a=1){
   let [u,v]=point(x,y,z)
   if(u<0||u>W||v<0||v>H)return
   let group=dots.get(c);if(!group){group=[];dots.set(c,group)}
   group.push(u,v,size,a)
 }
 function flush(){
   dots.forEach((g,c)=>{
     ctx.fillStyle=c
     for(let i=0;i<g.length;i+=4){ctx.globalAlpha=g[i+3];ctx.fillRect(g[i],g[i+1],g[i+2],g[i+2])}
   });dots.clear();ctx.globalAlpha=1
 }
 function scatter(n,f){for(let i=0;i<n;i++)f(r(),r(),r())}
 function line(a,b,n,c,s=1.6,alpha=.9){scatter(n,t=>dot(a[0]+(b[0]-a[0])*t+.055*J(),a[1]+(b[1]-a[1])*t+.055*J(),a[2]+(b[2]-a[2])*t,c,s,alpha))}
 function tree(x,y,h){
   scatter(370,(a,b)=>dot(x+.16*sin(6.28*a),y+.16*cos(6.28*a),b*h,shades[3+Math.floor(b*3)],1.45,.76))
   for(let k=0;k<10;k++){
     let u=x+J()*2.8,v=y+J()*2.7,z=h+J()*2.7
     scatter(470,(a,b,c)=>{
       let angle=2*pi*b,rad=Math.sqrt(1-(a*2-1)**2)*(1.1+.85*c)
       let height=z+2.7*(a-.5)
       dot(u+rad*sin(angle),v+rad*cos(angle),height,shades[Math.max(2,Math.min(8,Math.floor(2.6+height*.7+J()*1.3)))],.9+r()*1.15,.32+r()*.65)
     })
   }
 }
 function car(x,y,angle=0,accent=false){
   const P=(u,v,z,c,s=1.5,a=.9)=>dot(x+cos(angle)*u+sin(angle)*v,y-sin(angle)*u+cos(angle)*v,z,c,s,a)
   const colors=accent?['#98582e','#e9883e','#ffb45c','#ffdb9f','#fff2c3']:['#24567d','#348dcd','#5fcde9','#79f3d2','#c2ffed']
   scatter(1200,(a,b,c)=>{
     let u=(a-.5)*1.92, v=(b-.5)*4.42
     const z=.79+Math.max(0,.74-.68*Math.max(0,Math.abs(v+.2)-.63))
     u*=1-.21*(z-.8)
     P(u,v,z+.055*J(),colors[Math.floor(1+2*c+(z>1.25?1:0))],1.65,.85)
   })
   for(let side of [-1,1]){
     scatter(450,(a,b)=>P(side*(.98-.05*b),(a-.5)*4.4,.19+.66*b,colors[b>.8?3:1],1.6,.8))
     scatter(260,(a,b)=>P(1.85*(a-.5),2.2*side,.23+.62*b,colors[b>.7?3:1],1.4,.78))
     for(let axle of [-1.33,1.33])scatter(100,a=>P(side,axle+.33*sin(2*pi*a),.34+.33*cos(2*pi*a),colors[0],1.7))
     scatter(90,(a,b)=>P(side*(.5+a*.38),-2.24,.56+.19*b,accent?'#ff754f':'#b0eafa',1.75))
   }
 }
 // Sample the road in expanding laser rings, with a cross street above the junction.
 scatter(45500,(a,b,c)=>{
   let rad=1.1+Math.round(85*a)*.41+J()*.06,phi=b*2*pi
   let x=rad*sin(phi),y=rad*cos(phi)-6
   if(Math.abs(x)<8.5||Math.abs(y-9)<6.5)dot(x,y,J()*.05,shades[Math.floor(c*3)],.8+r()*.95,.15+r()*.6)
 })
 for(const side of [-1,1]){
   for(let x of [-6.7,-2.35,2.35,6.7])for(let k=-6;k<5;k++){
     let y=k*5+.5
     if(y>2&&y<15)continue
     scatter(80,(a,b)=>dot(x+J()*.13,y+a*2.6,.05,b>.43?shades[4]:shades[2],1.4,.77))
   }
   for(let y of [-28,16]){
     const len=y<0?30:20
     line([side*8.5,y,.14],[side*8.5,y+len,.14],len*29,shades[4])
     scatter(4400,(a,b,c)=>dot(side*(8.55+a*3.45),y+b*len,.14+J()*.06,shades[1+(c*3|0)],1.3,.7))
   }
   for(let y of [2,16]){
     line([side*8.5,y,.15],[side*39,y,.15],600,shades[4])
     for(let k=0;k<8;k++)line([side*(9+4*k),y===2?6:12,.04],[side*(11+4*k),y===2?6:12,.04],70,shades[3])
   }
   for(let y of [-24,-16,-8,0,17,25]){
     let x=side*(12+1.7*r()),h=5+6*r()
     scatter(3600,(a,b,c)=>{
       let u=x,v=y-7+a*7,z=h*b
       if(c<.3){v=y;u=x+side*a*8}
       let edge=z%3<.18||a*7%2<.12
       if(!edge&&b>.13&&z%3>1.25&&c>.49)return
       dot(u,v,z,shades[Math.min(6,1+Math.floor(z*.42)+(edge?1:0))],1.05+r()*.65,edge?.88:.45)
     })
   }
 }
 for(let j=-6;j<=6;j++){
   scatter(90,(a,b)=>dot(j*1.17+a*.52,3.1+1.85*b,.03,shades[3+(r()>.6?1:0)],1.22,.72))
 }
 flush()
 for(const [x,y,h] of [[-9.9,-14,5],[-10,-7,5.6],[-10,1,5.7],[10,-9,5],[10,1,5.4],[-9.5,17,4.9],[11,21,6],[10,-18,5]])tree(x,y,h)
 for(const [x,y] of [[-8.6,1.9],[8.6,1.9],[8.6,16]]){
   line([x,y,0],[x,y,5.2],180,shades[4])
   line([x,y,5.2],[x-Math.sign(x)*3,y,5.2],110,shades[6])
   scatter(80,(a,b)=>dot(x-Math.sign(x)*3+J()*.39,y,4.3+b*.93,shades[6],1.8))
 }
 flush()
 const base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;base.getContext('2d').drawImage(canvas,0,0)
 function path(pts,color,width=1){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
   pts.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.stroke()
 }
 function bounds(x,y,theta,w,l,h,color,width){
   const corners=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]]
   let faces=[0,h].map(z=>corners.map(([u,v])=>point(x+cos(theta)*u*w/2+sin(theta)*v*l/2,y-sin(theta)*u*w/2+cos(theta)*v*l/2,z)))
   for(let f of faces)path(f,color,width)
   for(let i=0;i<4;i++)path([faces[0][i],faces[1][i]],color,width)
 }
 function workzone(x,y){
   function cone(u,v){
     scatter(140,(a,b)=>dot(u+.54*(a-.5),v+.54*(b-.5),.06,'#ef7536',1.9,.86))
     scatter(220,(a,b)=>{
       const rad=.225-.192*b
       dot(u+rad*sin(2*pi*a),v+rad*cos(2*pi*a),.08+b*.87,
           (b>.32&&b<.47)||(b>.68&&b<.82)?'#fffada':'#ff792f',1.8,.95)
     })
   }
   // Portable warning sign on the approach, drawn as samples on its face.
   const sx=7.24,sy=-4
   line([sx,sy,0],[sx,sy,2.5],150,'#afdced',2.1)
   scatter(1800,(a,b)=>{
     const h=Math.sqrt(a),u=(b-.5)*1.78*h
     const edge=h>.85||Math.abs(u)>.89*h-.12
     const symbol=Math.abs(u)<.08&&((h>.31&&h<.61)||(h>.68&&h<.76))
     dot(sx+u,sy,3.05-1.65*h,edge?'#ff6239':symbol?'#201709':'#ffd374',1.7,.96)
   })
   for(let j=0;j<6;j++)cone(5.87-.66*j,-5.8+j*1.22)
   for(let j=0;j<4;j++)cone(2.48,y+1.35+1.8*j)
   for(const side of [-1,1]){
     const u=x+side*1.44
     line([u,y-.48,.03],[u,y+.48,.03],60,'#ff7b42',2.4)
     line([u,y,0],[u,y,1.5],90,'#ffbd78',2.3)
     scatter(70,(a,b)=>dot(u+.11*sin(2*pi*a),y+.11*cos(2*pi*a),1.5+b*.17,'#ffc34c',2.4))
   }
   for(const h of [.48,1.04]){
     scatter(1150,(a,b,c)=>{
        const u=a*3.45
        dot(x-1.725+u,y+(c-.5)*.11,h+b*.36,Math.floor(2.45*u+b*.75)%2?'#fff2dc':'#ff672a',1.75,.95)
     })
   }
 }
 return (i,t)=>{
   ctx.clearRect(0,0,W,H);ctx.drawImage(base,0,0,W,H);seed=12
   const [hx,hy]=host(i,t)
   car(hx,hy);car(-4.7,9-t*11,pi);if(i!==3)car(4.8,-11+t*3)
   car(-6.99,-5,pi);car(-7.05,-11,pi);car(9-t*5,10,pi/2)
   const [x,y,z,angle]=actor(i,t)
   if(i===3)workzone(x,y)
   else if(i===0)car(x,y,angle,true)
   else{
     scatter(450,(a,b)=>dot(x+.24*sin(a*6.28),y+.2*cos(a*6.28),.1+1.67*b,'#ffbc69',1.9))
     if(i===2)for(let side of [-1,1])scatter(190,a=>dot(x,y+side*.65+.36*sin(a*2*pi),.4+.36*cos(a*2*pi),'#ffd19a',2))
   }
   flush()
   bounds(hx,hy,0,2.3,4.8,1.9,'#6efcdb',1.45)
   bounds(-4.7,9-t*11,pi,2.3,4.8,1.9,'#79cffa',1.1)
   if(i===3){
     bounds(x,y,0,3.85,1.21,1.85,'#ffb15d',1.85)
     return
   }
   const trail=Array.from({length:40},(_,j)=>point(...actor(i,t*j/39).slice(0,2),.04))
   path(trail,'#ffb15daa',2)
   bounds(x,y,angle,i?1:2.34,i===1?1:i===2?2.2:4.86,2,'#ffb15d',2)
 }
}
