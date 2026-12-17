'use strict';
const {includesProject,xml}=require('./stats.cjs');
// Link to the exact revisions that demonstrate each decision.
const notes=[
  ['DNS-Resolver','When should a cached address expire?','4ec55ce5ef533d0367ef6d4e6bc3d88d303185c8/main.go#L24-L44',
    'A cached IPv4 address can go stale.',
    'I use the DNS time to live to set a deadline and treat expired entries as cache misses.',
    'The cache lives in memory, so each command starts empty.',
    'Support multiple lookups per process and test reuse across queries.'],
  ['Load-Balancer','What happens when a backend fails?','7ed1893770a2b18a73bcc4556dca15ea51652193/main.go#L51-L124',
    'A backend can fail during a request.',
    'I return HTTP 503 for that request and mark the server down so later requests skip it.',
    'A successful TCP connection can hide an unhealthy application.',
    'Check an HTTP readiness endpoint before routing traffic back.'],
  ['Mini-ORM','What can slip past TypeScript?','ef86532d789bc37e9445d1debbe56e18b857c872/src/validation.ts#L3-L25',
    'Incoming records can violate the schema at runtime.',
    'I check required fields, value types and date validity before writes.',
    'A valid date becomes a string when saved as JSON.',
    'Restore dates from the schema and test a full save and reload.'],
  ['Go-Key-Value','Which values survive a restart?','e90404608a874d9aef6bba4ebf67f64a47b6e3aa/main.go#L61-L93',
    'An in-memory map loses its contents on restart.',
    'I replay the write log in order before accepting connections, so the last write wins.',
    'Temporary keys currently lose their expiry on restart.',
    'Store absolute expiry times and skip expired keys during replay.']
];
function engineeringNotes(profile,featured){
  if(profile.login.toLowerCase()!=='khush-ojha')return '';
  const entries=featured.flatMap((repo,index)=>{
    const note=notes.find(n=>n[0]===repo.name);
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
