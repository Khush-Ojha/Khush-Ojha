'use strict';
// A fixed perspective camera projects the track, cars and profile portrait together.
const {car}=require('./car.cjs');
const {lap,pose:chassis,N,line}=require('./track.cjs');
const {xml}=require('./stats.cjs');
const phase=.69;
const repeat=t=>((t%lap)+lap)%lap;
const scale=.665,ox=500-scale*500,oy=295-scale*282;
const clip = '<clipPath id="field"><rect width="1000" height="590" rx="18"/></clipPath>';
const common = `<radialGradient id="spark">
  <stop stop-color="#fff" stop-opacity=".95"/><stop offset=".08" stop-color="#eff7ff" stop-opacity=".76"/>
  <stop offset=".18" stop-color="#e1ecff" stop-opacity=".37"/><stop offset=".45" stop-color="#cfdeff" stop-opacity=".083"/>
  <stop offset="1" stop-color="#c1d4ff" stop-opacity="0"/>
</radialGradient>
<linearGradient id="silver" x1=".12" y1=".1" x2=".91" y2=".85">
  <stop stop-color="#fff"/><stop offset=".18" stop-color="#ced3d8"/><stop offset=".42" stop-color="#747a80"/>
  <stop offset=".7" stop-color="#e5e8ed"/><stop offset="1" stop-color="#a3aaaf"/>
</linearGradient>`;
const movingDefs = `<linearGradient id="board" x1="0" y1="0" x2=".12" y2="1">
  <stop stop-color="#202329" stop-opacity=".99"/><stop offset=".33" stop-color="#121417" stop-opacity=".98"/><stop offset="1" stop-color="#040506" stop-opacity=".98"/>
</linearGradient>
<linearGradient id="trim" x1=".12" x2=".91" y1="0" y2=".85">
  <stop stop-color="#dce5ed"/><stop offset=".28" stop-color="#52585d"/><stop offset=".82" stop-color="#33383f"/><stop offset="1" stop-color="#7b8187"/>
</linearGradient>
<linearGradient id="beam"><stop stop-color="#e2eeff" stop-opacity="0"/><stop offset=".72" stop-color="#e2eeff" stop-opacity=".38"/><stop offset="1" stop-color="white" stop-opacity=".96"/></linearGradient>
<radialGradient id="shadow"><stop offset=".5" stop-color="#000" stop-opacity="1"/><stop offset=".72" stop-color="#000" stop-opacity=".88"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<radialGradient id="flood"><stop stop-color="#e9f3ff" stop-opacity=".23"/><stop offset=".5" stop-color="#f5faff" stop-opacity=".12"/><stop offset="1" stop-color="#deeaff" stop-opacity="0"/></radialGradient>`;
function animator(time,live){
  function anim(kind,values,duration) {
    const transform=kind!=='opacity';
    const el=transform?'animateTransform':'animate';
    return `<${el} attributeName="${transform?'transform':'opacity'}"${transform?' type="'+kind+'"':''} values="${values.join(';')}" dur="${duration}s" repeatCount="indefinite"/>`;
  }
  function sample(kind,fn,body,count=40,duration=lap,values=null) {
    const val=fn(time);
    const prop=kind==='opacity'?`opacity="${val}"`:`transform="${kind}(${val})"`;
    if(!live)return kind==='opacity'&&Number(val)===0?'':`<g ${prop}>${body}</g>`;
    const v=values||Array.from({length:count+1},(_,i)=>fn(i*duration/count));
    const motion=v.every(x=>x===val)?'':anim(kind,v,duration);
    return `<g ${prop}>${motion}${body}</g>`;
  }
  return sample;
}
function shootingStar(sample,x,y,dx,dy,T,origin,len){
  // Hold for one translation keyframe while the meteor is invisible at the loop seam.
  const u=t=>Math.max(0,Math.min(1,((t/T+origin)%1-1/80)*T/len));
  const angle=n(Math.atan2(dy,dx)*360/tau);
  const body=`<g transform="rotate(${angle})"><path d="M-76 0 0 -.68V.68Z" fill="url(#beam)"/><circle r="5.2" fill="url(#spark)"/><circle r=".94" fill="#f5f8ff"/></g>`;
  return sample('opacity',t=>n(u(t)>=1?0:.89*Math.sin(Math.PI*u(t))**1.7),
    sample('translate',t=>n(x+dx*u(t))+' '+n(y+dy*u(t)),body,80,T),240,T);
}
const machines=Array.from({length:5},(_,i)=>`<g transform="scale(.84)">
  <ellipse rx="38" ry="19" cx="-2" cy="2.9" fill="url(#shadow)"/>
  ${car(i)}
  <path d="M-21 -13h7M-21 12.5h7M13 -12.7h5M13 12.6h5" fill="none" stroke="#eee" stroke-width=".6"/>
  <path d="M-28.6 -8.1V8.1M25.6 -11.6H21m4.6 23.2H21" stroke="#f4f4f5" stroke-width="1" fill="none"/>
</g>`);
const stillDefs=`<clipPath id="profile"><circle cx="500" cy="295" r="25.5"/></clipPath>`;
const rail=`<g stroke-linecap="round" stroke-linejoin="round">
   ${wire(19,'#c2dcff',.013)}${wire(11,'#ccdfff',.022)}${wire(6,'#bcd2f2',.048)}
   ${wire(2.4,'url(#fibre)',.69)}
   ${wire(.83,'#f4f7ff',.85)}
 </g>`;
const stars=[
  [147,121,.61],[823,294,.64],[597,486,.53],[95,253,.35],[167,323,.38],
  [270,75,.38],[832,432,.45],[505,94,.31],[711,514,.47],[357,492,.34],
  [942,374,.49],[96,334,.27],[559,240,.32],[115,57,.43],[298,342,.28]
];
function distantLight(sample){
  const n=x=>+x.toFixed(3);
  return stars.map(([x,y,a],i)=>{
    const size=i<3?14:7, period=[5,10,20][i%3];
    return sample('opacity',z=>n(a*(.5+.5*Math.sin(z/period*tau+i*8.19))**3),
       `<circle cx="${x}" cy="${y}" r="${size}" fill="url(#spark)"/>`,48,period);
  }).join('')+
    shootingStar(sample,705,149,202,-92,20,.05,2.08)+
    shootingStar(sample,161,402,151,70,20,.5,1.6);
}

// The labels have a second, wider path outside the hairpins. Smooth cubic
// interpolation keeps them upright and avoids sharp flips as cars turn.
const guides=[
  [0,551,466],[1,693,425],[2,813,337],[3,858,251],[4,774,185],
  [5,706,204],[5.75,695,206],[6.5,701,192],[7.25,684,151],
  [8,612,126],[9,495,139],[10,397,150],[11,319,193],[12,278,197],
  [12.75,211,196],[13.5,145,251],[14.25,153,321],[15,200,353],
  [15.8,228,365],[16.8,210,410],[17.5,247,451],[18.4,349,465],[19.2,448,464]
];
function guide(t) {
  const u=repeat(t),m=guides.length;
  const key=k=>{
    const a=guides[(k+m)%m];
    return [a[0]+lap*Math.floor(k/m),a[1],a[2]];
  };
  let j=0;while(j<m-1&&u>=guides[j+1][0])j++;
  const a=key(j-1),b=key(j),c=key(j+1),d=key(j+2),span=c[0]-b[0],v=(u-b[0])/span;
  function smooth(i){
    const m0=span*(c[i]-a[i])/(c[0]-a[0]),m1=span*(d[i]-b[i])/(d[0]-b[0]);
    return (1-v)**2*((1+2*v)*b[i]+v*m0)+v*v*((3-2*v)*c[i]-(1-v)*m1);
  }
  return [smooth(1),smooth(2)];
}
function wire(width,color,opacity,extra=''){
  return `<use xlink:href="#orbit" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}" ${extra}/>`;
}
function tether(p) {
  const n=x=>+x.toFixed(3);
  const {x,y,lx,ly,w,angle}=p;
  const clamp=(a,v)=>Math.max(-v,Math.min(a,v));
  const tx=lx+clamp(x-lx,w*.5-2),ty=ly+clamp(y-ly,6.5);
  const r=Math.max(1,Math.hypot(tx-x,ty-y)),ux=(tx-x)/r,uy=(ty-y)/r;
  const ang=angle*tau/360,dot=ux*Math.cos(ang)+uy*Math.sin(ang);
  const radius=9.6+10.7*Math.abs(dot)**4;
  const gap=Math.min(radius+1.8,Math.max(0,r-5));
  return `M${n(x+gap*ux)} ${n(y+gap*uy)}L${n(tx-3.2*ux)} ${n(ty-3.2*uy)}`;
}
const tau=Math.PI*2,deg=Math.PI/180;
const cycle=t=>((t%lap)+lap)%lap;
const n=x=>+x.toFixed(2);
const f=x=>+x.toFixed(5);
const xy=p=>n(p.x)+' '+n(p.y);
const centre={x:500,y:295}, lens=940;
function camera(time) {
  const u=tau*cycle(time)/lap;
  // Distinct phases keep the circuit moving through the top and bottom of the drift.
  const x=-6.8*Math.sin(u-.45)+1.35*Math.sin(2*u);
  const y=-18*Math.sin(u+.1)-1.6*Math.sin(2*u-.65);
  const depth=lens-77*Math.cos(u-.94)-6*Math.sin(2*u+.8);
  const pitch=(17.5+13.5*Math.sin(u-1.35)+1.2*Math.sin(2*u+.7))*deg;
  const yaw=(12.2*Math.sin(u+.15)-2*Math.cos(2*u))*deg;
  const roll=(2.5*Math.sin(u-.1)+1.4*Math.sin(2*u+.4))*deg;
  const cx=Math.cos(pitch), sx=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),
        cz=Math.cos(roll),sz=Math.sin(roll);
  // Orthonormal in-plane basis after pitch, yaw and roll, positive z toward the lens.
  const X=[cz*cy,sz*cy,-sy],Y=[cz*sy*sx-sz*cx,sz*sy*sx+cz*cx,cy*sx];
  function project(px,py){
    const a=px-centre.x,b=py-centre.y;
    const k=lens/(depth-X[2]*a-Y[2]*b);
    return {x:centre.x+k*(x+X[0]*a+Y[0]*b),y:centre.y+k*(y+X[1]*a+Y[1]*b),k};
  }
  function trackPoint(p){
    return project(centre.x+scale*(p.x-500),centre.y+scale*(p.y-282));
  }
  // Decompose the local perspective Jacobian into rotation, scale and skew.
  // This projects the small car bodies and portrait on the same surface as the line.
  function frame(px,py,heading=0) {
    const p=project(px,py);
    const dx=(p.x-centre.x)/lens,dy=(p.y-centre.y)/lens;
    const xx=p.k*(X[0]+dx*X[2]),xy=p.k*(Y[0]+dx*Y[2]);
    const yx=p.k*(X[1]+dy*X[2]),yy=p.k*(Y[1]+dy*Y[2]);
    const c=Math.cos(heading*deg),s=Math.sin(heading*deg);
    const a=xx*c+xy*s,b=yx*c+yy*s,m=xy*c-xx*s,q=yy*c-yx*s;
    const length=Math.hypot(a,b);
    const angle=Math.atan2(b,a)/deg;
    return {...p,angle:angle+360*Math.round((heading-angle)/360),sx:length,
      sy:(a*q-b*m)/length,skew:Math.atan((a*m+b*q)/(length*length))/deg};
  }
  return {project,frame,trackPoint,depth,pitch,yaw,roll};
}
const at=j=>line[(j+N)%N];

// Hermite segments approximate the original racing line with a fixed topology
// so each control point can be reprojected at every camera keyframe.
function spline(){
  const knots=[];
  function handle(j,step){
    const a=at(j),b=at(j-2),c=at(j+2);
    return {x:a.x+(c.x-b.x)*step/12,y:a.y+(c.y-b.y)*step/12};
  }
  function segment(i,j) {
    const a=at(i),d=at(j),b=handle(i,j-i),c=handle(j,i-j);
    if(j-i>6) {
      for (const v of [.25,.5,.75]){
        const s=1-v,idx=i+v*(j-i),k=Math.floor(idx),alpha=idx-k;
        function err(coord){
          const cubic=s*s*s*a[coord]+3*v*s*s*b[coord]+3*v*v*s*c[coord]+v*v*v*d[coord];
          return cubic-((1-alpha)*at(k)[coord]+alpha*at(k+1)[coord]);
        }
        if(Math.hypot(err('x'),err('y'))>.085) {
          const mid=(i+j)>>1;
          segment(i,mid);segment(mid,j);return;
        }
      }
    }
    knots.push([a,b,c,d]);
  }
  for(let i=0;i<N;i+=60)segment(i,Math.min(i+60,N));
  return knots;
}
const pieces=spline();
function pathAt(cam) {
  // For each projected cubic, retain the exact end tangents after perspective.
  let d='M'+xy(cam.trackPoint(at(0)))+'C';
  for(const [a,b,c,z] of pieces) {
    const A=cam.trackPoint(a),B=cam.trackPoint(b),C=cam.trackPoint(c),Z=cam.trackPoint(z);
    const handle=(p,h)=>xy({x:p.x+(h.x-p.x)*p.k/h.k,y:p.y+(h.y-p.y)*p.k/h.k});
    d+=handle(A,B)+' '+handle(Z,C)+' '+xy(Z)+' ';
  }
  return d+'Z';
}
const arc=[0];
for(let j=0;j<N;j++) arc.push(arc[j]+Math.hypot(at(j+1).x-at(j).x,at(j+1).y-at(j).y));
const circumference=arc[N];
function curvePoint(s){
  s=(s+circumference)%circumference;
  let a=0,b=N;
  while(a+1<b){const mid=(a+b)>>1;if(arc[mid]<=s)a=mid;else b=mid;}
  const u=(s-arc[a])/(arc[b]-arc[a]);
  return {x:(1-u)*at(a).x+u*at(b).x,y:(1-u)*at(a).y+u*at(b).y};
}
const clockValues=(steps,fn)=>Array.from({length:steps+1},(_,k)=>fn(k*lap/steps));
function animatedPath(current,values,attrs){
  const motion=values?`<animate attributeName="d" dur="${lap}s" values="${values.join(';')}" repeatCount="indefinite"/>`:'';
  return `<path ${attrs} d="${current}">${motion}</path>`;
}
function transform(current,frames,kind,fn,inner) {
  const v=fn(current);
  const animation=frames?`<animateTransform attributeName="transform" type="${kind}" values="${frames.map(fn).join(';')}" dur="${lap}s" repeatCount="indefinite"/>`:'';
  return `<g transform="${kind}(${v})">${animation}${inner}</g>`;
}
function onPlane(p,frames,inner){
  return transform(p,frames,'translate',xy,
    transform(p,frames,'rotate',a=>n(a.angle),
      transform(p,frames,'scale',a=>f(a.sx)+' '+f(a.sy),
        transform(p,frames,'skewX',a=>n(a.skew),inner))));
}

const lightweightDefs=`<linearGradient id="fibre" x1="0" y1=".64" x2="1" y2=".29">
   <stop stop-color="#ebf2ff"/><stop offset=".12" stop-color="#858d98"/>
   <stop offset=".23" stop-color="#c4cdd9"/><stop offset=".34" stop-color="#fbfdff"/>
   <stop offset=".47" stop-color="#7c8593"/><stop offset=".56" stop-color="#9ba5b3"/>
   <stop offset=".72" stop-color="#e4ebf6"/><stop offset=".87" stop-color="#848b93"/>
   <stop offset="1" stop-color="#f5f9ff"/>
 </linearGradient>`
;

function circuit(languages, portrait, sky) {
  const textWidths={Go:20,Python:45,TypeScript:68,HTML:38,JavaScript:65};
  const cars=languages.slice(0,5).map(({name,pct})=>{
    const label=Array.from(name).length>13 ? Array.from(name).slice(0,12).join('')+'…' : name;
    const width=Object.hasOwn(textWidths,label)?textWidths[label]:Math.ceil(label.length*7.9);
    return {name:label,pct,w:width+9+7.2*pct.length};
  });
  const skyLayer=`<rect width="1000" height="590" fill="#000"/>
   <image width="1000" height="590" preserveAspectRatio="none" xlink:href="data:image/png;base64,${sky}"/>`;
  const face=`<image x="474.5" y="269.5" width="51" height="51" clip-path="url(#profile)" xlink:href="${portrait}"/>
   <circle cx="500" cy="295" r="25.75" stroke="#dbe6de" stroke-opacity=".76" stroke-width=".88" fill="none"/>`;
  function local(i,t){
    const p=chassis(i,t+phase,cars),[lx,ly]=guide(t-i*lap/cars.length);
    return {x:ox+p.x*scale, y:oy+p.y*scale,angle:p.angle,lx,ly,w:cars[i].w,h:18};
  }
  function type(i) {
    const {name,pct,w}=cars[i];
    return `<g stroke="#000" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke" text-rendering="geometricPrecision">
       <text x="${-w/2}" y="4.6" fill="#f5f7fb" font-family="Segoe UI,Arial,sans-serif" font-size="13.8" font-weight="600">${xml(name)}</text>
       <text x="${w/2}" text-anchor="end" y="4.5" fill="#b8c1cb" font-family="Consolas,'Liberation Mono',monospace" font-size="12.3">${pct}</text>
     </g>`;
  }
  function carFrame(i,t,cam) {
    const p=local(i,t);
    const anchor=cam.project(p.lx,p.ly);
    const body=cam.frame(p.x,p.y,p.angle);
    // Let leaders extend at the far edge; the label text has a fixed screen size.
    const reach=1.04+Math.max(0,1-body.k)*.65;
    const ly=body.y+(anchor.y-body.y)*reach;
    const lx=body.x+(anchor.x-body.x)*reach;
    return {...body,lx,ly,w:p.w,h:p.h};
  }
  const pose=(i,t)=>carFrame(i,t,camera(t));
  const carDistance=(i,t)=>{
    const p=chassis(i,t+phase,cars),m=p.metre,a=at(m),b=at(m+1);
    const fraction=((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/((b.x-a.x)**2+(b.y-a.y)**2);
    return arc[m]+(arc[m+1]-arc[m])*fraction;
  };
  const motes='<g transform="translate(-500 -295)">'+face+'</g>';
  function wake(i,t,cam){
    const s=carDistance(i,t);
    const pts=Array.from({length:12},(_,j)=>xy(cam.trackPoint(curvePoint(s-87+7*j))));
    return 'M'+pts.join(' ') ;
  }
  function driver(i,t,cam,states){
    const here=carFrame(i,t,cam);
    const frames=states&&states.map(s=>carFrame(i,s.time,s.cam));
    const trail=animatedPath(wake(i,t,cam),states&&states.map(s=>wake(i,s.time,s.cam)),
      'stroke="#edf5ff" stroke-width="1.65" stroke-dasharray="1.4 6 2.7 4 4.1 3.5 6.5 2 35 90" stroke-linecap="round" opacity=".9" fill="none"');
    const thread=animatedPath(tether(here),frames&&frames.map(tether),
      'stroke="#a7b4c1" stroke-opacity=".7" stroke-width=".82" fill="none"');
    const body=onPlane(here,frames,`<g transform="scale(.77)">${machines[i]}</g>`);
    // Screen-facing text remains readable across the near and far bends.
    const label=transform(here,frames,'translate',p=>n(p.lx)+' '+n(p.ly),type(i));
    return trail+thread+body+label;
  }
  const bodyDefs=stillDefs+movingDefs+lightweightDefs;
  const trackLine=rail.replace(/stroke-width="([0-9.]+)"/g,(_,v)=>`stroke-width="${n(v*scale)}"`);
  function motion(t,live=false) {
    const cam=camera(t), sample=animator(t,live);
    const states=live?clockValues(500,z=>({cam:camera(z),time:z})):null;
    const planes=live?clockValues(100,z=>camera(z)):null;
    const path=animatedPath(pathAt(cam),planes&&planes.map(pathAt),'id="orbit"');
    const badge=onPlane(cam.frame(500,295),planes&&planes.map(c=>c.frame(500,295)),motes);
    const race=cars.map((_,i)=>driver(i,t,cam,states)).join('');
    return `<defs>${path}</defs>${distantLight(sample)}${trackLine}${badge}${race}`;
  }
  function render(t=0,live=false){
    return documentSVG(skyLayer+motion(cycle(t),live),bodyDefs);
  }
  function documentSVG(inner,defs){
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1000" height="590" viewBox="0 0 1000 590" role="img" aria-labelledby="title desc"><title id="title">Language circuit</title><desc id="desc">Language share on a circuit suspended in space. Each car carries a language and its share of public source code by bytes. ${cars.map(c=>xml(c.name)+' '+c.pct).join(', ')}.</desc><defs>${clip}${common}${defs}</defs><g clip-path="url(#field)">${inner}</g></svg>`;
  }
  return {render,pose,cars,lap};
}
module.exports={circuit};
