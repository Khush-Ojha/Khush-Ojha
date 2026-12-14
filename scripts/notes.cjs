'use strict';
const {includesProject,xml}=require('./stats.cjs');
// Link to the exact revisions that demonstrate each decision.
const notes=[
  ['DNS-Resolver','When a cached answer expires','4ec55ce5ef533d0367ef6d4e6bc3d88d303185c8/main.go#L24-L44',
    'I check the expiry time on every lookup. A stale entry counts as a miss, so the resolver can query again without waiting for a cleanup task. The cache lasts for one process.'],
  ['Load-Balancer','When a server drops out','7ed1893770a2b18a73bcc4556dca15ea51652193/main.go#L51-L124',
    'The proxy marks a failed server down and returns HTTP 503 for that request. Later requests skip it until a TCP check succeeds. A read/write lock lets requests read the health flag while keeping updates exclusive.'],
  ['Mini-ORM','What TypeScript can’t check at runtime','ef86532d789bc37e9445d1debbe56e18b857c872/src/validation.ts#L3-L25',
    'TypeScript infers record types from the schema, but those checks end at compile time. I check incoming values again before writing them. For example, a Date object can still hold an invalid timestamp.'],
  ['Go-Key-Value','What survives a restart','e90404608a874d9aef6bba4ebf67f64a47b6e3aa/main.go#L61-L93',
    'I replay an append-only log before accepting connections. One limitation is that replay restores temporary keys without their expiry. To preserve the original deadline, I would log an absolute timestamp and skip expired entries.']
];
function engineeringNotes(profile,featured){
  if(profile.login.toLowerCase()!=='khush-ojha')return '';
  const entries=featured.filter(r=>includesProject(r,profile.login)).map(r=>notes.find(n=>n[0]===r.name)).filter(Boolean);
  if(!entries.length)return '';
  return '<details>\n<summary><strong>Engineering notes</strong> · Design decisions and trade-offs</summary>\n\n'+
    entries.map(([name,label,source,body])=>`<p><strong>${name} · <a href="https://github.com/${profile.login}/${name}/blob/${source}">${xml(label)}</a></strong><br>\n${xml(body)}</p>`).join('\n\n')+
    '\n\n</details>';
}
module.exports={engineeringNotes};
