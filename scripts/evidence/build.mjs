import { mkdir, readFile, writeFile, rm, cp, readdir } from 'node:fs/promises';
import {relative} from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { parse, suggest } from '../../.compiled/csv.js';
import { analyze } from '../../.compiled/engine.js';
import { VERSION, METHOD_VERSION } from '../../.compiled/types.js';
import { render } from './render.mjs';

const root='build/pages/';
const digest=b=>createHash('sha256').update(b).digest('hex');
await rm(root,{force:true,recursive:true});
await mkdir(root+'results',{recursive:true});
for (const name of ['fixtures','docs']) await cp('dist/'+name,root+name,{recursive:true});
await cp('scripts/evidence/evidence.css',root+'evidence.css');
const reports={};
for (const [name,plan,inventory] of [
  ['main','exemple','exemple'],['completed','complete','exemple'],
  ['loop','boucle','boucle'],['anomalies','anomalies','anomalies']
]) {
  const sources={};
  async function file(key) {
    const path='fixtures/'+key+'.csv';
    const b=await readFile(root+path);
    sources[path]=digest(b);
    return parse(b.toString('utf8'),key+'.csv');
  }
  const p=await file('plan-'+plan), inv=await file('inventaire-'+inventory);
  const base='https://anomalies.atelier.example/';
  const r=analyze(p,suggest(p.headers,'plan'),inv,suggest(inv.headers,'inventory'),
    name==='anomalies'?{sourceBase:base,targetBase:base}:{});
  assert.equal(r.metrics.calculable,true);
  const data={scenario:name,synthetic:true,application:VERSION,method:METHOD_VERSION,
    sources,settings:r.options,metrics:r.metrics,
    findings:r.findings.map(f=>({code:f.code,severity:f.severity,
      planRecords:f.planRows.map(i=>r.plan[i].record),inventoryRecords:f.inventoryRows.map(i=>r.inventory[i].record)})),
    urls:r.inventory.map(row=>({url:row.url.original,decision:row.category,clicks:row.clicks,clicksState:row.clicksState}))};
  reports[name]=data;
  await writeFile(root+'results/'+name+'.json',JSON.stringify(data,null,2)+'\n');
}
for (const lang of ['fr','en']) await writeFile(root+(lang==='fr'?'index.html':'index-en.html'),render(lang,reports));
const files=[];
for (const path of (await readdir(root,{recursive:true,withFileTypes:true})).filter(e=>e.isFile()).map(e=>e.parentPath+'/'+e.name).sort()){
  const b=await readFile(path);
  files.push({path:relative(root,path).split('\\').join('/'),bytes:b.length,sha256:digest(b)});
}
await writeFile(root+'build-manifest.json',JSON.stringify({application:VERSION,method:METHOD_VERSION,files},null,2)+'\n');
files.push({path:'build-manifest.json',sha256:digest(await readFile(root+'build-manifest.json'))});
await writeFile(root+'SHA256SUMS.txt',files.map(f=>f.sha256+'  '+f.path+'\n').join(''));
