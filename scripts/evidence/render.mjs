import {createHash} from 'node:crypto';
const base='https://edikkaweb.github.io/seo-migration-review-demo/';
const repo='https://github.com/edikkaweb/seo-migration-review-demo';
export function render(lang, reports) {
  const en=lang==='en',t=(fr,english)=>en?english:fr;
  const url=base+(en?'index-en.html':'');
  const lab='https://www.edikka.com'+t('/bibliotheque/controle-migration-seo','/en/library/seo-migration-review');
  const title=t('Migration SEO · Quatre plans à reproduire — Edikka','SEO migration · Four reproducible plans — Edikka');
  const description=t('Sur 100 URL fictives, les 14 absentes du plan ont reçu 3 100 clics sur 10 000. Rejouez le calcul et le cas d’une boucle avec les CSV et les rapports.', 'The 14 missing URLs in a fictional set of 100 received 3,100 out of 10,000 clicks. Reproduce the results and a redirect loop with the CSV and JSON files.');
  const labels={main:t('Plan initial','Initial plan'),completed:t('Plan complété','Completed plan'),loop:t('Boucle','Loop'),anomalies:t('Anomalies','Issues')};
  const sourceNames={'plan-exemple':labels.main,'plan-complete':labels.completed,'inventaire-exemple':t('Inventaire des 100 URL','Inventory of 100 URLs'),'plan-boucle':t('Boucle · plan','Loop · plan'),'inventaire-boucle':t('Boucle · inventaire','Loop · inventory'),'plan-anomalies':t('Anomalies · plan','Issues · plan'),'inventaire-anomalies':t('Anomalies · inventaire','Issues · inventory')};
  const sources=Object.keys(sourceNames).map(key=>'fixtures/'+key+'.csv');
  const data=JSON.stringify({'@context':'https://schema.org','@type':'Dataset','@id':url+'#dataset',url,name:title,description,
    inLanguage:lang,creator:{'@type':'Organization',name:'Edikka',url:'https://www.edikka.com/'},
    isBasedOn:repo,license:repo+'/blob/main/LICENSE',distribution:[...sources,...Object.keys(reports).map(id=>'results/'+id+'.json')].map(path=>({'@type':'DataDownload',contentUrl:base+path,encodingFormat:path.endsWith('csv')?'text/csv':'application/json'}))});
  const hash=createHash('sha256').update(data).digest('base64');
  const matrix=reports.main.urls.map(u=>u.decision==='unresolved'?'<i class="hit"></i>':'<i></i>').join('');
  const totals=Object.entries(reports).map(([id,r])=>`<tr><th scope="row">${labels[id]}</th><td>${r.metrics.documented} / ${r.metrics.total}</td><td>${r.metrics.unresolvedClicks.toLocaleString(lang)} / ${r.metrics.knownClicks.toLocaleString(lang)}${id==='anomalies'?' *':''}</td><td><a href="results/${id}.json" download aria-label="JSON · ${labels[id]}">JSON</a></td></tr>`).join('');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="fr" href="${base}">
<link rel="alternate" hreflang="en" href="${base}index-en.html">
<link rel="alternate" hreflang="x-default" href="${base}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<link rel="stylesheet" href="evidence.css">
<script type="application/ld+json">${data}</script>
</head>
<body>
<a class="skip" href="#main">${t('Aller aux résultats','Skip to results')}</a>
<header><strong>Edikka<span>.</span></strong><span>${t('Migration SEO','SEO migration')}</span>
<nav aria-label="Navigation"><a href="#results">${t('Résultats','Results')}</a><a href="#methode">${t('Reproduire','Reproduce')}</a><a href="${t('index-en.html','./')}" lang="${t('en','fr')}" hreflang="${t('en','fr')}">${t('English','Français')}</a></nav></header>
<main id="main">
<div class="hero">
<div><p class="label">${t('Données fictives · Quatre plans','Synthetic data · Four plans')}</p>
<h1>${t('14 URL oubliées.','14 missing URLs.')} <em>${t('31 % des clics.','31% of clicks.')}</em></h1>
<p class="lead">${t('Aucune boucle dans le plan initial. Pourtant, il manque une décision pour 14 anciennes adresses. L’inventaire permet de les retrouver et de compter leurs clics.', 'The initial plan has no loops. Yet 14 old URLs have no decision. The inventory reveals which URLs are missing and how many clicks they received.')}</p>
<div class="actions" id="outil"><a class="btn" href="${lab}#experiment">${t('Faire le labo sur Edikka','Try the lab on Edikka')}</a><a href="${repo}">${t('Code sur GitHub','Source on GitHub')}</a></div>
</div>
<figure><figcaption>${t('Plan initial · 100 anciennes adresses','Initial plan · 100 old URLs')}</figcaption>
<div class="matrix" aria-hidden="true">${matrix}</div>
<p class="key"><span>${t('86 avec décision','86 assigned')}</span><span>${t('14 sans décision','14 unassigned')}</span></p>
<p class="readout">${t('Clics de ces 14 pages','Clicks on those 14 pages')} <strong>${t('3 100 sur 10 000','3,100 of 10,000')}</strong></p>
<p class="note">${t('13 pages à 200 clics et une à 500. Les clics passés ne permettent pas de prédire une perte de trafic.', '13 pages with 200 clicks each and one with 500. Past clicks cannot tell us whether traffic will drop.')}</p>
</figure>
</div>
<section id="results"><div><p class="label">01 / ${t('Résultats','Results')}</p>
<h2 id="results-heading">${t('Une décision pour chaque URL. Et ensuite ?', 'Every URL has a decision. Now what?')}</h2>
<p>${t('Le plan complété conserve les 14 pages à leur adresse. Les décisions de conservation passent de 60 à 74. Les 18 redirections, 5 fusions et 3 retraits restent identiques.','The revised plan keeps the 14 pages at their original URLs. Keep decisions rise from 60 to 74. The 18 redirects, 5 mergers and 3 removals stay the same.')}</p>
<p>${t('Deux contrôles signalent un même regroupement, au premier saut et à la destination finale. Cinq fiches mènent au même guide. Son contenu reste à vérifier.','Two checks flag the same group at the first hop and final destination. Five pages lead to one guide. Its content still needs checking.')}</p>
</div><div><table><caption>${t('Quatre essais à télécharger','Download the four runs')}</caption>
<thead><tr><th scope="col">${t('Cas','Case')}</th><th scope="col">${t('URL avec décision','Assigned URLs')}</th><th scope="col">${t('Clics sans décision','Unassigned clicks')}</th><th scope="col">${t('Rapport','Report')}</th></tr></thead>
<tbody>${totals}</tbody></table>
<p class="note">* ${t('Une valeur manque et une est invalide. Les 210 clics représentent 12,6 % des 1 670 clics connus. La part réelle est inconnue.', 'One value is missing and one is invalid. The 210 clicks account for 12.6% of 1,670 recorded clicks. The actual share is unknown.')}</p>
<p><strong>${t('Contre-exemple','Counterexample')}</strong> · ${t('A renvoie vers B et B vers A. Les deux décisions sont inscrites. Le visiteur tourne en boucle.', 'A redirects to B and B to A. Both decisions are recorded. Visitors are stuck in a loop.')}</p></div></section>
<section id="methode"><div><p class="label">02 / ${t('Reproduction','Reproduction')}</p>
<h2 id="method-title">${t('Refaire les calculs','Repeat the checks')}</h2>
<p>${t('Téléchargez les fichiers ou utilisez le dépôt avec Node.js 22.12 ou plus récent. La commande de vérification teste le moteur et reconstruit ces pages.', 'Download the files or use the repository with Node.js 22.12 or later. Verification tests the engine and regenerates these pages.')}</p>
<pre><code>npm ci
npm run verify
cd build/pages
shasum -a 256 -c SHA256SUMS.txt</code></pre>
<p>${t('Moteur','Engine')} ${reports.main.application} · ${t('Méthode','Method')} ${reports.main.method} · <a href="SHA256SUMS.txt">SHA-256</a></p>
<p class="note">${t('Les empreintes permettent de comparer les fichiers à cette liste. Elles ne certifient pas l’identité de l’auteur.', 'Hashes compare your files to this list. They do not authenticate the author.')}</p></div>
<div id="imports"><h3>${t('Sept fichiers CSV','Seven CSV files')}</h3>
${Object.entries(sourceNames).map(([k,label])=>`<p class="files"><a href="fixtures/${k}.csv" download>${label} (CSV)</a></p>`).join('')}
<p class="note">${t('Les motifs d’origine sont en français. Pour les deux fichiers d’anomalies, indiquez cette base pour les sources et les destinations.', 'Original notes are in French. For both issue files, use this base for sources and destinations.')} <code>https://anomalies.atelier.example/</code></p>
<p><a href="${lab}?mode=files#experiment">${t('Vérifier mes fichiers sur Edikka','Check my files on Edikka')}</a></p>
</div></section>
</main><footer><strong>Edikka</strong><span><time datetime="2026-12-17">${t('17 décembre 2026','17 December 2026')}</time> · <a href="${repo}/blob/main/CHANGELOG.md">v${reports.main.application}</a></span><a href="docs/METHOD.md" hreflang="fr">${t('Méthode','Method (FR)')}</a><a href="docs/LICENSE">${t('Licence MIT','MIT licence')}</a><a href="${repo}/blob/main/TESTING.md">${t('Protocole de test','Test protocol (FR)')}</a></footer>
</body></html>`;
}
