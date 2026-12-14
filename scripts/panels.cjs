'use strict';
const {summary,xml}=require('./stats.cjs');
const {illustration}=require('./illustrations.cjs');
const {grid}=require('./skills.cjs');
const {readLinks}=require('./contacts.cjs');
const {lights:starLight}=require('./lights.cjs');
const {ruler,ticks,dust}=require('./space.cjs');
const copy=new Map([
  ['A program that translates a human-readable domain name (like google.com) into an IP address',
    'Follows referrals and aliases to resolve names over UDP.'],
  ['Type-safe ORM with automatic static inference',
    'Infers types from a schema and validates records at runtime.'],
  ['A Persistent, Thread-Safe In-Memory Key-Value Store',
    'Restores keys on restart by replaying an append-only log.'],
  ['Go-LoadBalancer: A High-Performance HTTP Load Balancer',
    'Skips failed servers and resumes routing when they recover.']
]);
const names=new Map([['DNS-Resolver','DNS Resolver'],['Mini-ORM','Mini ORM'],['Go-Key-Value','Go Key-Value Store'],['Load-Balancer','Load Balancer']]);
const display=repo=>names.get(repo.name)||repo.name;
function description(repo){
  return copy.get(repo.description)||repo.description||'Open the repository on GitHub.';
}
function createPanels(profile,face,sky,settings=require('./profile.cjs').settings){
const {languages,featured,activity,latest}=summary(profile);
const links=readLinks(profile);
const sans="'Segoe UI',Arial,sans-serif", mono="Consolas,'Liberation Mono',monospace";
const ink='#edf1f6',ice='#b6cee7',soft='#c1c9d3',muted='#98a9bf';
const {role:defaultRole,roleMark}=require('./driver-lettering.cjs');
const role=settings.role||defaultRole;
const intro=settings.intro||profile.bio;
// A change to GitHub pins restores their exact order.
if(profile.pinned.join('/')==='DNS-Resolver/Mini-ORM/Go-Key-Value/Load-Balancer/Server-Go'&&featured[3]?.name==='Load-Balancer')
  featured.splice(1,0,featured.pop());
const availability='Open to internships & full-time opportunities';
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
  const shape=mode==='top'?`<rect width="${w}" height="${h+15}" rx="15"/>`:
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
  const small=w===420;
  const title=small?say(x+30,y,name,14,ice,`font-family="${mono}" font-weight="bold" letter-spacing="1.15"`):tag(x+30,y,name);
  return ticks(x,y)+title+ruler(x+50+name.length*(small?9.8:8.7),y-4.5,right-(tail?94:0))+
    (tail?detail(right,y,tail,small?14:12,ice,'text-anchor="end"'):'');
}
const describe=rows=>'Top languages in my public projects by code size. '+rows.map(l=>l.name+' '+l.pct).join(', ')+'.';
const active=Number.isFinite(Date.parse(latest?.pushedAt))&&languages.find(l=>l.name===latest.language);
const heroTitle=describe(languages)+(active?' The glowing car shows '+active.name+', the primary language of the Pit Wall project.':'')+' Browse repositories.';
const orbit=require('./circuit.cjs');
function dimensions(phone){
  return phone?{w:420,h:303,x:210,y:135,k:.53}:{w:1000,h:532,x:510,y:283,k:1};
}
function hero(phone=false,t=0,animate=true,part='all',ranked=languages) {
  const grid=ranked.slice(0,orbit.capacity);
  const {w,h,x,y,k}=dimensions(phone);
  const lights=starLight(t,animate);
  const featuredLanguage=grid.find(l=>l.name===active?.name);
  const key=featuredLanguage?`<g transform="translate(${w-(phone?24:34)} ${phone?26:36})">
    <circle cx="-3" cy="-4" r="10" fill="url(#spark)"/><circle cx="-3" cy="-4" r="2.5" fill="#b2e5ff"/>
    ${detail(-16,0,'Pit Wall · '+orbit.labelFor(featuredLanguage.name),phone?13.5:14,ice,'text-anchor="end"')}</g>`:'';
  const bottom=phone?grid.map((l,i)=>{
    const slot=(w-12)/grid.length,xx=6+(i+.5)*slot;
    const name=orbit.labelFor(l.name);
    const fit=name.length*9>slot-7?` textLength="${slot-7}" lengthAdjust="spacingAndGlyphs"`:'';
    return say(xx,h-39,name,16,l===featuredLanguage?'#a9ddff':ink,'text-anchor="middle" font-weight="600"'+fit)+
      detail(xx,h-17,l.pct,16.5,ice,'text-anchor="middle"');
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
    <g transform="translate(${x} ${y}) scale(${k})">${orbit.scene(grid,phone,t,animate,featuredLanguage?.name)}</g>`}
    ${part==='motion'?'':(phone?detail(24,26,'CODE BY LANGUAGE',14,ice,'font-weight="bold" letter-spacing="1"'):tag(34,36,'PUBLIC CODE BY LANGUAGE'))+key}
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
  const y=phone?130:111;
  const status=y+body.length*23+10,h=status+(phone?23:26);
  const title=role===defaultRole?
    `<g transform="translate(${x+4} ${phone?47:54}) skewX(-10) translate(${-x} ${phone?-47:-54})">${roleMark(x,phone).replaceAll('stroke-width="3.5"','stroke-width="4.25"')}</g>`:lines(role,phone?19:35,2).map((row,i)=>
    say(x,(phone?66:64)+i*28,row,Math.min(phone?21:25,(phone?275:555)/(.88*row.length)),ink,'font-weight="bold"')).join('');
  return svg(w,h,bioTitle,`
    ${dust(w,h,26)}
    ${heading(x,phone?30:33,w,'DRIVER PROFILE')}
    ${title}
    ${body.map((s,i)=>say(x,y+i*23,s,18,soft)).join('')}
    <circle cx="${x+4}" cy="${status-4.5}" r="10" fill="url(#mist)" opacity=".8"/>
    <circle cx="${x+4}" cy="${status-4.5}" r="3.1" fill="#8ddaff"/>
    ${detail(x+18,status,phone?'Open to internships & full-time roles':availability,phone?15:14,ice)}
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
  const handle=c.name==='X'&&!!c.href;
  // Keep the handle inside the tile even when a browser substitutes a wider font.
  const size=handle?Math.min(phone?14.5:14,(phone?95:114)/((phone?.54:.6)*name.length)):
    phone?Math.min(16,147/name.length):Math.min(15,260/name.length);
  const labelWidth=handle?+(name.length*size*(phone?.54:.6)).toFixed(2):name.length*size*.57;
  const textAttrs=[phone?'text-anchor="middle"':'',handle?`textLength="${labelWidth}" lengthAdjust="spacingAndGlyphs"`:''].filter(Boolean).join(' ');
  const start=Math.round((w-labelWidth-26-(c.href?20:0))/2);
  const pos=phone?'translate(43.5 13) scale(.9)':`translate(${start} 19) scale(.86)`;
  const pad=phone?24:28;
  return svg(w,h,title,`
    <path d="M${i===0?pad:0} .5H${i===3?w-pad:w}" stroke="#202934"/>
    <path d="${icons[i]}" transform="${pos}" fill="none" stroke="${ice}" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"/>
    ${phone?say(w/2,53,name,size,ink,textAttrs+' font-weight="500"'):detail(start+26,32.5,name,size,ink,textAttrs)}
    ${c.href&&!phone?arrow(start+26+labelWidth+10,32):''}`,0,i===0?'left':i===3?'right':'middle');
}

function projectLines(text,phone){
  const width=phone?29:32;
  if(text.length<=width)return [text];
  // Balance line lengths while keeping a short preposition with its object.
  const words=text.split(/\s+/);
  let best=Infinity,rows;
  function wrap(start,prev,score){
    if(prev.length===3||score>=best)return;
    for(let i=start+1;i<=words.length;i++){
      const line=words.slice(start,i).join(' ');
      if(line.length>width)break;
      const cost=score+(width-line.length)**2+(/ (a|and|by|in|an|the|using|to|from|across|at|on|over|when)$/.test(line)?100:0);
      if(i<words.length)wrap(i,[...prev,line],cost);
      else if(cost<best){rows=[...prev,line];best=cost}
    }
  }
  wrap(0,[],0);
  return rows||lines(text,width,3);
}
function card(repo,i,phone,live){
  const lang=repo.language||'Project',text=description(repo);
  const rows=projectLines(text,phone),label=display(repo);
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
    ${detail(left,phone?28:30,caption,12.5,'#99d5f5','font-weight="bold" letter-spacing="1.25"')}
    ${say(left-1,phone?61:62,name,name.length>18?19:24,ink,'font-weight="700" letter-spacing="-.65"')}
    ${rows.map((row,j)=>say(left,(phone?91:93)+j*(phone?23:21),row,phone?17:15.5,soft)).join('')}
    <circle cx="${w-x-5}" cy="23" r="11" fill="#000"/>
    ${arrow(w-x-10,28)}`,i+8);
}
const specsTitle='Engine specifications. '+settings.skills.map(g=>g.name+' — '+g.items.join(', ')).join('. ');
function specs(phone){
  const w=phone?420:840,x=phone?24:28;
  const {height,body}=grid(settings.skills,phone,{say,detail,ink,muted});
  return svg(w,height,specsTitle,heading(x,28,w,'ENGINE SPECIFICATIONS')+body,44);
}

function section(phone,footer=false) {
  const w=phone?420:840,x=phone?24:28;
  if(!footer)return svg(w,54,'Featured builds',heading(x,34,w,'FEATURED BUILDS'),32);
  const text=phone?['I built this profile with animated SVGs.','GitHub Actions refreshes it every six hours.']:
    ['I built this profile with animated SVGs. GitHub Actions refreshes it every six hours.'];
  return svg(w,phone?105:83,'Behind the circuit · '+text.join(' '),
    checker(x,31)+tag(x+31,31,'BEHIND THE CIRCUIT')+
    ruler(x+208,26.5,w-x-26)+arrow(w-x-10,31)+
    text.map((s,i)=>say(x,58+21*i,s,phone?16:15,soft)).join(''),64,'bottom');
}
function history(phone){
  const {days,total,active}=activity;
  const w=phone?420:840,h=phone?143:182,x=phone?24:28;
  const start=new Date(days[0].date).getUTCDay();
  const cols=Math.ceil((start+days.length)/7),dx=(w-2*x)/cols,side=dx*.74,dy=phone?dx:11.2;
  const colors=['#10151a','#2b4353','#497691','#76b8dc','#d2efff'];
  let months='',prev=-8;
  const heat=days.map(({count,date},i)=>{
    const col=Math.floor((i+start)/7),left=x+col*dx,y=70+((start+i)%7)*dy;
    if(date.endsWith('-01')&&col-prev>=(phone?7:4)&&col<cols-(phone?4:2)){
      const month=new Date(date).toLocaleDateString('en-US',{month:'short',timeZone:'UTC'});
      months+=detail(left.toFixed(1),58,month,phone?12:11.5,'#a0b0c3');
      prev=col;
    }
    const color=colors[count===0?0:count===1?1:count<4?2:count<7?3:4];
    return `<rect x="${left.toFixed(2)}" y="${y.toFixed(2)}" width="${side.toFixed(2)}" height="${(dy*.74).toFixed(2)}" rx="${phone?.9:2}" fill="${color}"><title>${date} · ${count}</title></rect>`;
  }).join('');
  const facts=total+' contributions over '+active+' active days';
  const text=detail(x,h-11,facts,phone?13:13.5,soft);
  return svg(w,h,facts,heading(x,32,w,'RACE HISTORY','365 DAYS')+months+heat+text,71);
}
const additions=require('./pit.cjs').panels(profile,latest,{
  base,display,svg,heading,say,tag,detail,arrow,ink,soft,ice,muted
});
return {...additions,specs,specsTitle,section,links,profile,base,featured,languages,dimensions,hero,heroTitle,bio,bioTitle,contact,card,history,activity};
}
module.exports={createPanels,description,display};
