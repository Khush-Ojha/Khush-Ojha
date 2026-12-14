'use strict';
const {summary,xml}=require('./stats.cjs');
const {illustration}=require('./illustrations.cjs');
const {readLinks}=require('./contacts.cjs');
const {lights:starLight}=require('./lights.cjs');
const {ruler,ticks,dust}=require('./space.cjs');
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
function svg(w,h,title,contents,seed,mode='full'){
  const shape=mode==='scene'?`<rect width="${w}" height="${h+15}" rx="15"/>`:
    mode==='bottom'?`<rect y="-15" width="${w}" height="${h+15}" rx="15"/>`:
    `<rect width="${w}" height="${h}"/>`;
  const bg=mode==='scene'?'':`<rect width="${w}" height="${h}" fill="#000"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xml(title)}">
    <defs><clipPath id="edge">${shape}</clipPath>${mode==='scene'?def:def.split('<linearGradient')[0]}</defs>
    <g clip-path="url(#edge)" font-family="${sans}">${bg}${seed?dust(w,h,seed):''}${contents}</g></svg>`;
}
function checker(x,y){
  return `<g transform="translate(${x+3} ${y-10}) skewX(-13)" fill="${ice}">${many(15,i=>{
    const x=i%5,y=~~(i/5);
    return (x+y)%2?'':`<rect x="${x*3.7}" y="${y*3.7}" width="3.7" height="3.7"/>`;
  })}</g>`;
}
function heading(x,y,w,name,tail=''){
  const right=w-x;
  return ticks(x,y)+tag(x+30,y,name)+ruler(x+50+name.length*8.7,y-4.5,right-(tail?112:0))+
    (tail?detail(right-22,y,tail,12,ice,'text-anchor="end"')+arrow(right-10,y):'');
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
      <linearGradient id="fadeOut" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient>
      <radialGradient id="spark"><stop stop-color="#fff"/><stop offset=".08" stop-color="#eff7ff" stop-opacity=".76"/><stop offset=".18" stop-color="#e1ecff" stop-opacity=".37"/><stop offset=".45" stop-color="#cfdeff" stop-opacity=".083"/><stop offset="1" stop-color="#c1d4ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="beam"><stop stop-color="#e2eeff" stop-opacity="0"/><stop offset=".72" stop-color="#e2eeff" stop-opacity=".38"/><stop offset="1" stop-color="white" stop-opacity=".96"/></linearGradient>
    </defs>
    ${part==='motion'?'':`<rect width="${w}" height="${h}" fill="#000"/>
    <g transform="translate(0 ${phone?0:-29}) scale(${w/1000})">
      <image width="1000" height="590" xlink:href="data:image/png;base64,${sky}"/>
    </g>
    <rect y="${phone?196:h-91}" width="${w}" height="${phone?53:92}" fill="url(#fadeOut)"/>
    ${dust(w,phone?246:h,719,animate)}`}
    ${part==='sky'?'':`<g transform="translate(0 ${phone?0:-29}) scale(${w/1000})">${lights}</g>
    <g transform="translate(${x} ${y}) scale(${k})">${orbit.scene(grid,phone,t,animate)}</g>`}
    ${part==='motion'?'':tag(phone?24:34,phone?26:36,'PUBLIC CODE BY LANGUAGE')}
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
  const title=role===defaultRole?
    `<g transform="translate(${x+4} ${phone?47:54}) skewX(-10) translate(${-x} ${phone?-47:-54})">${roleMark(x,phone).replaceAll('stroke-width="3.5"','stroke-width="4.25"')}</g>`:lines(role,phone?19:35,2).map((row,i)=>
    say(x,(phone?66:64)+i*28,row,Math.min(phone?21:25,(phone?275:555)/(.88*row.length)),ink,'font-weight="bold"')).join('');
  return svg(w,h,bioTitle,`
    ${dust(w,h,26)}
    ${heading(x,phone?30:33,w,'DRIVER PROFILE')}
    ${title}
    ${body.map((s,i)=>say(x,y+i*23,s,phone?17:18,soft)).join('')}
    <circle cx="${x+4}" cy="${status-4.5}" r="10" fill="url(#mist)" opacity=".8"/>
    <circle cx="${x+4}" cy="${status-4.5}" r="3.1" fill="#d9ebfb"/>
    ${detail(x+18,status,availability,phone?14.2:14.5,ice)}
    ${avatarMark(phone?352:717,phone?82:99,phone?29:49)}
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

function projectLines(text){
  const width=34;
  if(text.length<=width)return [text];
  const candidates=[...text.matchAll(/ /g)].map(({index})=>[text.slice(0,index),text.slice(index+1)])
    .filter(pair=>pair.every(part=>part.length<=width));
  const score=([a,b])=>Math.abs(a.length-b.length)+(/ (a|and|by|in|an|the|using|to|from|across)$/.test(a)?16:0);
  candidates.sort((a,b)=>score(a)-score(b));
  return candidates[0]||lines(text,width,3);
}
function card(repo,i,phone,live){
  const lang=repo.language||'Project',text=description(repo);
  const rows=projectLines(text),label=display(repo);
  const name=label.length>25?label.slice(0,24)+'…':label;
  // Equal heights keep each desktop pair aligned even when a description needs three lines.
  const w=420,x=phone?24:26,h=phone?151+Math.max(0,rows.length-2)*20:166;
  const left=x,artX=349,artY=h/2;
  const scale=[.72,.57,.67,.62][i];
  const anchor=[[375,100],[365,99],[358,92],[366,95]][i];
  const caption='P0'+(i+1)+'   /   '+lang.toUpperCase();
  return svg(w,h,label+' · '+lang+' · '+text,`
    <defs>
      <linearGradient id="cut"><stop offset=".65" stop-color="#000"/><stop offset=".81" stop-color="#fff"/></linearGradient>
      <mask id="plate" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
      <rect width="${w}" height="${h}" fill="url(#cut)"/></mask>
      <clipPath id="frame"><rect y="6" width="${w}" height="${h-12}"/></clipPath>
    </defs>
    <path d="M${x} .5H${w-x}" stroke="#1c2833"/>
    ${!phone&&i%2===1?'<path d="M.5 13V153" stroke="#1c2833"/>':''}
    <g clip-path="url(#frame)" mask="url(#plate)">
      <g transform="translate(${artX} ${artY})">
        <circle r="90" fill="url(#mist)" opacity=".17"/>
        <g opacity=".35" stroke="#65819a" fill="none" stroke-width=".8">
        <path d="M-121 0h242M0 -64V64" stroke-dasharray="12 4 2 4"/>
        <path d="M-101 -45v-7h7m188 0h7v7m0 90v7h-7m-188 0h-7v-7"/>
        </g>
        <g transform="scale(${scale}) translate(${-anchor[0]} ${-anchor[1]})" opacity="${phone?.78:.92}">${illustration(i,live)}</g>
      </g>
    </g>
    ${detail(left,phone?28:30,caption,12.5,ice,'font-weight="bold" letter-spacing="1.25"')}
    ${say(left-1,phone?61:62,name,name.length>18?19:24,ink,'font-weight="700" letter-spacing="-.65"')}
    ${rows.map((row,j)=>say(left,(phone?91:93)+j*21,row,15.5,soft)).join('')}
    <circle cx="${w-x-5}" cy="23" r="11" fill="#000"/>
    ${arrow(w-x-10,28)}`,i+8);
}
const specsTitle='Engine specifications. '+settings.skills.map(g=>g.name+' — '+g.items.join(', ')).join('. ');
const glyphs={
  Languages:'M7 5L1 12L7 19M17 5L23 12L17 19M14 3L10 21',
  Networking:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 3C6 7 6 17 12 21C18 17 18 7 12 3M3 12H21M5 7.5H19M5 16.5H19',
  Tooling:'M2 6H22V20H2ZM2 10H22M6 14L9 16L6 18M12 18H17M5 8h.2M8 8h.2',
  Testing:'M12 2L21 5V11Q21 17 12 22Q3 17 3 11V5ZM8 12L11 15L16 9'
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
  return svg(w,y+6,specsTitle,heading(x,28,w,'ENGINE SPECIFICATIONS')+body,44);
}

function section(phone,footer=false) {
  const w=phone?420:840,x=phone?24:28;
  if(!footer)return svg(w,54,'Featured builds',heading(x,34,w,'FEATURED BUILDS'),32);
  return svg(w,43,'Behind the circuit',
    `<path d="M${x} 17H${w-x-179}" stroke="#23303b"/>`+
    checker(x,22)+detail(w-x-23,21,'Behind the circuit',13,ice,'text-anchor="end"')+
    arrow(w-x-10,21),64,'bottom');
}
function history(phone){
  const {days,total,active,longest,streak}=activity;
  const w=phone?420:840,h=phone?176:239,x=phone?24:28;
  const start=new Date(days[0].date).getUTCDay();
  const cols=Math.ceil((start+days.length)/7),dx=(w-2*x)/cols,side=dx*.77;
  const colors=['#14191f','#34414e','#60798e','#99b7d0','#e3f1ff'];
  let months='',prev=-8;
  const heat=days.map(({count,date},i)=>{
    const col=Math.floor((i+start)/7),left=x+col*dx,y=76+((start+i)%7)*dx;
    if(date.endsWith('-01')&&col-prev>=(phone?7:4)&&col<cols-(phone?4:2)){
      const month=new Date(date).toLocaleDateString('en-US',{month:'short',timeZone:'UTC'});
      months+=detail(left.toFixed(1),65,month,phone?12:11.5,'#a0b0c3');
      prev=col;
    }
    const color=colors[count===0?0:count===1?1:count<4?2:count<7?3:4];
    return `<rect x="${left.toFixed(2)}" y="${y.toFixed(2)}" width="${side.toFixed(2)}" height="${side.toFixed(2)}" rx="${phone?.9:2}" fill="${color}"><title>${date} · ${count}</title></rect>`;
  }).join('');
  const stats=phone?[[total,'contributions'],[active,'active days']]:
    [[total,'contributions'],[active,'active days'],[streak+'d','current streak'],[longest+'d','longest streak']];
  const facts=stats.map(pair=>pair.join(' ')).join(' · ');
  const text=stats.map(([value,name],i)=>{
    const width=(w-2*x)/stats.length,left=x+width*i;
    return detail(left,h-27,value,phone?17:19,ink,'font-weight="bold"')+
      detail(left+String(value).length*(phone?10.3:11.5)+8,h-27,name,13,soft);
  }).join('');
  return svg(w,h,facts,heading(x,32,w,'RACE HISTORY','365 DAYS')+months+heat+text,71);
}
return {specs,specsTitle,section,links,profile,base,featured,languages,dimensions,hero,heroTitle,bio,bioTitle,contact,card,history,activity};
}
module.exports={createPanels,description,display};
