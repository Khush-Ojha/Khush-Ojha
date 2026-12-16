'use strict';
const {includesProject}=require('./stats.cjs');
// Frozen results. Update the reproduction notes and rerun the checks first.
const examples=[
  {repo:'DNS-Resolver',label:'DNS Resolver',topic:'Cache expiry',result:'3 states verified',detail:'Checked misses, hits and expired entries.',source:'dns-cache'},
  {repo:'Load-Balancer',label:'Load Balancer',topic:'Routing with one server down',result:'50/50 split',detail:'Two healthy servers split 3,000 selections.',source:'backend-selection'},
  {repo:'Mini-ORM',label:'Mini ORM',topic:'Input validation',result:'3/3 tests passed',detail:'3 Jest tests covered valid records, missing fields and incorrect types.',source:'record-validation'},
  {repo:'Go-Key-Value',label:'Go Key-Value',topic:'Log recovery',result:'1,000 keys restored',detail:'Replay restored the final value of each permanent key.',source:'log-replay'}
];
const end='text-anchor="end"';
const blue='#99d5f5';
const rule=(x,y,right)=>`<path d="M${x} ${y}H${right}" stroke="#202b35"/>`;
const shorten=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
function panels(profile,{featured,base,svg,heading,say,tag,detail,arrow,ink,soft}){
  function workRow(item){
    const ref=item.repo+' #'+item.number;
    const title='Merged contribution · '+ref+' · '+item.title;
    function draw(phone){
      const w=phone?420:840,x=phone?24:28,r=w-x,h=phone?84:62;
      const byline='Merged · '+shorten(ref,phone?19:34);
      return svg(w,h,title,rule(x,.5,r)+tag(x,23,'OPEN SOURCE')+
        detail(r-22,23,byline,phone?13:14,blue,end)+arrow(r-10,23)+
        say(x,phone?55:46,shorten(item.title,phone?35:74),phone?16:17,ink,'font-weight="600"')+rule(x,h-1.5,r),0);
    }
    return {title,href:item.href,draw};
  }
  const collaboration=profile.work?.collaboration&&workRow(profile.work.collaboration);
  const visible=profile.login.toLowerCase()==='khush-ojha'?featured.flatMap((repo,index)=>{
    const example=examples.find(e=>e.repo===repo.name);
    return example&&includesProject(repo,profile.login)?[{...example,position:index+1}]:[];
  }):[];
  function highlightsHeader(phone){
    const w=phone?420:840,x=phone?24:28;
    return svg(w,43,'Engineering evidence',heading(x,27,w,'ENGINEERING EVIDENCE'),37);
  }
  const highlights=visible.map(({label,topic,result,detail:explanation,source,position},i)=>{
    const title=[label,topic,result,explanation].join(' · ')+' View the test and pinned revision.';
    function draw(phone){
      const w=phone?420:840,x=phone?24:28,r=w-x,y=phone?25:29;
      const number=detail(x,y-1,'P0'+position,12.5,blue,'letter-spacing="1.25" font-weight="bold"');
      const name=say(x+44,y,label,phone?17:16,ink,'font-weight="600"');
      const subject=say(phone?x+44:x+245,phone?48:y,topic,phone?15.5:16,soft);
      const metric=detail(r-30,y,result,phone?14.5:16,blue,'font-weight="bold" '+end);
      return svg(w,phone?64:47,title,rule(x,.5,r)+number+name+subject+metric+arrow(r-10,y-1),45+i);
    }
    return {title,draw,href:base+'/'+profile.login+'/blob/main/evidence/README.md#'+source};
  });
  return {collaboration,highlightsHeader,highlights};
}
module.exports={panels};
