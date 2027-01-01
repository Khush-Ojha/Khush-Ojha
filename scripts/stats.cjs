'use strict';

function xml(s) {
  return String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function includesProject(r,owner) {
  return !(r.isFork || r.isArchived || r.isPrivate || r.name.toLowerCase()===owner.toLowerCase());
}
function calendar(through,counts) {
  const end=Date.parse(through);
  if(!Number.isFinite(end)||new Date(end).toISOString().slice(0,10)!==through) throw Error('Missing contribution date');
  const year=new Date(end).getUTCFullYear();
  const start=Date.UTC(year,0,1),length=(Date.UTC(year+1,0,1)-start)/86400000;
  const days=Array.from({length},(_,i)=>{
    const date=new Date(start+i*86400000).toISOString().slice(0,10);
    return {date,count:date>through?null:(counts[date]??0)};
  });
  let longest=0,streak=0,total=0,active=0;
  for(const day of days){
    if(day.count===null)break;
    if(!Number.isSafeInteger(day.count)||day.count<0) throw Error('Invalid contribution count');
    total+=day.count;
    if(day.count){active++;streak++;}else{streak=0;}
    longest=Math.max(longest,streak);
  }
  const count=(n,unit)=>n+' '+unit+(n===1?'':'s');
  const facts=count(total,'contribution')+' over '+count(active,'active day');
  return {year,days,streak,longest,total,active,facts};
}
function summary(data){
  const projects=data.repositories.filter(r=>includesProject(r,data.login))
    .sort((a,b)=>(b.pushedAt||'').localeCompare(a.pushedAt||'')||a.name.localeCompare(b.name));
  const pinned=data.pinned.map(name=>projects.find(p=>p.name===name)).filter(Boolean);
  const featured=Array.from(new Set([...pinned,...projects])).slice(0,4);
  const totals=new Map();
  for(const repo of projects){
    for(const [name,bytes] of Object.entries(repo.languages)){
      if(!Number.isSafeInteger(bytes)||bytes<0)throw Error('Invalid byte count');
      if(bytes)totals.set(name,(totals.get(name)||0)+bytes);
    }
  }
  const sum=[...totals.values()].reduce((s,b)=>s+b,0);
  if(!sum)throw Error('Missing language data. Existing profile kept.');
  const languages=[...totals.entries()].sort(([a,x],[b,y])=>y-x||a.localeCompare(b)).slice(0,5)
    .map(([name,bytes])=>({name,bytes,pct:(bytes*100/sum).toFixed(1)+'%'}));
  return {languages,featured,latest:projects.find(p=>p.pushedAt),stars:projects.reduce((s,p)=>s+p.stars,0),
    activity:calendar(data.through,data.contributions)};
}
module.exports={xml,calendar,summary,includesProject};
