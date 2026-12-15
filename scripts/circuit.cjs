'use strict';
const {moon}=require('./moon.cjs');
const {car}=require('./car.cjs');
const {xml}=require('./stats.cjs');
const tau=2*Math.PI, lap=20, period=2*lap, radius=49, lens=2600;
const n=v=>+v.toFixed(2),wrap=(t,m=1)=>((t%m)+m)%m, point=p=>n(p.x)+' '+n(p.y);
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),length=v=>Math.hypot(...v);
const cap=v=>Math.max(0,Math.min(1,v));
const smooth=v=>cap(v)**2*(3-2*cap(v));
// Identical 120-degree sectors form a single closed course. The radial and
// tangential harmonics give matching outer bends. The central passes alternate
// above and behind the moon. The sine term separates the two rear crossings.
const sector=20, count=sector*3;
function shape(i){
  const t=tau*wrap(i/count);
  const heading=.192;
  const x=129*Math.sin(2*t)-102*Math.sin(t);
  const y=-129*Math.cos(2*t)-102*Math.cos(t);
  const z=(t<tau/3?1:-1)*83*Math.sin(1.5*t)**4+22*Math.sin(3*t);
  return [x*Math.cos(heading)-y*Math.sin(heading),x*Math.sin(heading)+y*Math.cos(heading),z];
}
const nodes=Array.from({length:count},(_,i)=>shape(i));
function controls(i){
  function handle(j,dir){
    const delta=.0001;
    const gradient=sub(shape(j+delta),shape(j-delta));
    return shape(j).map((x,k)=>x+dir*gradient[k]/(6*delta));
  }
  return [shape(i),handle(i,1),handle(i+1,-1),shape(i+1)];
}
const segments=nodes.map((_,i)=>controls(i));
const near=segments.map((_,i)=>i<sector);
function surface(t){
  const i=wrap(Math.floor(t),count),u=t-Math.floor(t),v=1-u;
  const [a,b,c,d]=segments[i];
  return a.map((x,k)=>x*v**3+3*b[k]*v*v*u+3*c[k]*v*u*u+d[k]*u**3);
}
function camera(t){
  const q=tau*wrap(t/period),pitch=.097*Math.sin(q), yaw=.128*Math.sin(q*2)*.37+.06*Math.sin(q),roll=.045*Math.sin(q);
  const a=Math.cos(pitch),b=Math.sin(pitch),c=Math.cos(yaw),d=Math.sin(yaw),e=Math.cos(roll),f=Math.sin(roll);
  return ([px,py,pz])=>{
    const x=px*c+pz*d,h=pz*c-px*d,y=py*a-h*b,z=py*b+h*a;
    const k=lens/(lens-z);
    return {x:1.06*k*(e*x-f*y),y:.667*k*(f*x+e*y),k,z};
  };
}
function drift(t){
  const q=tau*wrap(t/period);
  return {x:4.3*Math.sin(q-.46),y:-8*Math.sin(q+.13)-1.2*Math.sin(2*q),k:1+.027*Math.cos(q-1)};
}
// Arc-length samples and symmetric curvature estimates give the cars a
// velocity profile with braking before turns and acceleration on corner exit.
const density=64,N=count*density;
const course=Array.from({length:N},(_,i)=>surface(i/density));
const at=j=>course[wrap(j,N)];
const ds=course.map((p,i)=>length(sub(at(i+1),p)));
const speed=course.map((p,i)=>{
  const back=at(i-9),ahead=at(i+9),u=sub(p,back),v=sub(ahead,p);
  const theta=Math.acos(Math.min(1,Math.max(-1,u.reduce((s,a,i)=>s+a*v[i],0)/(length(u)*length(v)))));
  const curvature=2*theta/(length(u)+length(v));
  return Math.min(168,Math.sqrt(655/Math.max(.0001,curvature)));
});
for(let k=0;k<3;k++){
  for(let i=N-1;i>=0;i--)speed[i]=Math.min(speed[i],Math.sqrt(speed[(i+1)%N]**2+2*141*ds[i]));
  for(let i=0;i<N;i++)speed[(i+1)%N]=Math.min(speed[(i+1)%N],Math.sqrt(speed[i]**2+2*82*ds[i]));
}
const times=[0];
for(let i=0;i<N;i++)times.push(times[i]+2*ds[i]/(speed[i]+speed[(i+1)%N]));
// Slots stay a safe distance apart throughout the lap, including near the
// crossings. Smaller grids reuse a subset of these same five positions.
const start=[.09,.937,.597,.425,.27];
const grid=[[],[0],[0,3],[0,2,3],[0,2,3,1],[0,1,2,3,4]];
const shortNames=new Map([
  ['Jupyter Notebook','Jupyter'],['Objective-C','Obj-C'],['Objective-C++','Obj-C++'],
  ['Visual Basic .NET','VB.NET'],['Common Lisp','CL'],
  ['Protocol Buffer','Protobuf'],['Emacs Lisp','Elisp'],['Shell Script','Shell']
]);
function labelFor(name){
  const chars=Array.from(shortNames.get(name)||name);
  return chars.length<=10?chars.join(''):chars.slice(0,9).join('')+'…';
}
// Direct labels to open space outside the adjacent bend.
const guide=[[0,24,-50],[4,91,-21],[6,68,-43],[8,0,-50],[9,-9,-48],[10,-96,2],[11,-21,50],[13,-17,58],[15,3,49],[17,8,51],[18,-40,52],[20,-98,4],[24,-66,-42],[27,-30,-46],[29,-45,-49],[31,98,12],[34,97,12],[37,102,4],[40,81,39],[43,26,51],[46,20,52],[48,2,55],[50,-88,-36],[54,-88,-36],[57,-58,-42],[60,24,-50]];
// On phones the two-line label moves around the outside of its bend.
// Turns between label lanes happen at the three lunar crossings.
const mobileGuide=[
  [0,40,-72],[3,130,-55],[6,139,-67],[9,126,-76],
  [11,-36,82],[14,-56,81],[17,-40,84],[19,-108,68],[20,-119,13],[21,-119,-14],
  [23,-97,-68],[27,-64,-68],[29,-85,-68],[31,145,10],[34,139,2],
  [37,119,-9],[39,119,39],[41,61,79],[45,44,80],[48,32,86],
  [50,-64,-135],[53,-86,-126],[56,-95,-89],[59,0,-72],[60,40,-72]
];
function target(i,guide){
  const b=guide.findIndex(v=>v[0]>i);
  const a=guide[b-1],c=guide[b];
  return mix(a,c,smooth((i-a[0])/(c[0]-a[0])));
}
function indexAt(phase){
  const t=wrap(phase)*times[N];
  let low=0,high=N;
  while(low+1<high){const mid=(low+high)>>1;if(times[mid]>t)high=mid;else low=mid;}
  return (low+(t-times[low])/(times[high]-times[low]))/density;
}
function pathAt(project,front) {
  // Close the full stroke under the moon. The foreground pass fades out
  // before either outer bend, keeping its end caps off the visible track.
  let commands='';
  for(let i=0;i<(front?sector:count);i++){
    const [p,b,c,q]=segments[i].map(project);
    // Match the perspective derivatives at the exact 3D endpoints.
    const h=(a,u)=>point({x:a.x+(u.x-a.x)*a.k/u.k,y:a.y+(u.y-a.y)*a.k/u.k});
    if(i===0)commands+='M'+point(p);
    commands+='C'+h(p,b)+' '+h(q,c)+' '+point(q);
  }
  return front?commands:commands+'Z';
}
function pose(t,i,languages,phone=false,project=camera(t)){
  const phase=t/lap+start[grid[languages.length][i]];
  const atTime=indexAt(phase),j=Math.floor(atTime);
  const p=project(surface(atTime)),u=project(surface(atTime-.018)),v=project(surface(atTime+.018));
  const angle=Math.atan2(v.y-u.y,v.x-u.x)*360/tau;
  const scale=p.k*(phone?.84:.61);
  const radial=Math.hypot(p.x,p.y);
  const side=near[j];
  const front=side?1:0;
  const name=labelFor(languages[i].name);
  const label=name+' '+languages[i].pct;
  const width=phone?Math.max(84,name.length*16):label.length*8.5;
  // Only fade at the crossing. The west exit needs a little more room
  // because its label can otherwise meet the car on the outer bend.
  const west=smooth(2-Math.abs(atTime-51));
  const clearance=smooth((radial-radius-(front?6:-8+16*west))/20);
  let [,dx,dy]=target(atTime,phone?mobileGuide:guide);
  const room=s=>Math.hypot(Math.max(0,Math.abs(dx)*s-width/2),Math.max(0,Math.abs(dy)*s-(phone?32:8)));
  if(room(1)<31*scale+6){
    let low=1,high=2;
    for(let k=0;k<11;k++){const mid=(low+high)/2;if(room(mid)<31*scale+6)low=mid;else high=mid}
    dx*=high;dy*=high;
  }
  if(phone){
    dx=Math.max(-360,Math.min(309,p.x+dx))-p.x;
    dy=Math.max(-224,Math.min(201,p.y+dy))-p.y;
  }
  const ly=p.y+dy, lx=p.x+dx;
  const distance=Math.hypot(dx,dy), ux=dx/distance,uy=dy/distance;
  const from=scale*(15+17*Math.abs(ux*Math.cos(angle*tau/360)+uy*Math.sin(angle*tau/360))**3);
  const to=distance-Math.min((width*.5+6)/Math.abs(ux),(phone?37:14)/Math.abs(uy));
  const thread=`M${n(from*ux)} ${n(from*uy)}L${n(Math.max(to,from)*ux)} ${n(Math.max(to,from)*uy)}`;
  // The timing model is speed-capped on this course. Cue the lights on the
  // approach to each outer apex without changing positions or lap timing.
  const bend=wrap(atTime,sector);
  const braking=smooth((bend-15.7)/2.1)*(1-smooth((bend-18.65)/1.35));
  const thrust=.48+.66*smooth(Math.min(bend,sector-bend)/6);
  return {...p,time:t,braking,thrust,angle,scale,front,clearance,radial,ly,lx,width,phase,atTime,thread};
}
const cycle=(steps,cb)=>Array.from({length:steps+1},(_,i)=>cb(i*period/steps));
// SMIL interpolates between keys. Keep the worst sample on each interval
// until every component is within tolerance of its original trajectory.
function compact(data,tolerance){
  const points=data.map(v=>String(v).match(/-?(?:\d*\.)?\d+/g).map(Number));
  const last=data.length-1,keys=[0];
  function split(a,b){
    let error=tolerance,at=-1;
    for(let i=a+1;i<b;i++){
      const f=(i-a)/(b-a);
      for(let j=0;j<points[i].length;j++){
        const diff=Math.abs(points[i][j]-(points[a][j]+f*(points[b][j]-points[a][j])));
        if(diff>error){error=diff;at=i}
      }
    }
    if(at<0)keys.push(b);
    else {split(a,at);split(at,b)}
  }
  split(0,last);
  return {keys,values:keys.map(i=>data[i]).join(';'),times:keys.map(i=>+(i/last).toFixed(6)).join(';')};
}
function anim(attr,data,mode='linear',type='',limit){
  if(!data)return '';
  const node=type?'animateTransform':'animate';
  let values=data.join(';'),timing='';
  // Discrete visibility changes retain their exact switch times. For paths,
  // bound error on every control point, including the ends of each sector.
  if(mode==='discrete'){
    const keys=data.map((_,i)=>i).filter(i=>!i||i===data.length-1||data[i]!==data[i-1]);
    values=keys.map(i=>data[i]).join(';');
    timing=` keyTimes="${keys.map(i=>+(i/(data.length-1)).toFixed(8)).join(';')}"`;
  }else if(limit||data.length>300){
    const tolerance=limit??(attr==='opacity'?.012:type==='scale'?.0015:type==='rotate'?.18:.085);
    const result=compact(data,tolerance);
    if(result.values.length+result.times.length+12<values.length){
      values=result.values;
      timing=` keyTimes="${result.times}"`;
    }
  }
  return `<${node} attributeName="${attr}"${type?' type="'+type+'"':''} values="${values}"${timing} dur="${period}s" calcMode="${mode}" repeatCount="indefinite"/>`;
}
function group(type,p,states,f,children,limit){
  return `<g transform="${type}(${f(p)})">${anim('transform',states&&states.map(f),'linear',type,limit)}${children}</g>`;
}
function alpha(p,states,f,children,mode='linear'){
  return `<g opacity="${f(p)}">${anim('opacity',states&&states.map(f),mode)}${children}</g>`;
}
const defs=`<linearGradient id="slip" gradientUnits="userSpaceOnUse" x1="-60" x2="0" y1="0" y2="0">
    <stop stop-color="#8fc4ef" stop-opacity="0"/><stop offset=".6" stop-color="#abd6fa" stop-opacity=".36"/><stop offset="1" stop-color="#daf1ff" stop-opacity=".86"/>
  </linearGradient>
  <radialGradient id="iceHalo"><stop stop-color="#c1efff"/><stop offset=".26" stop-color="#74c8ff" stop-opacity=".62"/><stop offset=".6" stop-color="#6abaff" stop-opacity=".18"/><stop offset="1" stop-color="#499fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="rimLight">
  <stop stop-color="#cde5ff" stop-opacity=".4"/><stop offset=".55" stop-color="#b7d9ff" stop-opacity=".15"/><stop offset="1" stop-color="#91b6e0" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="light"><stop stop-color="#fff"/><stop offset=".24" stop-color="#e2f2ff" stop-opacity=".55"/><stop offset="1" stop-color="#c0e3ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="fiber" x2=".62" y2="1" x1=".2" y1="0">
    <stop stop-color="#f4f8ff"/><stop offset=".25" stop-color="#a4b0bf"/><stop offset=".52" stop-color="white"/><stop offset=".72" stop-color="#adbcd2"/><stop offset="1" stop-color="#f3f6ff"/>
  </linearGradient>`;
// A single pass on first load. Both layers reference the original animated
// rails, so the light follows the same path even at the lunar crossing.
function ignition(id){
  return [ [94,3,.08], [70,4,.09], [48,5,.10], [32,4,.18], [19,3,.36], [9,2,.94], [2,5,.20], [1,9,.10] ].map(([size,width,opacity])=>`
    <use xlink:href="#${id}" stroke="#bbecff" stroke-linecap="round" stroke-width="${width}" fill="none" stroke-dasharray="${size} 1800" opacity="0">
      <animate attributeName="stroke-dashoffset" from="${size}" to="${size-1580}" dur="2.65s" fill="freeze"/>
      <animate attributeName="opacity" values="0;${opacity};${opacity};0" keyTimes="0;.065;.91;1" dur="2.65s" fill="freeze"/>
    </use>`).join('');
}
function rail(id,front,live){
  const use=(width,stroke,opacity,dash='')=>`<use xlink:href="#${id}" fill="none" stroke="${stroke}" opacity="${opacity}" stroke-width="${width}" ${dash}/>`;
  return `<g stroke-linecap="round" stroke-linejoin="round">
    ${live?'<animate attributeName="opacity" values=".68;.88;1" dur="2.65s" fill="freeze"/>':''}
    ${use(7.8,'#05070c',front?.47:.3)}${use(6.2,'#afc5e5',.048)}
    ${use(3.3,'#d7ebff',.13)}${use(1.64,'url(#fiber)',front?.92:.68)}
    ${use(.6,'white',front?.97:.75)}
  </g>`;
}
// Each split is a pair of ticks outside the rail. Project their centers and
// tangents with the same camera samples as the path, then light on a crossing.
function splits(cars,project,cameras,t,phone){
  return [0,sector,2*sector].map((index,i)=>{
    const locate=c=>{
      const p=c(nodes[index]),q=c(segments[index][1]);
      const angle=Math.atan2(q.y-p.y,q.x-p.x)*360/tau;
      return {...p,angle:angle<-90?angle+360:angle};
    };
    const here=locate(project),frames=cameras&&cameras.map(locate);
    const glow=time=>{
      let strength=0;
      for(const {p} of cars){
        const at=indexAt(p.phase+(time-t)/lap);
        const distance=wrap(at-index+count/2,count)-count/2;
        strength=Math.max(strength,smooth(1-Math.abs(distance-.6)/2.1));
      }
      return n(.24+.76*strength);
    };
    const ticks=`<g transform="scale(${phone?1.32:1})">
      <path d="M-1.5 -10v5M-1.5 5v5M1.5 -8v3M1.5 5v3" stroke="#aacde8" stroke-width="1.15" opacity=".66"/>
      <g opacity="${glow(t)}">${anim('opacity',cameras&&cycle(320,glow))}
        <circle cy="8" r="10" fill="url(#iceHalo)"/><circle cy="-8" r="10" fill="url(#iceHalo)"/>
        <path d="M-1.5 -10v5M-1.5 5v5" stroke="#e0f8ff" stroke-width="1.5"/>
      </g>
    </g>`;
    return `<g id="sector${i+1}">${group('translate',here,frames,point,group('rotate',here,frames,u=>n(u.angle),ticks))}</g>`;
  }).join('');
}
function machine(i,info,phone,p,frames,active){
  if(frames){
    let prev=frames[0].angle;
    for(const frame of frames){
      frame.angle=prev+wrap(frame.angle-prev+180,360)-180;
      prev=frame.angle;
    }
  }
  const name=labelFor(info.name);
  const fit=name.length>5?' textLength="'+(name.length*16)+'" lengthAdjust="spacingAndGlyphs"':'';
  const type=phone?`<g stroke="#000" stroke-width="6" stroke-linejoin="round" paint-order="stroke" text-anchor="middle">
    <text y="-5" font-size="32" font-weight="bold" fill="${active?'#a9ddff':'#f4f8ff'}"${fit}>${xml(name)}</text>
    <text y="26" font-family="Consolas,'Liberation Mono',monospace" font-size="28" fill="#c0d8f1">${xml(info.pct)}</text>
  </g>`:`<g stroke="#010309" stroke-width="4.8" stroke-linejoin="round" paint-order="stroke" font-size="14" font-family="Consolas,'Liberation Mono',monospace" text-anchor="middle">
  <text y="5" font-weight="bold" fill="${active?'#a9ddff':'#f0f4f9'}">${xml(name)}<tspan dx="7" fill="#d1e1f7" font-weight="normal">${xml(info.pct)}</tspan></text></g>`;
  const leader=`<path d="${p.thread}" stroke="#abbccc" stroke-width="${phone?1.8:.87}" opacity=".7">${anim('d',frames&&frames.map(f=>f.thread),'linear','',phone?.52:.3)}</path>`;
  const label=alpha(p,frames,u=>n(u.clearance),leader+group('translate',p,frames,u=>n(u.lx-u.x)+' '+n(u.ly-u.y),type,phone?.35:.18));
  // Trace a short segment of the preceding racing line in rear-wing space.
  const wakePath=u=>{
    const past=camera(u.time)(surface(indexAt(u.phase-.031)));
    const a=u.angle*tau/360;
    const lateral=(-(past.x-u.x)*Math.sin(a)+(past.y-u.y)*Math.cos(a))/u.scale;
    return 'M0 0Q-32 0 -60 '+n(17*Math.tanh(lateral/22));
  };
  const filament=`<path id="wake${i}" d="${wakePath(p)}" stroke="url(#slip)" fill="none" stroke-width="1.45">${anim('d',frames&&frames.map(wakePath),'linear','',.42)}</path>`;
  const trace=group('scale',p,frames,u=>n(u.thrust)+' 1',
    `<defs>${filament}</defs><use xlink:href="#wake${i}" y="-7.6"/><use xlink:href="#wake${i}" y="7.6"/>`);
  const brake=alpha(p,frames,u=>n(u.braking),`<ellipse cx="-29" rx="22" ry="18" fill="url(#iceHalo)"/>
    <path d="M-29 -10v5M-29 5v5" stroke="white" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="-30" r="7" fill="url(#light)"/>`);
  const aura=active?`<g id="activeLanguage"><ellipse rx="68" ry="41" fill="url(#iceHalo)" opacity=".68"/>
    <ellipse cx="-18" rx="40" ry="24" fill="url(#iceHalo)" opacity=".54"/></g>`:'';
  const body=`${aura}<g transform="translate(-28 0)">${trace}</g><ellipse rx="36" ry="16" fill="#020307" opacity=".65"/>${car(i)}${brake}
    <circle cx="-30" r="7" fill="url(#light)"/><circle cx="-30" r="1.5" fill="#fff"/>`;
  return {
    body:group('translate',p,frames,point,group('rotate',p,frames,u=>n(u.angle),
      group('scale',p,frames,u=>+u.scale.toFixed(4),body))),
    label:`<g id="label${i}">${group('translate',p,frames,point,label,phone?.32:.16)}</g>`
  };
}
function scene(ranked,phone,t=0,live=false,activeLanguage){
  const languages=ranked.slice(0,start.length);
  const project=camera(t),d=drift(t);
  const cameras=live?cycle(78,camera):null, drifts=live?cycle(78,drift):null;
  // Both rails share identical camera keys so their common arc never separates.
  const railKeys=live?compact(cameras.map(c=>pathAt(c,false)),phone?.4:.18):null;
  const paths=['far','near'].map((id,i)=>{
    const f=c=>pathAt(c,!!i);
    const frames=live&&(i?railKeys.keys.map(k=>f(cameras[k])).join(';'):railKeys.values);
    const motion=live?`<animate attributeName="d" values="${frames}" keyTimes="${railKeys.times}" dur="${period}s" calcMode="linear" repeatCount="indefinite"/>`:'';
    return `<path id="${id}" d="${f(project)}">${motion}</path>`;
  }).join('');
  const states=live?cycle(880,z=>({z,project:camera(z)})):null;
  const cars=languages.map((info,i)=>{
    const p=pose(t,i,languages,phone,project);
    const frames=states&&states.map(s=>pose(s.z,i,languages,phone,s.project));
    const artwork=machine(i,info,phone,p,frames,info.name===activeLanguage);
    return {p,frames,markup:`<g id="car${i}">${artwork.body}</g>`,label:artwork.label};
  });
  const layer=front=>cars.map(({p,frames},i)=>alpha(p,frames,u=>front?u.front:1-u.front,`<use xlink:href="#car${i}"/>`,'discrete')).join('');
  const sphere=moon(radius,live,phone);
  const content=`<defs>${defs}${paths}${cars.map(c=>c.markup).join('')}
    <radialGradient id="depth"><stop offset=".49" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
    <mask id="crossing" maskUnits="userSpaceOnUse" x="-145" y="-145" width="290" height="290">
      <circle r="145" fill="url(#depth)"/>
    </mask></defs>
    <circle cx="-21" cy="-15" r="87" fill="url(#rimLight)" opacity=".57"/>
    <circle cx="-27" cy="-19" r="52" fill="url(#rimLight)" opacity=".52"/>
    ${rail('far',false,live)}${live?ignition('far'):''}${splits(cars,project,cameras,t,phone)}${layer(false)}${sphere}
    <path d="M-48 8A49 49 0 0 1 8 -48" fill="none" stroke="#e1f1ff" stroke-width=".95" opacity=".54"/>
    <circle cx="-35" cy="-34" r="6.5" fill="url(#light)" opacity=".38"/>
    <g mask="url(#crossing)">${rail('near',true,live)}${live?ignition('near'):''}</g>${layer(true)}${cars.map(c=>c.label).join('')}`;
  return group('translate',d,drifts,point,group('scale',d,drifts,p=>+p.k.toFixed(5),content));
}
module.exports={scene,pose,drift,lap,period,radius,camera,course,nodes,segments,near,labelFor,capacity:start.length};
