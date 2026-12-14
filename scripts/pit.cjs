'use strict';
const {includesProject}=require('./stats.cjs');
// Pin line numbers to the revision that demonstrates each claim.
const examples=[
  {repo:'DNS-Resolver',label:'Networking',text:'Followed DNS referrals and CNAME aliases.',symbol:'resolve()',
    source:'4ec55ce5ef533d0367ef6d4e6bc3d88d303185c8/main.go#L69-L125'},
  {repo:'Load-Balancer',label:'Concurrency',text:'Protected server state with a read/write lock.',symbol:'SetAlive()',
    source:'7ed1893770a2b18a73bcc4556dca15ea51652193/main.go#L23-L44'},
  {repo:'Mini-ORM',label:'Type safety',text:'Mapped schema fields to TypeScript types.',symbol:'InferSchema<T>',
    source:'ef86532d789bc37e9445d1debbe56e18b857c872/src/types.ts#L7-L21'}
];
const end='text-anchor="end"';
const blue='#99d5f5';
const rule=(x,y,right)=>`<path d="M${x} ${y}H${right}" stroke="#202b35"/>`;
const shorten=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
function panels(profile,latest,{base,display,svg,heading,say,tag,detail,arrow,ink,soft,ice,muted}){
  let pit;
  if(latest&&Number.isFinite(Date.parse(latest.pushedAt))){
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
  const eligible=new Set(profile.repositories.filter(r=>includesProject(r,profile.login)).map(r=>r.name));
  const visible=examples.filter(entry=>profile.login.toLowerCase()==='khush-ojha'&&eligible.has(entry.repo));
  function highlightsHeader(phone){
    const w=phone?420:840,x=phone?24:28;
    return svg(w,43,'Engineering highlights',heading(x,27,w,'ENGINEERING HIGHLIGHTS'),37);
  }
  const highlights=visible.map(({repo,label,text,symbol,source},i)=>{
    const title=label+' · '+text+' See '+symbol+' in '+repo+'.';
    function draw(phone){
      const w=phone?420:840,x=phone?24:28,r=w-x,y=phone?23:25;
      const number=detail(x,y-1,'0'+(i+1),12.5,blue,'letter-spacing="1"');
      const name=say(x+32,y,label,15.5,ink,'font-weight="600"');
      const summary=say(phone?x+32:x+200,phone?46:y,text,15,soft);
      const link=detail(r-25,y-1,symbol,13,ice,end)+arrow(r-10,y-1);
      return svg(w,phone?60:40,title,rule(x,.5,r)+number+name+summary+link,45+i);
    }
    return {title,draw,href:base+'/'+repo+'/blob/'+source};
  });
  return {pit,highlightsHeader,highlights};
}
module.exports={panels};
