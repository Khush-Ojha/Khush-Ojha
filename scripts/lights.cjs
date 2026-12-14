'use strict';
const {lap,period}=require('./circuit.cjs');
const tau=Math.PI*2,n=x=>+x.toFixed(2);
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
// Short, separated passes in the empty margins of the sky. Translation
// and light use identical samples to prevent a jump at the loop boundary.
function shootingStar(sample,x,y,dx,dy,start,len){
  const u=t=>Math.max(0,Math.min(1,(t-start)/len));
  const angle=n(Math.atan2(dy,dx)*360/tau);
  const body=`<g transform="rotate(${angle})">
    <path d="M-84 0L0 -.64V.64Z" fill="url(#beam)"/>
    <path d="M-53 0L0 -1.7V1.7Z" fill="url(#beam)" opacity=".22"/>
    <circle r="8.2" fill="url(#spark)"/><circle r="1.06" fill="#f3faff"/></g>`;
  return sample('opacity',t=>n(.83*Math.sin(Math.PI*u(t))**1.35),
    sample('translate',t=>n(x+dx*u(t))+' '+n(y+dy*u(t)),body,320,period),320,period);
}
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
    shootingStar(sample,879,62,-190,83,4.65,1.58)+
    shootingStar(sample,272,148,-162,88,21.2,1.32)+
    shootingStar(sample,902,398,-149,68,34.7,1.22);
}

const lights=(t,live)=>distantLight(animator(((t%period)+period)%period,live));
module.exports={lights};
