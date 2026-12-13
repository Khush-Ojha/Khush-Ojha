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
  })).filter(c=>c.href);
}

// A summary is the native toggle. Only configured destinations may share it,
// since clicking any unlinked placeholder here would also expand the address.
function contactRow(links,picture,anchor){
  const email=links.find(c=>c.id==='email');
  const width=Math.floor(88/Math.max(2,links.length))+'%';
  const tile=c=>picture(c.id,c.id==='x'?'X '+c.handle:c.name,width).replace('<img ','<img align="middle" ');
  const external=links.filter(c=>c!==email).map(c=>anchor(c.href,tile(c)));
  if(!email)return external.join(' ');
  const address=decodeURIComponent(new URL(email.href).pathname);
  if(!/^[^\s\x60@]+@[^\s\x60@]+$/.test(address))throw Error('Enter a single email address in contacts.md');
  const summary=[tile(email),...external].join(' ');
  // GitHub supplies its own clipboard button for a fenced block.
  const fence='```';
  return ['<details>','<summary>'+summary+'</summary>','',fence,address,fence,'','</details>'].join('\n');
}
module.exports={readLinks,contactRow};
