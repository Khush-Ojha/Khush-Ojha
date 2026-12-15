'use strict';
const {includesProject}=require('./stats.cjs');
// Frozen results. Update the reproduction notes and rerun the checks first.
const examples=[
  {repo:'DNS-Resolver',label:'DNS Resolver',text:'Verified cache misses, hits and expiry.',symbol:'3 states',source:'dns-cache'},
  {repo:'Load-Balancer',label:'Load Balancer',text:'Two healthy servers split 3,000 selections.',symbol:'50/50 split',source:'backend-selection'},
  {repo:'Mini-ORM',label:'Mini ORM',text:'Rejected missing fields and incorrect types.',symbol:'3/3 passed',context:'3 Jest tests',source:'record-validation'},
  {repo:'Go-Key-Value',label:'Go Key-Value',text:'Log replay restored all permanent values.',symbol:'1,000 keys',source:'log-replay'}
];
const end='text-anchor="end"';
const blue='#99d5f5';
const rule=(x,y,right)=>`<path d="M${x} ${y}H${right}" stroke="#202b35"/>`;
const shorten=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
function panels(profile,latest,{featured,base,display,svg,heading,say,tag,detail,arrow,ink,soft,ice,muted}){
  function workRow(item,active){
    const label=active?'IN DEVELOPMENT':'OPEN SOURCE';
    const repo=active?item.repo.split('/')[1]:item.repo;
    const ref=repo+' #'+item.number;
    const title=(active?'In development':'Merged contribution')+' · '+ref+' · '+item.title;
    function draw(phone){
      const w=phone?420:840,x=phone?24:28,r=w-x,h=phone?84:62;
      const byline=(active?'Open':'Merged')+' · '+shorten(ref,phone?19:34);
      return svg(w,h,title,rule(x,.5,r)+tag(x,23,label)+
        detail(r-22,23,byline,phone?13:14,blue,end)+arrow(r-10,23)+
        say(x,phone?55:46,shorten(item.title,phone?35:74),phone?16:17,ink,'font-weight="600"')+rule(x,h-1.5,r),0);
    }
    return {title,href:item.href,draw,pulse:false};
  }
  const collaboration=profile.work?.collaboration&&workRow(profile.work.collaboration,false);
  let pit;
  if(profile.work?.current)pit=workRow(profile.work.current,true);
  else if(latest&&Number.isFinite(Date.parse(latest.pushedAt))){
    const name=display(latest),lang=latest.language||'';
    const date=new Date(latest.pushedAt).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
    const age=Math.floor((Date.parse(profile.through)-Date.parse(latest.pushedAt.slice(0,10)))/86400000);
    const pulse=age>=0&&age<=14;
    const spotlight=!(age>=0&&age<=60);
    const caption=spotlight?'Project spotlight':pulse?'Latest project push':'Recent work';
    const title=['Pit Wall',caption,name,lang,spotlight?'':date].filter(Boolean).join(' · ');
    function draw(phone){
      const w=phone?420:840,x=phone?24:28,r=w-x,h=phone?75:53;
      const y=phone?23:26;
      const beacon=`<g transform="translate(${x+10} ${y})" stroke="${blue}" fill="none" stroke-width="1.45" stroke-linecap="round">
        <circle r="2.15" fill="${blue}" stroke="none"/>
        <path d="M-4 -4Q-7.7 0 -4 4M4 -4Q7.7 0 4 4" opacity=".76"/>
        <path d="M-7 -7Q-13.2 0 -7 7M7 -7Q13.2 0 7 7" opacity=".42"/></g>`;
      const badge=pulse?beacon:`<path transform="translate(${x+10} ${y})" d="M0 -7L7 0L0 7L-7 0Z" stroke="${blue}" fill="none"/><circle cx="${x+10}" cy="${y}" r="2" fill="${blue}"/>`;
      const label=badge+tag(x+30,y+4,'PIT WALL')+
        `<path d="M${x+115} ${y-8}v16" stroke="#364552"/>`+say(x+127,y+5,caption,phone?14:15,soft);
      const repo=shorten(name,phone?21:26);
      const rowY=phone?55:31;
      const project=say(phone?x:x+294,rowY,repo,Math.min(17,(phone?214:210)/(repo.length*.74)),ink,'font-weight="600"');
      const language=detail(phone||spotlight?r-26:r-155,rowY,shorten(lang,phone?14:15),phone?15:14,blue,end);
      const stamp=spotlight?'':detail(phone?r:r-27,phone?y+4:rowY,date,13,muted,end);
      const divider=phone||spotlight?'':`<path d="M${r-138} 18v16" stroke="#364552"/>`;
      return svg(w,h,title,rule(x,.5,r)+label+project+language+stamp+divider+arrow(r-10,rowY-1)+rule(x,h-1.5,r),0);
    }
    pit={title,href:base+'/'+encodeURIComponent(latest.name),draw,pulse};
  }
  const visible=profile.login.toLowerCase()==='khush-ojha'?featured.flatMap((repo,index)=>{
    const example=examples.find(e=>e.repo===repo.name);
    return example&&includesProject(repo,profile.login)?[{...example,position:index+1}]:[];
  }):[];
  function highlightsHeader(phone){
    const w=phone?420:840,x=phone?24:28;
    return svg(w,43,'Engineering evidence',heading(x,27,w,'ENGINEERING EVIDENCE'),37);
  }
  const highlights=visible.map(({label,text,symbol,context,source,position},i)=>{
    const title=[label,context,symbol,text].filter(Boolean).join(' · ')+' View the test and pinned revision.';
    function draw(phone){
      const w=phone?420:840,x=phone?24:28,r=w-x,y=phone?25:29;
      const number=detail(x,y-1,'P0'+position,12.5,blue,'letter-spacing="1.25" font-weight="bold"');
      const name=say(x+44,y,label,phone?17:16,ink,'font-weight="600"');
      const metric=detail(phone?r-26:x+215,y,symbol,phone?16:17,blue,'font-weight="bold" '+(phone?end:''));
      const summary=say(phone?x+44:x+375,phone?49:y,text,15,soft);
      return svg(w,phone?64:47,title,rule(x,.5,r)+number+name+metric+summary+arrow(r-10,y-1),45+i);
    }
    return {title,draw,href:base+'/'+profile.login+'/blob/main/evidence/README.md#'+source};
  });
  return {pit,collaboration,highlightsHeader,highlights};
}
module.exports={panels};
