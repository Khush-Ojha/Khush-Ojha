'use strict';
const {xml}=require('./stats.cjs');
const {illustration}=require('./illustrations.cjs');
const mono="Consolas,'Liberation Mono',monospace";
const sans="Arial,'Liberation Sans',sans-serif";
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const compact=n=>Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n);
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function date(d,year=false){
  const [y,m,a]=d.slice(0,10).split('-');
  return dayMonth(a,m)+(year?' '+y:'');
}
function dayMonth(a,m){return Number(a)+' '+months[Number(m)-1]}
function limit(str,k){
  const s=Array.from(str);
  return s.length<=k?str:s.slice(0,k-1).join('')+'…';
}
function text(x,y,str,size=14,col='#eceff2',extra=''){
  return `<text x="${x}" y="${y}" fill="${col}" font-size="${size}" ${extra}>${xml(str)}</text>`;
}
function code(x,y,s,size=11,col='#a4abb5',right=false){
  return text(x,y,s,size,col,`font-family="${mono}" letter-spacing="1" ${right?'text-anchor="end"':''}`);
}
function arrow(x,y){
  return `<path d="M${x} ${y}l10 -10m-9 0h9v9" stroke="#e9edf3" stroke-width="1.35" fill="none"/>`;
}
function heading(k,name,y=33){
  return `<g transform="translate(26 ${y-10})">
    <path fill="#fff" d="M0 11 5 0h3L3 11Zm6 0L11 0h3L9 11Z"/>
    ${code(25,10,k,12,'#999fa8')}${code(53,10,name,12,'#ecedf0')}
  </g>`;
}
function starfield(w,h){
  let seed=w*h+13;
  const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  return many(Math.floor(w*h/2470),()=>`<circle cx="${Math.floor(rnd()*w)}" cy="${Math.floor(rnd()*h)}" r="${(.2+rnd()*.68).toFixed(2)}" fill="#cdd7ea" opacity="${(.11+rnd()*.4).toFixed(2)}"/>`);
}
function panel(w,h,title,body,bg=true){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xml(title)}">
    <defs>
      <clipPath id="cut"><rect width="${w}" height="${h}" rx="14"/></clipPath>
      <linearGradient id="black" x1="0" y1="0" x2=".86" y2="1"><stop stop-color="#08090b"/><stop offset=".91" stop-color="#010102"/></linearGradient>
    </defs>
    <g clip-path="url(#cut)" font-family="${sans}">
      <rect width="${w}" height="${h}" fill="url(#black)"/>
      ${bg?starfield(w,h):''}${body}
    </g>
  </svg>`;
}
function split(s,count,rows=2) {
  const words=s.trim().split(/\s+/),lines=[''];
  for(const word of words) {
    const current=lines.at(-1);
    if(current&&current.length+1+word.length>count)lines.push(word);
    else lines[lines.length-1]=(current+' '+word).trim();
  }
  if(lines.length>rows)lines.splice(rows-1,Infinity,lines.slice(rows-1).join(' '));
  return lines.map(line=>limit(line,count));
}
function bio(profile,stats){
  const latest=stats.latest;
  const lines=split(profile.bio,69,3);
  const h=145+(lines.length-1)*27;
  const place=limit(profile.location||'',22).toUpperCase();
  return panel(840,h,profile.bio,`
    ${heading('01','DRIVER PROFILE')}
    ${place?code(813,33,place,12,'#abb0ba',true):''}
    ${lines.map((t,i)=>text(25,79+i*27,t,23,'#f4f4f6','font-weight="bold" letter-spacing="-.55"')).join('')}
    ${text(26,h-27,'Full-Stack Developer · Go Developer',14,'#b3b7bf')}
    ${latest?code(791,h-27,'Latest push  /  '+limit(latest.name,24)+'  ·  '+date(latest.pushedAt,true),11.5,'#cfd3db',true)+arrow(804,h-27):''}
  `);
}
function builds(p,stats,small=false) {
  const w=small?400:840;
  const details=small?'ALL REPOS':p.followers+' FOLLOWERS    /    '+stats.stars+' STARS    /    ALL REPOSITORIES';
  return panel(w,56,'Selected builds',heading('02','SELECTED BUILDS')+
    code(w-50,33,details+'  /  '+p.publicRepos,11,'#b4bac3',true)+arrow(w-36,33),false);
}
// Shorten the current descriptions for the cards. Use new GitHub copy after an edit.
const copy=new Map([
  ['A program that translates a human-readable domain name (like google.com) into an IP address',
    'Translates domain names into IP addresses.'],
  ['Type-safe ORM with automatic static inference',
    'Infers types from a schema and validates records at runtime.'],
  ['A Persistent, Thread-Safe In-Memory Key-Value Store',
    'Keeps keys in memory and logs every write to disk.'],
  ['Go-LoadBalancer: A High-Performance HTTP Load Balancer',
    'Distributes HTTP requests across backend servers.']
]);
function description(repo){
  return copy.get(repo.description)||repo.description||'Open the repository on GitHub.';
}
function card(repo,i) {
  const title=limit(repo.name,25), lines=split(description(repo),32,2);
  const foot=[repo.language,repo.stars?'★ '+compact(repo.stars):'',repo.forks?compact(repo.forks)+' forks':''].filter(Boolean).join('   /   ');
  return panel(417,182,repo.name,`
    <defs>
      <linearGradient id="fade"><stop offset=".49" stop-color="#030405"/><stop offset=".64" stop-color="#030405" stop-opacity=".9"/><stop offset=".79" stop-color="#030405" stop-opacity=".2"/><stop offset="1" stop-color="#030405" stop-opacity="0"/></linearGradient>
    </defs>
    ${illustration(i)}<rect width="417" height="182" fill="url(#fade)"/>
    ${code(24,30,'P0'+(i+1),11,'#a4abb4')}
    ${text(23,66,title,title.length>19?16:21,'#f4f6f8','font-weight="bold" letter-spacing="-.45"')}
    ${lines.map((t,k)=>text(24,94+k*19,t,14,'#b4b9c1')).join('')}
    <circle cx="385" cy="28" r="12" fill="#030405"/>
    ${code(24,156,foot,12,'#d2d7df')+arrow(380,33)}
  `);
}
function trace(stats,small=false){
  const {recent,last30}=stats.activity;
  const top=Math.max(1,...recent.map(d=>d.count));
  const left=small?149:221,right=small?372:801;
  const xs=i=>Math.round(left+i*(right-left)/29);
  const points=recent.map((d,i)=>[xs(i),130-Math.round(65*d.count/top)]);
  const d='M'+points.map(v=>v.join(' ')).join('L');
  return `<defs><linearGradient id="area" x2="0" y2="1">
    <stop stop-color="#aebacc" stop-opacity=".35"/><stop offset="1" stop-color="#aebacc" stop-opacity=".01"/></linearGradient></defs>
    ${heading('03','TELEMETRY')}${code(small?374:812,33,'30 DAYS',11,'#b4bac3',true)}
    ${text(26,111,compact(last30),43,'#f1f2f4','font-weight="bold"')}
    ${code(28,137,last30===1?'CONTRIBUTION':'CONTRIBUTIONS',11)}
    <g stroke="#222429" stroke-width=".8" fill="none">
      ${many(3,i=>`<path d="M${left} ${66+i*32}H${right}"/>`)}
      ${many(30,i=>`<path d="M${xs(i)} 130v${i%7===0?6:3}"/>`)}
    </g>
    <path fill="url(#area)" d="${d}L${right} 130H${left}Z"/>
    <path d="${d}" stroke="#bcc4d1" stroke-width="1.4" stroke-linejoin="round" fill="none"/>
    ${points.map(([x,y])=>y<130?`<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`:'').join('')}
    <circle r="2.6" fill="#fff"><animateMotion dur="14s" repeatCount="indefinite" path="${d}" calcMode="linear" /></circle>
    ${code(left,154,date(recent[0].date))}${code(right,154,date(recent.at(-1).date),11,'#a4abb5',true)}`;
}
function history(data,stats,small=false){
  const {days,total,streak,longest,active}=stats.activity;
  const start=new Date(days[0].date).getUTCDay();
  const bright=['#16181c','#40454e','#717989','#abb4c1','#f9fbff'];
  const title=total+' contributions in the last 365 days';
  const heat=days.map(({date:iso,count},i)=>{
    const x=27+Math.floor((i+start)/7)*14.87,y=231+((i+start)%7)*14.6;
    const level=count===0?0:count<2?1:count<4?2:count<7?3:4;
    return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="11.6" height="11.6" rx="2" fill="${bright[level]}" ${i===364?'stroke="#949aa6"':''}><title>${iso} · ${count}</title></rect>`;
  }).join('');
  let previous=-10;
  const labels=days.map(({date:iso},i)=>{
    const week=Math.floor((i+start)/7), month=months[Number(iso.slice(5,7))-1];
    if(i!==0&&(!iso.endsWith('-01')||week-previous<(small?6:2)||week>50))return '';
    previous=week;
    return code(27+week*(small?6.58:14.87),small?293:351,month,10.8);
  }).join('');
  const figures=[
    ['CONTRIBUTIONS',compact(total)],['ACTIVE DAYS',active],['CURRENT STREAK',streak+'d'],['LONGEST STREAK',longest+'d']
  ];
  if(small) return panel(400,457,title,`
    ${trace(stats,true)}
    <path d="M27 176H373" stroke="#222429"/>
    ${heading('04','RACE HISTORY',207)}
    ${code(372,207,'365 DAYS',11,'#b4bac3',true)}
    <g transform="translate(27 229) scale(.4425) translate(-27 -231)">${heat}</g>${labels}
    ${figures.map(([s,v],i)=>{
      const x=27+i%2*182,y=329+Math.floor(i/2)*70;
      return code(x,y,s,11)+text(x,y+30,v,24,'#eceef1','font-weight="bold"');
    }).join('')}
  `,false);
  return panel(840,451,title,`
    ${trace(stats)}
    <path d="M27 176H813" stroke="#212328"/>
    ${heading('04','RACE HISTORY',207)}
    ${code(811,207,date(days[0].date,true)+' — '+date(data.through,true),11,'#acb1ba',true)}
    ${heat}${labels}
    ${figures.map(([s,v],i)=>code(27+i*201,388,s,10.5)+text(27+i*201,424,v,26,'#ecedef','font-weight="bold"')).join('')}
  `,false);
}
function mobileBio(data,stats) {
  const lines=split(data.bio,33,4),h=218+26*(lines.length-1);
  const latest=stats.latest;
  return panel(400,h,data.bio,`
    ${heading('01','DRIVER PROFILE')}
    ${code(374,33,limit(data.location||'',14).toUpperCase(),11,'#a4abb5',true)}
    ${lines.map((t,i)=>text(25,71+i*26,t,19,'#f4f4f6','font-weight="bold"')).join('')}
    ${text(26,h-117,'Full-Stack Developer · Go Developer',15)}
    ${latest?text(26,h-90,'Latest push  /  '+limit(latest.name,21)+'  ·  '+date(latest.pushedAt,true),13,'#adb5c1')+arrow(363,h-90):''}
    <path d="M26 ${h-72}H374" stroke="#22252b"/>
    ${[stats.languages.slice(0,3),stats.languages.slice(3)].map((group,i)=>
      text(26,h-44+22*i,group.map(c=>limit(c.name,13)+' '+c.pct).join('   ·   '),13,'#c6cbd3')).join('')}
  `);
}
function social(name,link) {
  const icon=name==='LinkedIn'?
    '<rect width="18" height="18" rx="2"/><circle cx="4.5" cy="4.3" r="1.65" fill="#070809"/><path d="M3 7h3v8H3zM8 7h2.7v1.1Q15.7 4.6 15.7 11v4H13v-4q0-3-2.3-.7V15H8Z" fill="#070809"/>':
    '<path fill-rule="evenodd" d="M0 1H5.7L10 7 15 1H17L11 8.4 17.5 17H12L7.3 10.8 2.1 17H0L6.3 9.5ZM3 2.5L12.7 15.5H14.7L5 2.5Z"/>';
  return panel(160,45,name,`<g transform="translate(19 13)" fill="#e6e7eb">${icon}</g>
    ${text(44,27,name==='X'?'@'+limit(link.split('/').at(-1),12):name,name==='X'?12:14,'#e6e7eb','font-weight="bold"')}${arrow(134,27)}`,false);
}
module.exports={bio,mobileBio,builds,card,history,social,description};
