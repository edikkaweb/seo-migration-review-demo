import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=p=>readFile('build/pages/'+p);
const files=new Map();
for(const line of (await read('SHA256SUMS.txt')).toString().trim().split('\n')){
  const [hex,path]=line.split('  ');
  assert.equal(hex,createHash('sha256').update(await read(path)).digest('hex'));
  files.set(path,hex);
}
for(const [id,expected] of Object.entries({
  main:[86,14,3100,10000,0,0,0,16], completed:[100,0,0,10000,0,0,0,2],
  loop:[2,0,0,100,0,0,2,2], anomalies:[17,2,210,1670,1,1,8,12]
})){
 const result=JSON.parse(await read('results/'+id+'.json'));
 const m=result.metrics;
 const tally=level=>result.findings.filter(f=>f.severity===level).length;
 assert.deepEqual([m.documented,m.unresolved,m.unresolvedClicks,m.knownClicks,m.missingClicks,m.invalidClicks,tally('error'),tally('review')],expected,id);
 for(const [path,hex] of Object.entries(result.sources))assert.equal(files.get(path),hex);
 if(id==='loop')assert.equal(result.findings.filter(f=>f.code==='GRAPH_CYCLE').length,2);
 if(['main','completed'].includes(id)) {
  assert.deepEqual(Object.values(m.categories).map(f=>f.count),[id==='main'?60:74,18,5,3,id==='main'?14:0]);
  assert.equal(result.findings.filter(f=>f.code.startsWith('CONCENTRATION')).length,2);
 }
}
for(const [file,lang,path] of [['index.html','fr','bibliotheque/controle-migration-seo'],['index-en.html','en','en/library/seo-migration-review']]){
 const html=(await read(file)).toString();
 assert.ok(html.includes('lang="'+lang+'"'));
 assert.ok(html.includes('https://www.edikka.com/'+path+'#experiment'));
 assert.ok(html.includes('https://www.edikka.com/'+path+'?mode=files#experiment'));
 assert.equal((html.match(/<i class="hit"/g)||[]).length,14);
 assert.equal(JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]).distribution.length,11);
 for(const [,href] of html.matchAll(/href="([^"]+)"/g)){
  if(href.startsWith('#'))assert.ok(html.includes('id="'+href.slice(1)+'"'),href);
  else if(href!=='SHA256SUMS.txt' && !href.startsWith('https:'))assert.ok(files.has(href==='./'?'index.html':href),href);
 }
}
console.log('Verified four reports, both editions and '+files.size+' checksums.');
