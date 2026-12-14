'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {xml}=require('./stats.cjs');
const {collect,avatarType}=require('./github.cjs');
const {createPanels,description,display}=require('./panels.cjs');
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
function picture(id,alt,width,small=true){
  const src=(suffix,media)=>`<source media="${media}" srcset="./assets/${id}${suffix}.svg">`;
  const motion=id==='circuit'?
    src('-phone-still','(max-width: 760px) and (prefers-reduced-motion: reduce)')+src('-still','(prefers-reduced-motion: reduce)'):'';
  const img=`<img src="./assets/${id}.svg" alt="${xml(alt)}" width="${width}">`;
  return small?`<picture>${motion}${src('-phone','(max-width: 760px)')}${img}</picture>`:img;
}
function assemble(profile,avatar,settings){
  const {specs,specsTitle,section,links,base,featured,hero,heroTitle,bio,bioTitle,contact,card,history,activity}=createPanels(profile,portrait(avatar),sky,settings);
  const repo=base+"?tab=repositories";
  const files={},blocks=[];
  for(const phone of [false,true]){
    const s=phone?'-phone':'';
    files['circuit'+s]=hero(phone,0,true);
    files['circuit'+s+'-still']=hero(phone,0,false);
    files['driver'+s]=bio(phone);
    files['history'+s]=history(phone);
    files['specs'+s]=specs(phone);
    if(featured.length)files['featured'+s]=section(phone);
    files['behind'+s]=section(phone,true);
    for(const c of links)files[c.id+s]=contact(c,phone);
  }
  blocks.push(anchor(repo,picture('circuit',heroTitle,'100%')));
  const labels=links.map(c=>anchor(c.href,picture(c.id,(c.name==='X'?'X '+c.handle:c.name)+(c.href?'':' (preview)'),'25%')));
  blocks.push(picture('driver',bioTitle,'100%')+'<br>'+labels.join(''));
  blocks.push(picture('specs',specsTitle,'100%'));
  if(featured.length)blocks.push(picture('featured','Featured builds','100%'));
  const cards=featured.map((p,i)=>{
    const id='project-'+(i+1);
    files[id]=card(p,i);
    return anchor(base+'/'+encodeURIComponent(p.name),picture(id,display(p)+' · '+p.language+' · '+description(p),418,false));
  });
  for(let i=0;i<cards.length;i+=2)blocks.push(cards.slice(i,i+2).join(' '));
  const a=activity;
  const details=`${count(a.total,'contribution')} over ${count(a.active,'active day')} in the last 365 days through ${profile.through}. Current streak ${count(a.streak,'day')}. Longest streak ${count(a.longest,'day')}.`;
  blocks.push(anchor(base+'?tab=overview',picture('history',details,'100%')));
  blocks.push(anchor(base+'/'+profile.login+'/blob/main/scripts/README.md#how-the-circuit-works',picture('behind','Behind the circuit · How it works','100%')));
  const md=blocks.map(b=>`<p align="center">${b}</p>`).join('\n\n')+'\n';
  const outputs={'README.md':md};
  for(const [id,svg] of Object.entries(files))outputs['assets/'+id+'.svg']=svg.replace(/[ \t]+$/gm,'');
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
    if(/^(project-[1-4]|x|linkedin|activity(-small)?|builds(-small)?|driver-small)\.svg$/.test(name)&&!outputs['assets/'+name]){
      fs.unlinkSync(path.join(root,'assets',name));
    }
  }
  console.log('Rendered '+data.profile.login+' through '+data.profile.through);
}
if(require.main===module)build(process.argv.includes('--refresh')).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={assemble,saved,build,portrait,sky};
