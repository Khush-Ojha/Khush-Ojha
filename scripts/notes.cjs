'use strict';
const {includesProject,xml}=require('./stats.cjs');
const {review}=require('./review.cjs');
function engineeringNotes(profile,featured,checked=review(profile,featured)){
  if(profile.login.toLowerCase()!=='khush-ojha')return '';
  const entries=featured.flatMap((repo,index)=>{
    const note=checked.projects.get(repo.name)?.note;
    if(!note||!includesProject(repo,profile.login))return [];
    const [name,question,source,...lines]=note;
    const labels=['Problem','Implementation','Trade-off','Next step'];
    const bullets=lines.map((line,i)=>'<li><strong>'+labels[i]+'</strong> — '+xml(line)+'</li>').join('\n');
    const link='https://github.com/'+profile.login+'/'+name+'/blob/'+source;
    return ['<h4><samp>P0'+(index+1)+'</samp> · '+name+' · '+xml(question)+'</h4>\n<ul>\n'+bullets+
      '\n</ul>\n<p><a href="'+link+'">View implementation ↗</a></p>'];
  });
  if(!entries.length)return '';
  return '<details>\n<summary><strong>Engineering notes</strong> · Design trade-offs</summary>\n\n'+entries.join('\n\n')+'\n\n</details>';
}
module.exports={engineeringNotes};
