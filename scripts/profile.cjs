'use strict';
const fs=require('node:fs');
const path=require('node:path');
function parseProfile(source){
  const sections=new Map();
  for(const block of source.split(/^## /m).slice(1)){
    const [key,...lines]=block.split(/\r?\n/);
    sections.set(key.trim(),lines.join('\n').trim());
  }
  const paragraph=key=>(sections.get(key)||'').replace(/\s+/g,' ');
  const skills=(sections.get('Engine specifications')||'').split('\n').filter(Boolean).map(row=>{
    const fields=row.replace(/^-\s*/,'').split('|').map(s=>s.trim());
    if(fields.length!==2||!fields[0]||!fields[1])throw Error('Use - Group | Skill, Skill in scripts/profile.md');
    return {name:fields[0],items:fields[1].split(',').map(s=>s.trim()).filter(Boolean)};
  });
  return {role:paragraph('Role'),intro:paragraph('Introduction'),location:paragraph('Location'),workStyle:paragraph('Work preferences'),skills};
}
const settings=parseProfile(fs.readFileSync(path.join(__dirname,'profile.md'),'utf8'));
module.exports={parseProfile,settings};
