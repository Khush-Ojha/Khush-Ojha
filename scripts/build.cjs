'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {xml}=require('./stats.cjs');
const {collect,avatarType}=require('./github.cjs');
const {createPanels,description,display}=require('./panels.cjs');
const {illuminate}=require('./motion.cjs');
const {engineeringNotes}=require('./notes.cjs');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p));
const sky=read('scripts/art/space.png').toString('base64');
const portrait=avatar=>'data:'+avatarType(avatar)+';base64,'+avatar.toString('base64');
const count=(n,unit)=>n+' '+unit+(n===1?'':'s');

function anchor(url,content){
  if(!url)return content;
  const title=url.startsWith('mailto:')?` title="${xml(decodeURIComponent(new URL(url).pathname))}"`:'';
  return `<a href="${xml(url)}"${title}>${content}</a>`;
}
function assemble(profile,avatar,settings){
  const {links,base,featured,hero,heroTitle,bio,bioTitle,contact,specs,specsTitle,section,card,activity:a,history,pit,highlights,highlightsHeader}=createPanels(profile,portrait(avatar),sky,settings);
  const rows=[],files={};
  function tile(id,alt,render,options={}){
    const {href,width='100%',motion=true}=options;
    for(const phone of [false,true]){
      const key='assets/'+id+(phone?'-phone':'');
      const svg=render(phone,motion);
      files[key+'.svg']=motion?illuminate(id,phone,svg):svg;
      if(motion)files[key+'-still.svg']=render(phone,false);
    }
    const source=(suffix,media)=>`<source media="${media}" srcset="./assets/${id}${suffix}.svg">`;
    const small='(max-width: 760px)',reduce='(prefers-reduced-motion: reduce)';
    const versions=motion?source('-phone-still',small+' and '+reduce)+source('-still',reduce):'';
    const pic=`<picture>${versions}${source('-phone',small)}<img src="./assets/${id}.svg" alt="${xml(alt)}" width="${width}"></picture>`;
    return anchor(href,pic);
  }
  rows.push([tile('driver',bioTitle,bio)]);
  rows.push(links.map(c=>{
    const label=c.name==='X'?'X '+c.handle:c.name==='Email'&&c.href?'Email '+decodeURIComponent(new URL(c.href).pathname):c.name;
    return tile(c.id,label+(c.href?'':' (not linked yet)'),phone=>contact(c,phone),{width:'25%',href:c.href,motion:false});
  }));
  rows.push([tile('circuit',heroTitle,(phone,live)=>hero(phone,0,live),{href:base+'?tab=repositories'})]);
  if(pit)rows.push([tile('pit',pit.title,pit.draw,{href:pit.href})]);
  rows.push([tile('specs',specsTitle,specs)]);
  if(highlights.length){
    rows.push([tile('highlights','Engineering highlights',highlightsHeader)]);
    highlights.forEach(({href,title,draw},i)=>rows.push([tile('highlight-'+(i+1),title,draw,{href})]));
  }
  if(featured.length)rows.push([tile('featured','Featured builds',phone=>section(phone))]);
  const projects=featured.map((repo,i)=>{
    const href=base+'/'+encodeURIComponent(repo.name);
    return tile('project-'+(i+1),[display(repo),repo.language,description(repo)].filter(Boolean).join(' · '),
      (phone,live)=>card(repo,i,phone,live),{href,width:'420'});
  });
  for(let i=0;i<projects.length;i+=2)rows.push(projects.slice(i,i+2));
  const split=rows.length,notes=engineeringNotes(profile,featured);
  const facts=`${count(a.total,'contribution')} over ${count(a.active,'active day')} in the last 365 days through ${profile.through}.`;
  rows.push([tile('history','Race History. '+facts,history,{href:base+'?tab=overview'})]);
  rows.push([tile('behind','Behind the circuit · I built this profile with animated SVGs. GitHub Actions refreshes the data every six hours.',phone=>section(phone,true),{href:base+'/'+profile.login+'/blob/main/scripts/README.md#how-the-circuit-works'})]);
  const block=group=>'<p align="center">'+group.map(row=>row.join('')).join('<br>')+'</p>\n';
  const md=notes?block(rows.slice(0,split))+'\n'+notes+'\n\n'+block(rows.slice(split)):block(rows);
  const outputs={'README.md':md};
  for(const [file,svg] of Object.entries(files))outputs[file]=svg.replace(/[ \t]+$/gm,'');
  return outputs;
}
function saved() {
  return {profile:JSON.parse(read('data/profile.json')),avatar:read('data/avatar')};
}
async function build(live=false){
  const data=live?await collect('Khush-Ojha',process.env.GITHUB_TOKEN):saved();
  const outputs=assemble(data.profile,data.avatar);
  if(live) {
    outputs['data/profile.json']=JSON.stringify(data.profile,null,2)+'\n';
    outputs['data/avatar']=data.avatar;
  }
  // Prepare every image in memory before writing. A failed API call leaves the last build intact.
  fs.mkdirSync(path.join(root,'assets'),{recursive:true});
  for(const [name,content] of Object.entries(outputs)){
    fs.writeFileSync(path.join(root,name),content);
  }
  for(const name of fs.readdirSync(path.join(root,'assets'))){
    if(/^((project-[1-4]|featured|pit|highlights|highlight-[1-3])(-phone)?(-still)?|x|linkedin|activity(-small)?|builds(-small)?|driver-small)\.svg$/.test(name)&&!outputs['assets/'+name]){
      fs.unlinkSync(path.join(root,'assets',name));
    }
  }
  console.log('Rendered '+data.profile.login+' through '+data.profile.through);
}
if(require.main===module)build(process.argv.includes('--refresh')).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={assemble,saved,build,portrait,sky};
