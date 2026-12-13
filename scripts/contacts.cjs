'use strict';
const fs=require('node:fs'), path=require('node:path');
const labels=['Résumé','Email','Portfolio','X'];
function readLinks(profile){
  const text=fs.readFileSync(path.join(__dirname,'contacts.md'),'utf8');
  const entries={};
  for(const m of text.matchAll(/^- \[(Résumé|Email|Portfolio)\]\(([^)\s]+)\)\s*$/gm)){
    const [,name,href]=m;
    const url=new URL(href);
    if(url.username||url.password||url.protocol!==(name==='Email'?'mailto:':'https:'))
      throw new Error('Please check the '+name+' destination in contacts.md');
    entries[name]=url.href;
  }
  const x=profile.socials.find(s=>s.startsWith('https://x.com/'));
  return labels.map((name,i)=>({
    name, href:name==='X'?x:entries[name],id:['resume','email','portfolio','x'][i], index:i,
    handle:x?'@'+new URL(x).pathname.slice(1):'X'
  }));
}
module.exports={readLinks};
