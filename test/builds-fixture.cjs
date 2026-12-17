'use strict';
// Examples stay independent of whatever the owner pins, edits or retires.
const projects=new Map();
let reportText='';
for(const [name,title,technology,topic,result,report] of [
  ['DNS-Resolver','DNS Resolver','UDP','Cache expiry','3 states verified','dns-cache'],
  ['Mini-ORM','Mini ORM','Jest','Input validation','3/3 tests passed','record-validation'],
  ['Go-Key-Value','Go Key-Value','TCP','Log recovery','1,000 keys restored','log-replay'],
  ['Load-Balancer','Load Balancer','HTTP','Routing with one server down','50/50 split','backend-selection']
]){
  const revision=String(projects.size+1).repeat(40);
  projects.set(name,{Title:title,Technology:technology,Revision:revision,Topic:topic,Result:result,Report:report,
    Detail:name==='Mini-ORM'?'3 Jest tests':'Reproducible test',Source:'main.go#L24-L44',
    Question:'When should a cached address expire?',Problem:'Expiry',Implementation:'TTL',
    'Trade-off':'Memory','Next step':'Test'});
  reportText+='## '+report.replaceAll('-',' ')+'\n\n[Source](https://github.com/Khush-Ojha/'+name+'/blob/'+revision+'/main.go)\n';
}
module.exports={projects,reportText,skills:[{name:'Languages',items:['Go']}],examples:new Map()};
