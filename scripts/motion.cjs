'use strict';
// All times use the same 20 s lap as the circuit. Each SVG also plays on its own.
const {lap}=require('./circuit.cjs');
const num=v=>+v.toFixed(5);
const defs=`<defs>
  <radialGradient id="moonlight"><stop stop-color="#f6fcff" stop-opacity="1"/><stop offset=".07" stop-color="#dbeeff" stop-opacity=".85"/><stop offset=".25" stop-color="#b0d6ff" stop-opacity=".34"/><stop offset=".56" stop-color="#88b5ec" stop-opacity=".12"/><stop offset="1" stop-color="#6999cc" stop-opacity="0"/></radialGradient>
  <linearGradient id="silver"><stop stop-color="#9bc4fa" stop-opacity="0"/><stop offset=".6" stop-color="#aed4ff" stop-opacity=".4"/><stop offset="1" stop-color="#f2faff" stop-opacity=".98"/></linearGradient>
</defs>`;
const header={
  driver:[1.25,3.95],featured:[4.55,6.25],highlights:[9.15,10.32],specs:[11.3,13.1],history:[13.7,16.4]
};
const sum=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const flare=(r,stretch=1)=>`<ellipse rx="${r*stretch}" ry="${r}" fill="url(#moonlight)"/><circle r="1.36" fill="#f7fbff"/>`;

function timing(time){
  const live=time===undefined;
  function animate(type,keys,body){
    const move=type==='translate',attr=move?'transform':'opacity';
    const steps=keys.slice();
    if(steps[0][0]>0)steps.unshift([0,...steps[0].slice(1)]);
    if(steps.at(-1)[0]<lap)steps.push([lap,...steps.at(-1).slice(1)]);
    const values=steps.map(s=>s.slice(1).map(num).join(' '));
    const times=steps.map(s=>num(s[0]/lap));
    let value=values[0],motion='';
    if(live){
      const tag=move?'animateTransform':'animate';
      motion=`<${tag} attributeName="${attr}"${move?' type="translate"':''} dur="${lap}s" values="${values.join(';')}" keyTimes="${times.join(';')}" calcMode="linear" repeatCount="indefinite"/>`;
    }else{
      const t=(time%lap+lap)%lap;
      const j=steps.findIndex(s=>s[0]>t),a=steps[j-1],b=steps[j];
      const k=(t-a[0])/(b[0]-a[0]);
      value=a.slice(1).map((v,i)=>num(v+(b[i+1]-v)*k)).join(' ');
    }
    return `<g ${attr}="${move?'translate('+value+')':value}">${motion}${body}</g>`;
  }
  const fade=(a,b,v,body)=>animate('opacity',[[a,0],[a+.17*(b-a),v],[a+.77*(b-a),v],[b,0]],body);
  const blink=(t,body,peak=.8,spread=.45)=>animate('opacity',[[t-spread,0],[t-spread*.3,peak*.7],[t,peak],[t+spread*.35,peak*.62],[t+spread,0]],body);
  function sweep(name,x1,x2,y,a,b,level=1){
    const sign=x2>x1?1:-1,len=Math.abs(x2-x1);
    const tail=Math.min(108,len*.39);
    const start=Math.min(x1,x2);
    const mark=`<g transform="scale(${sign} 1)"><path d="M${-tail} 0 L0 -.82V.82Z" fill="url(#silver)"/>
      <ellipse rx="38" ry="3" fill="url(#moonlight)" opacity=".52"/>${flare(9,1.3)}</g>`;
    const travel=animate('translate',[[a,x1,y],[a+.2*(b-a),x1+sign*len*.13,y],[b-.2*(b-a),x2-sign*len*.14,y],[b,x2,y]],mark);
    return `<defs><clipPath id="${name}"><rect x="${start-3}" y="${y-12}" width="${len+6}" height="24"/></clipPath></defs>
    <g clip-path="url(#${name})">${fade(a,b,level,travel)}</g>`;
  }
  return {animate,fade,blink,sweep};
}
function illuminate(id,phone,svg,time){
  const {animate,fade,blink,sweep}=timing(time);
  const w=phone?420:840, x=phone?24:28;
  let accents='';
  if(id==='circuit'){
    // Light grazing the lower-left horizon. Coordinates follow the fixed star map.
    const crest=[[0,126,440],[.26,147,453],[.56,168,468],[.85,189,483],[1.13,208,501],[1.47,227,518],[1.77,241,531]];
    const spark=animate('translate',crest,`<g transform="rotate(36)">
      <ellipse rx="44" ry="9" fill="url(#moonlight)"/>${flare(23)}
      <path d="M-50 0L0 -.8L50 0L0 .8ZM0 -11L.6 0L0 11L-.6 0Z" fill="#ecf6ff" opacity=".72"/></g>`);
    accents=`<g transform="translate(0 ${phone?38:-29}) scale(${phone?.42:1})">${fade(0,1.77,.68,spark)}</g>`;
  }
  if(header[id]){
    const [a,b]=header[id];
    const line=svg.match(/<path d="M([\d.]+) ([\d.]+)H([\d.]+)" stroke="#26313c"/);
    if(!line)throw Error('Missing rule in '+id);
    const [,start,y,end]=line.map(Number);
    // Three small highlights walk across the slashes, then join the heading rule.
    accents+=sum(3,i=>blink(a+.105*i,`<g transform="translate(${x+3+6*i} ${y-5.5}) skewX(-22)">
      <rect width="3.8" height="10" fill="#fff"/>
      <ellipse cx="1.9" cy="5" rx="8" ry="12" fill="url(#moonlight)"/></g>`,.94,.36));
    accents+=sweep('edgeLight',start,end,y,a+.18,b,.76);
    accents+=blink(b-.1,`<g transform="translate(${end} ${y})">${flare(8)}</g>`,.68,.43);
  }
  if(id==='driver'){
    // Project a tiny moving glint onto the existing tilted ellipse. The portrait
    // is painted last, naturally hiding the portion that passes behind it.
    const orbit=Array.from({length:97},(_,i)=>{
      const a=2*Math.PI*i/96+2.596;
      return [lap*i/96,98*Math.cos(a),25*Math.sin(a)];
    });
    const satellite=animate('translate',orbit,`<circle r="14" fill="url(#mist)"/><circle r="2" fill="#f1f6ff"/>`);
    const anchor=/<circle cx="-84" cy="12.88" r="13" fill="url\(#mist\)"\/>\s*<circle cx="-84" cy="12.88" r="2.1" fill="#f1f6ff"\/>/;
    if(!anchor.test(svg))throw Error('Missing avatar orbit');
    svg=svg.replace(anchor,satellite);
  }
  if(id==='pit'){
    const y=phone?23:26;
    const inner='<path d="M-4 -4Q-7.7 0 -4 4M4 -4Q7.7 0 4 4"/>';
    const outer='<path d="M-7 -7Q-13.2 0 -7 7M7 -7Q13.2 0 7 7"/>';
    const radio=sum(4,i=>{
      const t=4.05+i*5;
      return blink(t,'<circle r="17" fill="url(#moonlight)" stroke="none"/>',.6,.72)+
        blink(t+.13,inner,.85,.43)+blink(t+.32,outer,.96,.43);
    });
    accents+='<g transform="translate('+(x+10)+' '+y+')" stroke="#d7f4ff" stroke-width="1.5" fill="none" stroke-linecap="round">'+radio+'</g>';
  }
  if(id.startsWith('highlight-')){
    const n=Number(id.slice(10)),y=phone?20:20;
    const flash='<ellipse cx="'+(x+8)+'" cy="'+y+'" rx="21" ry="13" fill="url(#moonlight)"/>';
    accents+=blink(9.96+n*.42,flash,.45,.72);
  }
  if(id==='specs'){
    const icons=[...svg.matchAll(/<path transform="translate\(([\d.]+) ([\d.]+)\) scale\(\.75\)" d="([^"]+)"/g)];
    icons.forEach(([,sx,sy,d],i)=>{
      const t=12.05+1.58*(i+.5)/icons.length;
      accents+=blink(t,`<g transform="translate(${sx} ${sy}) scale(.75)">
        <circle cx="12" cy="12" r="24" fill="url(#moonlight)" opacity=".48"/>
        <path d="${d}" stroke="#8ddaff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,.86,.51);
    });
  }
  if(id.startsWith('project-')){
    const i=Number(id.slice(8))-1;
    const t=6.05+i*.77;
    // Keep the accent outside the copy and inside the existing artwork.
    const glow=blink(t+.64,'<circle r="84" fill="url(#moonlight)" opacity=".32"/>',.78,.95);
    svg=svg.replace('<circle r="90" fill="url(#mist)"',glow+'<circle r="90" fill="url(#mist)"');
    const edge=phone?24:26;
    accents+=sweep('buildLight',edge,420-edge,.5,t,t+1.23,.57);
    accents+=blink(t+1.04,`<g transform="translate(${420-edge-5} 23)"><circle r="13" fill="url(#moonlight)" opacity=".47"/><path d="M-5 5l9 -9m-8 0h8v8" stroke="white" stroke-width="1.4" fill="none"/></g>`,.87,.52);
  }
  if(id==='history'){
    // A narrow band crosses the calendar once without lighting up empty days.
    const cells=[...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="([\d.]+)" fill="[^"]+"><title>[^<]+ · ([1-9]\d*)<\/title>/g)];
    const scan=animate('translate',[[14.1,x-18,0],[17.2,w-x+18,0]],
      `<rect x="-48" y="68" width="48" height="${phone?52:80}" fill="url(#silver)"/>`);
    const mask=cells.map(([,cx,cy,width,height,r])=>`<rect x="${cx}" y="${cy}" width="${width}" height="${height}" rx="${r}"/>`).join('');
    accents+=`<defs><clipPath id="activity">${mask}</clipPath></defs>
      <g clip-path="url(#activity)">${fade(14.1,17.2,.63,scan)}</g>`;
    accents+=sweep('scan',x,w-x,phone?124:151,14.1,17.2,.65);
  }
  if(id==='behind'){
    accents+=sweep('finish',w-x-26,x+208,26.5,16.9,18.87,.93);
    accents+=blink(18.93,`<ellipse cx="${x+12}" cy="26" rx="33" ry="18" fill="url(#moonlight)"/>`,.77,.87);
  }
  if(!accents)return svg;
  return svg.replace('<defs>',defs+'<defs>').replace('</g></svg>',accents+'</g></svg>');
}
module.exports={illuminate,lap,header};
