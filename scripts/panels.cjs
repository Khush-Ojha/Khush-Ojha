'use strict';
const {summary,xml}=require('./stats.cjs');
const {illustration}=require('./illustrations.cjs');
const {readLinks}=require('./contacts.cjs');
const {lights:starLight}=require('./lights.cjs');
const copy=new Map([
  ['A program that translates a human-readable domain name (like google.com) into an IP address',
    'Follows DNS referrals and aliases by parsing UDP replies in Go.'],
  ['Type-safe ORM with automatic static inference',
    'Infers TypeScript types from a schema and rejects invalid records at runtime.'],
  ['A Persistent, Thread-Safe In-Memory Key-Value Store',
    'Expires keys and replays an append-only log on restart.'],
  ['Go-LoadBalancer: A High-Performance HTTP Load Balancer',
    'Routes HTTP requests across healthy servers using round robin.']
]);
const names=new Map([['DNS-Resolver','DNS Resolver'],['Mini-ORM','Mini ORM'],['Go-Key-Value','Go Key-Value Store'],['Load-Balancer','Load Balancer']]);
const display=repo=>names.get(repo.name)||repo.name;
function description(repo){
  return copy.get(repo.description)||repo.description||'Open the repository on GitHub.';
}
function createPanels(profile,face,sky,settings=require('./profile.cjs').settings){
const {languages,featured,activity}=summary(profile);
const links=readLinks(profile);
const sans="'Segoe UI',Arial,sans-serif", mono="Consolas,'Liberation Mono',monospace";
const ink='#edf1f6',ice='#b6cee7',soft='#c1c9d3',muted='#98a9bf';
const {role:defaultRole,roleMark}=require('./driver-lettering.cjs');
const role=settings.role||defaultRole;
const intro=settings.intro||profile.bio;
// A change to GitHub pins restores their exact order.
if(profile.pinned.join('/')==='DNS-Resolver/Mini-ORM/Go-Key-Value/Load-Balancer/Server-Go'&&featured[3]?.name==='Load-Balancer')
  featured.splice(1,0,featured.pop());
const availability='Open to internships & full-time roles';
const base='https://github.com/'+profile.login;
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const say=(x,y,s,size=16,color=ink,extra='')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" ${extra}>${xml(s)}</text>`;
const tag=(x,y,s,extra='')=>say(x,y,s,12,ice,`font-family="${mono}" font-weight="bold" letter-spacing="1.45" ${extra}`);
const detail=(x,y,s,size=12.5,color=muted,extra='')=>say(x,y,s,size,color,`font-family="${mono}" ${extra}`);
const arrow=(x,y)=>`<path d="M${x} ${y}l9 -9m-8 0h8v8" fill="none" stroke="${ice}" stroke-linecap="round" stroke-width="1.4"/>`;
const def=`<radialGradient id="mist"><stop stop-color="#accdf0" stop-opacity=".47"/><stop offset=".43" stop-color="#92b9e3" stop-opacity=".175"/><stop offset="1" stop-color="#7c9dc3" stop-opacity="0"/></radialGradient>
  <linearGradient id="night" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#090e17"/><stop offset="1" stop-color="#03060b"/></linearGradient>
  <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#03060b" stop-opacity="0"/><stop offset="1" stop-color="#03060b"/></linearGradient>`;
function stars(w,h,seed,visible){
  let n=seed*9871+31;
  const random=()=> (n=Math.imul(n,1664525)+1013904223>>>0)/4294967296;
  return `<g fill="#d7e2ef">`+many(Math.round(w*h/1960),()=>{
    const x=~~(random()*w),y=~~(random()*h),r=(.25+.96*random()**2).toFixed(2);
    const alpha=(.12+.64*random()**2).toFixed(2);
    if(visible&&!visible(x,y))return '';
    return `<circle cx="${x}" cy="${y}" r="${r}" opacity="${alpha}"/>`;
  })+'</g>';
}
function svg(w,h,title,contents,seed,mode='full'){
  const r=16;
  let shape=`<rect width="${w}" height="${h}" rx="${r}"/>`;
  if(mode==='top')shape=`<rect width="${w}" height="${h+r}" rx="${r}"/>`;
  if(mode==='left'||mode==='right'||mode==='middle')
    shape=`<rect x="${mode==='left'?0:-r}" y="-${r}" width="${w+(mode==='middle'?2*r:r)}" height="${h+r}" rx="${r}"/>`;
  const bg=mode==='scene'?'':`<rect width="${w}" height="${h}" fill="#000"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xml(title)}">
    <defs><clipPath id="edge">${shape}</clipPath>${mode==='scene'?def:def.split('<linearGradient')[0]}</defs>
    <g clip-path="url(#edge)" font-family="${sans}">${bg}${seed?stars(w,h,seed):''}${contents}</g></svg>`;
}
function checker(x,y){
  return `<g transform="translate(${x+3} ${y-10}) skewX(-13)" fill="${ice}">${many(15,i=>{
    const x=i%5,y=~~(i/5);
    return (x+y)%2?'':`<rect x="${x*3.7}" y="${y*3.7}" width="3.7" height="3.7"/>`;
  })}</g>`;
}
const describe=rows=>'Top languages in my public projects by code size. '+rows.map(l=>l.name+' '+l.pct).join(', ')+'.';
const heroTitle=describe(languages);
const orbit=require('./circuit.cjs');
function dimensions(phone){
  return phone?{w:420,h:303,x:210,y:135,k:.53}:{w:1000,h:532,x:510,y:283,k:1};
}
function hero(phone=false,t=0,animate=true,part='all',ranked=languages) {
  const grid=ranked.slice(0,orbit.capacity);
  const {w,h,x,y,k}=dimensions(phone);
  const lights=starLight(t,animate);
  const bottom=phone?grid.map((l,i)=>{
    const xx=20+(i+.5)*(w-40)/grid.length;
    const name=orbit.labelFor(l.name);
    return detail(xx,h-36,name,Math.min(13.5,112/name.length),ink,'text-anchor="middle"')+
      detail(xx,h-18,l.pct,14.5,ice,'text-anchor="middle"');
  }).join(''):'';
  return svg(w,h,describe(grid),`
    <defs>
      <radialGradient id="spark"><stop stop-color="#fff"/><stop offset=".08" stop-color="#eff7ff" stop-opacity=".76"/><stop offset=".18" stop-color="#e1ecff" stop-opacity=".37"/><stop offset=".45" stop-color="#cfdeff" stop-opacity=".083"/><stop offset="1" stop-color="#c1d4ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="beam"><stop stop-color="#e2eeff" stop-opacity="0"/><stop offset=".72" stop-color="#e2eeff" stop-opacity=".38"/><stop offset="1" stop-color="white" stop-opacity=".96"/></linearGradient>
    </defs>
    ${part==='motion'?'':`<rect width="${w}" height="${h}" fill="#000"/>
    <g transform="translate(0 ${phone?0:-29}) scale(${w/1000})">
      <image width="1000" height="590" xlink:href="data:image/png;base64,${sky}"/>
    </g>`}
    ${part==='sky'?'':`<g transform="translate(0 ${phone?0:-29}) scale(${w/1000})">${lights}</g>
    <g transform="translate(${x} ${y}) scale(${k})">${orbit.scene(grid,phone,t,animate)}</g>`}
    ${part==='motion'?'':tag(phone?22:32,phone?26:36,'PUBLIC CODE BY LANGUAGE')}
    ${bottom}`,0,'scene');
}
function lines(str,width,max=3){
  const parts=[''];
  for (const word of str.trim().split(/\s+/)){
    if(parts.at(-1)&&parts.at(-1).length+1+word.length>width)parts.push(word);
    else parts[parts.length-1]=(parts.at(-1)+' '+word).trim();
  }
  if(parts.length>max)parts.splice(max-1,Infinity,parts.slice(max-1).join(' '));
  return parts.map(l=>l.length>width?l.slice(0,width-1)+'…':l);
}
function avatarMark(x,y,r){
  const k=r/52;
  return `<defs>
      <clipPath id="driver"><circle r="52"/></clipPath>
      <linearGradient id="rim" x2=".36" y2="1"><stop stop-color="#f6fbff"/><stop offset=".57" stop-color="#8c9daf"/><stop offset="1" stop-color="#35424e"/></linearGradient>
      <linearGradient id="orbit"><stop stop-color="#d4e6ff"/><stop offset=".4" stop-color="#7387a4" stop-opacity=".25"/><stop offset="1" stop-color="#c8dbf3"/></linearGradient>
    </defs>
    <g transform="translate(${x} ${y}) scale(${k})">
      <circle r="102" fill="url(#mist)" opacity=".32"/>
      <g transform="rotate(-25)">
        <ellipse rx="98" ry="25" stroke="url(#orbit)" stroke-width="1.1" fill="none" opacity=".59"/>
        <circle cx="-84" cy="12.88" r="13" fill="url(#mist)"/>
        <circle cx="-84" cy="12.88" r="2.1" fill="#f1f6ff"/>
        <circle cx="93" cy="-7.88" r="1.4" fill="#d2e0f4"/>
      </g>
      <circle r="57.5" stroke="#a6bdd5" stroke-width=".6" opacity=".39" fill="#000"/>
      <image x="-52" y="-52" width="104" height="104" clip-path="url(#driver)" xlink:href="${face}"/>
      <circle r="52" fill="none" stroke="url(#rim)" stroke-width="1.7"/>
    </g>`;
}
const bioTitle=[role+'.',intro,availability+'.'].filter(Boolean).join(' ');
function driverLines(text,phone){
  if(!text)return [];
  const limit=phone?39:65;
  const rows=lines(text,limit,5);
  if(rows.length!==2)return rows;
  // Balance two short lines, favoring punctuation and the start of a phrase.
  const line=rows.join(' ');
  let best=Infinity,result=rows;
  for(const {index} of line.matchAll(/ /g)){
    const before=line.slice(0,index),after=line.slice(index+1);
    if(Math.max(before.length,after.length)>limit)continue;
    const score=Math.abs(before.length-after.length)-(/[,!.?]$/.test(before)?24:/^(of|by|with|from|and) /.test(after)?12:0);
    if(score<best){best=score;result=[before,after]}
  }
  return result;
}
function bio(phone){
  const w=phone?420:840,x=phone?24:28;
  const body=driverLines(intro,phone);
  const y=phone?129:114;
  const status=y+body.length*23+10,h=status+(phone?23:26);
  // Leave clear space around the heading, body copy and availability line.
  const sky=stars(w,h,26,(sx,sy)=>{
    if(sx<x-8||sy<13||sy>status+9)return true;
    if(sy<40)return sx>180;
    if(sy<y-21)return sx>(phone?307:600);
    return sx>(phone?373:594);
  });
  const heading=role===defaultRole?roleMark(x,phone):lines(role,phone?19:35,2).map((row,i)=>
    say(x,(phone?66:64)+i*28,row,Math.min(phone?21:25,(phone?275:555)/(.88*row.length)),ink,'font-weight="bold"')).join('');
  return svg(w,h,bioTitle,`
    ${sky}
    ${checker(x,phone?30:33)}${tag(x+31,phone?30:33,'DRIVER PROFILE')}
    ${heading}
    ${body.map((s,i)=>say(x,y+i*23,s,phone?17:18,soft)).join('')}
    <circle cx="${x+4}" cy="${status-4.5}" r="10" fill="url(#mist)" opacity=".8"/>
    <circle cx="${x+4}" cy="${status-4.5}" r="3.1" fill="#d9ebfb"/>
    ${detail(x+18,status,availability,phone?14.2:14.5,ice)}
    ${avatarMark(phone?352:717,phone?62:87,phone?31:52)}
  `,0,'top');
}
const icons=[
  'M4 1h8l5 5v13H3V1h1Zm8 0v6h5M7 10h6m-6 4h6',
  'M1 4h18v12H1ZM1 4l9 7 9-7',
  'M10 1a9 9 0 1 0 .01 0M10 1c-5 0-5 18 0 18S15 1 10 1M1 10h18',
  'M2 2h4.8L18 18h-4.8ZM2 18l6.6-7.5M11.4 9.5 18 2'
];
function contact(c,phone){
  const i=c.index,w=phone?105:210,h=phone?70:55;
  const name=c.name==='X'?c.handle:c.name;
  const title=(c.name==='X'?'X '+c.handle:c.name)+(c.href?'':' (preview)');
  const size=phone?Math.min(14.5,147/name.length):Math.min(15,260/name.length);
  const labelWidth=name.length*size*.57;
  const start=Math.round((w-labelWidth-26-(c.href?20:0))/2);
  const pos=phone?'translate(43.5 13) scale(.9)':`translate(${start} 19) scale(.86)`;
  const pad=phone?24:28;
  return svg(w,h,title,`
    <path d="M${i===0?pad:0} .5H${i===3?w-pad:w}" stroke="#202934"/>
    <path d="${icons[i]}" transform="${pos}" fill="none" stroke="${ice}" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"/>
    ${detail(phone?w/2:start+26,phone?52:32.5,name,size,ink,phone?'text-anchor="middle"':'')}
    ${c.href&&!phone?arrow(start+26+labelWidth+10,32):''}`,0,i===0?'left':i===3?'right':'middle');
}
function card(repo,i){
  const lang=repo.language||'Project';
  const text=description(repo),rows=lines(text,34,3);
  const label=display(repo);
  const name=label.length>25?label.slice(0,24)+'…':label;
  return svg(418,166,repo.name+' · '+lang+' · '+text,`
    <defs><linearGradient id="cut"><stop offset=".54" stop-color="#000" stop-opacity="0"/><stop offset=".94" stop-color="white"/></linearGradient>
      <mask id="edgeArt"><rect width="418" height="166" fill="url(#cut)"/></mask></defs>
    <g mask="url(#edgeArt)" opacity=".86" transform="translate(4 -6)">${illustration(i)}</g>
    ${tag(26,32,'P0'+(i+1)+'  /  '+lang.toUpperCase())}
    ${say(25,69,name,name.length>18?18:23,ink,'font-weight="700" letter-spacing="-.52"')}
    ${rows.map((row,j)=>say(26,98+j*20,row,15,soft)).join('')}
    <circle cx="386" cy="28" r="11" fill="#000"/>
    ${arrow(381,33)}`,i+8);
}

const specsTitle='Engine specifications. '+settings.skills.map(g=>g.name+' — '+g.items.join(', ')).join('. ');
const glyphs={
  Languages:'M7 6L1 12L7 18M17 6L23 12L17 18M14 3L10 21',
  Networking:'M9 2H15V8H9ZM2 16H8V22H2ZM16 16H22V22H16ZM12 8V12M5 16V12H19V16',
  Tooling:'M3 5H21V20H3ZM7 10L10 13L7 16M13 16H17',
  Testing:'M3 12L9 18L21 5M21 12V21H3V3H14'
};
function specs(phone){
  const w=phone?420:840,x=phone?24:28,cols=phone?1:2;
  let y=44,body='';
  for(let j=0;j<settings.skills.length;j+=cols){
    const group=settings.skills.slice(j,j+cols);
    let depth=1;
    group.forEach(({name,items},i)=>{
      const left=x+i*400;
      const stacked=name.length>11;
      const limit=stacked?35:30,rows=[];
      for(const item of items){
        const joined=rows.length?rows.at(-1)+' · '+item:'';
        if(joined&&joined.length<=limit)rows[rows.length-1]=joined;
        else rows.push(...lines(item,limit));
      }
      depth=Math.max(depth,rows.length+Number(stacked));
      const icon=glyphs[name]||'M3 12L12 3L21 12L12 21Z';
      body+=`<path d="M${left} ${y}h${phone?372:382}" stroke="#222c37"/>
        <path transform="translate(${left+1} ${y+14}) scale(.75)" d="${icon}" fill="none" stroke="${ice}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>`+
        detail(left+30,y+27,name.toUpperCase(),12,muted,'letter-spacing=".8"')+
        rows.map((row,k)=>say(left+(stacked?30:132),y+28+(k+Number(stacked))*20,row,16,ink)).join('');
    });
    y+=46+(depth-1)*20;
  }
  return svg(w,y+6,specsTitle,checker(x,28)+tag(x+31,28,'ENGINE SPECIFICATIONS')+body,44);
}
function section(phone,footer=false){
  const w=phone?420:840,x=phone?24:28,label=footer?'BEHIND THE CIRCUIT':'FEATURED BUILDS';
  return svg(w,52,label,checker(x,31)+tag(x+31,31,label)+
    `<path d="M${x+(footer?204:180)} 27H${w-x-28}" stroke="#28323d"/>`+
    (footer?arrow(w-x-10,31):detail(w-x,31,String(featured.length).padStart(2,'0'),13,ice,'text-anchor="end"')),41);
}
function history(phone){
  const {days,total,active,longest,streak}=activity;
  const w=phone?420:840,h=phone?140:195,left=phone?24:28;
  const start=new Date(days[0].date).getUTCDay();
  const dx=(w-2*left)/53, side=dx*.78;
  const heat=days.map(({count,date},i)=>{
    const x=left+Math.floor((i+start)/7)*dx,y=51+((i+start)%7)*dx;
    const intensity=count===0?0:count===1?1:count<4?2:count<7?3:4;
    const color=['#141b25','#354455','#60768e','#a0b6ca','#eaf6ff'][intensity];
    return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${side.toFixed(2)}" height="${side.toFixed(2)}" rx="${phone?.8:2}" fill="${color}"><title>${date} · ${count}</title></rect>`;
  }).join('');
  const facts=phone?total+' contributions · '+active+' active days':total+' contributions    /    '+active+' active days    /    '+streak+'d current streak    /    '+longest+'d longest streak';
  return svg(w,h,facts,tag(left,32,'RACE HISTORY')+detail(w-left-20,32,'365 DAYS',12,ice,'text-anchor="end"')+
    arrow(w-left-9,32)+heat+detail(left,h-21,facts,phone?13:14,soft,'xml:space="preserve"'),71);
}
return {specs,specsTitle,section,links,profile,base,featured,languages,dimensions,hero,heroTitle,bio,bioTitle,contact,card,history,activity};
}
module.exports={createPanels,description,display};
