import test from 'node:test';
import assert from 'node:assert/strict';
import {parse,suggest} from '../.compiled/csv.js';
import {analyze} from '../.compiled/engine.js';
import {fixtures} from '../.compiled/fixtures.js';
import {inspect} from '../.compiled/inspect.js';
import {exportPlan} from '../.compiled/export.js';
const review=(p,i)=>analyze(p,suggest(p.headers,'plan'),i,suggest(i.headers,'inventory'));
const q={view:'unresolved',query:'',page:0,sort:'descending',filter:'all'};
test('Order, BOM and separator do not change the result',()=>{
 const f=fixtures();
 for(const separator of [',',';','\t']){
   function load(key){
     const [header,...rows]=f[key].split('\r\n');
     return parse('\uFEFF'+[header,...rows.reverse()].join('\r\n').replaceAll('";"','"'+separator+'"'),key);
   }
   const r=review(load('plan-exemple.csv'),load('inventaire-exemple.csv'));
   assert.equal(r.metrics.unresolvedShare,31);
   const v=inspect(r,q);
   assert.equal(v.rows.length,14);
   assert.equal(v.rows[0].clicks,500);
   assert.equal(v.rows[0].decision,'unresolved');
   assert.ok(v.rows[0].issues.includes('INVENTORY_UNRESOLVED'));
 }
});
test('Duplicate inventory suspends coverage. Escape formula cells on export.',()=>{
 const p=parse('source_url;decision;reason\nhttps://ex.example/a;keep;=1+1','p',';');
 const i=parse('url;clicks\nhttps://ex.example/a;2\nhttps://ex.example/a;3','i',';');
 const r=review(p,i);
 assert.equal(r.metrics.calculable,false);
 assert.equal(r.metrics.coverage,null);
 assert.equal(exportPlan(r,';').neutralized,1);
});
test('A complete three-way loop still blocks all three starting points',()=>{
 const rows=['a','b','c'];
 const p=parse('source_url;target_url;decision;planned_status\n'+rows.map((s,i)=>'https://ex.example/'+s+';https://ex.example/'+rows[(i+1)%3]+';redirect;301').join('\n'),'p',';');
 const i=parse('url;clicks\n'+rows.map(s=>'https://ex.example/'+s+';9').join('\n'),'i',';');
 const r=review(p,i);
 assert.equal(r.metrics.coverage,100);
 assert.equal(r.findings.filter(f=>f.code==='GRAPH_CYCLE').length,3);
 const filtered=inspect(r,{...q,view:'findings',query:'/b'});
 assert.ok(filtered.rows.some(f=>f.urls.includes('https://ex.example/a')));
});
test('French and English labels resolve to the documented decisions',()=>{
 const values={keep:['conserver'],redirect:['REDIRIGER','rediriger  301','301','308'],remove:['retirer','supprimer'],consolidate:['fusionner','consolider','merge'],undecided:['à décider','sans décision','pending','unassigned']};
 for(const [decision,labels] of Object.entries(values))for(const label of labels){
  const to=['redirect','consolidate'].includes(decision)?'https://ex.example/b':'';
  const p=parse('source_url;decision;target_url;reason\nhttps://ex.example/a;'+label.normalize('NFD')+';'+to+';test','p',';');
  const r=analyze(p,suggest(p.headers,'plan'));
  assert.equal(r.plan[0].decision,decision,label);
  assert.equal(r.plan[0].complete,decision!=='undecided',label);
  assert.ok(exportPlan(r,';').text.includes(label.normalize('NFD')));
 }
});
test('Unknown decision or invalid URL each yield a single actionable error',()=>{
 for (const [line,code] of [['constructor;;301','DECISION_UNKNOWN'],['__proto__;;301','DECISION_UNKNOWN'],['mystery;;301','DECISION_UNKNOWN'],['redirect;bad host;301','TARGET_INVALID'],['redirect;;301','TARGET_MISSING']]) {
  const p=parse('source_url;decision;target_url;planned_status\nhttps://ex.example/a;'+line,'p',';');
  const r=analyze(p,suggest(p.headers,'plan'));
  assert.deepEqual(r.findings.filter(f=>f.severity==='error').map(f=>f.code),[code]);
 }
});
test('Prioritise errors and group relative URL notes without changing exports or references',()=>{
 const f=fixtures(),base='https://anomalies.atelier.example/';
 const p=parse(f['plan-anomalies.csv']),i=parse(f['inventaire-anomalies.csv']);
 const r=analyze(p,suggest(p.headers,'plan'),i,suggest(i.headers,'inventory'),{sourceBase:base,targetBase:base});
 const before=exportPlan(r,';').text, findings=inspect(r,{...q,view:'findings'});
 assert.equal(findings.rows.filter(v=>v.code==='URL_RELATIVE').length,1);
 assert.equal(findings.rows.find(v=>v.code==='URL_RELATIVE').occurrences,53);
 assert.ok(findings.rows.slice(0,8).every(v=>v.severity==='error'));
 assert.equal(findings.rows[8].severity,'review');
 assert.equal(exportPlan(r,';').text,before);
 assert.ok(inspect(r,{...q,view:'plan'}).rows[0].issues.includes('GRAPH_CYCLE'));
 const subset=inspect(r,{...q,view:'findings',filter:'info',query:'/guide'});
 assert.ok(subset.rows[0].occurrences<53);
});
