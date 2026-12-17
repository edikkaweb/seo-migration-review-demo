# Migration SEO · Edikka

**[Faire le labo en français](https://www.edikka.com/bibliotheque/controle-migration-seo#experiment)** · **[Open the English lab](https://www.edikka.com/en/library/seo-migration-review#experiment)**

[Résultats et fichiers FR](https://edikkaweb.github.io/seo-migration-review-demo/) · [Results and files EN](https://edikkaweb.github.io/seo-migration-review-demo/index-en.html)

Sur 100 anciennes URL, les 14 absentes du plan fictif représentent 3 100 des 10 000 clics connus. La correction ajoute 14 décisions de conservation. Dans un autre fichier, deux décisions sur deux sont renseignées et les redirections forment une boucle. La couverture seule ne valide aucune migration.

The fictional plan omits 14 of 100 URLs accounting for 3,100 of 10,000 recorded clicks. The revised plan adds 14 explicit keep decisions. The two-URL counterexample has full coverage and a redirect loop. No site is crawled and no loss of traffic is predicted.

## Reproduire les résultats / Reproduce the results

Node.js ≥ 22.12.0. Run the following in a clean checkout.

```sh
npm ci
npm run verify
npm run preview:pages
```

[FR en local](http://127.0.0.1:4179/seo-migration-review-demo/) · [EN locally](http://127.0.0.1:4179/seo-migration-review-demo/index-en.html)

La commande de vérification reconstruit les quatre cas, les sept CSV et les rapports à partir des sources, puis vérifie leurs résultats et empreintes. Dans `build/pages`, lancez `shasum -a 256 -c SHA256SUMS.txt` pour contrôler les fichiers.

Verification rebuilds all four cases, seven CSVs and reports from source and checks the results and file hashes. From `build/pages`, run `shasum -a 256 -c SHA256SUMS.txt` to check integrity. The files are synthetic. Hashes establish byte equality with the list, not authorship. Original decision notes are in French. See [method](METHOD.md), [tests](TESTING.md), [licence](LICENSE).

## Application française hors ligne



Node.js ≥ 22.12.0, npm. Depuis ce dossier :

```sh
npm ci
npm run verify
npm run preview
```

Ouvrir `http://127.0.0.1:4179/seo-migration-review-demo/`. L’aperçu sert exclusivement `dist/` pour l’application française hors ligne. `PORT=4191 npm run preview` permet un autre port. Une ouverture directe en `file://` ne charge pas les workers de manière fiable : utiliser l’aperçu HTTP.

- **Ouvrir l’exemple** : résultats calculés et preuves.
- **Mes fichiers CSV** : importer, vérifier séparateur et correspondance des colonnes, préciser les bases des URL relatives, confirmer puis analyser.
- **Exporter** : plan annoté + URL à résoudre + manifeste facultatif. Corriger dans le tableur puis réimporter.

Plan : `source_url,decision,target_url,planned_status,reason`. Seule source_url est toujours requise. Les colonnes ancienne/nouvelle URL peuvent être associées manuellement. Inventaire : `url,clicks`, clics facultatifs. Les en-têtes homonymes sont conservés et numérotés.

Les [libellés des décisions](METHOD.md) sont reconnus en français et en anglais. Dans Excel, choisissez « Enregistrer sous » puis « CSV UTF-8 ».

CSV UTF-8 avec/sans BOM, virgule/point-virgule/tabulation, CRLF/LF, champs cités et multilignes. Ni Excel, ZIP, API Search Console ni syntaxe Apache/nginx. Limites : 50 000 enregistrements hors en-tête, 20 Mio, 128 colonnes par fichier. La capacité mesurée figure dans [TESTING](TESTING.md).

## Commandes

```sh
npm run typecheck       # TypeScript strict
npm test                # moteur, imports, URL, export, 50 000 sauts
npm run fixtures        # générateur déterministe
npm run build           # dist + HTML initial calculé depuis le même moteur
npm run benchmark       # mesure locale parseur/moteur/exports
npm run test:browser    # aperçu actif ; Chromium + Firefox, réseau/hors ligne
```

Installer les moteurs de test si nécessaire : `npx playwright install chromium firefox`. Par défaut macOS utilise Chrome installé pour Chromium ; en CI les moteurs Playwright sont employés. Les données de tests sont synthétiques. `ENGINE=firefox npm run test:browser` limite un diagnostic à un moteur.

## Architecture et confidentialité

### Matrices Edikka FR et EN

Les CSV de l’Insight peuvent être importés sans renommer les colonnes. `HTTP attendu` / `Expected HTTP` est prioritaire sur le statut d’avancement. Les décisions `Conserver`, `Rediriger 301` / `301 redirect`, `Consolider`, `404`, `410` et `À analyser` / `Investigate` sont interprétées explicitement. Toute autre valeur non reconnue reste inconnue. La correspondance reste visible et doit être confirmée ; le fichier original et toutes ses colonnes sont conservés dans l’export, avec la décision interprétée en colonne ajoutée. Une couverture documentaire complète ne valide ni le contenu ni une réponse HTTP réelle.

`node tests/browser-matrix.mjs` rejoue l’import, le téléchargement et le réimport FR/EN dans Chromium et Firefox contre l’aperçu local.

TypeScript sans framework. Papa Parse 5.5.3 est la seule dépendance embarquée. esbuild produit `app.js` et `worker.js`, tous deux locaux. Le moteur est indépendant du DOM. Parsing, rapprochement, graphe, résultats filtrés et exports sont exécutés dans le worker. Aucune police distante, CDN ou télémétrie.

Les fichiers restent en mémoire. Ni localStorage, sessionStorage, IndexedDB, cookie applicatif ni service worker. Aucune URL importée n’est cliquable ou chargée. La remise à zéro retire les références et révoque les URL objet, sans promettre d’effacement forensique. Un téléchargement volontaire contient des données du projet.

Le rapport devient obsolète dès que les entrées changent. Les pourcentages sont suspendus si le dénominateur n’est pas fiable. Les clics inconnus ne valent pas zéro. Le manifeste n’embarque pas les lignes CSV mais inclut noms des fichiers, contexte saisi et bases déclarées.

## Publication

Le dépôt public est [edikkaweb/seo-migration-review-demo](https://github.com/edikkaweb/seo-migration-review-demo). Le workflow contrôle le moteur, construit les fichiers statiques, teste Chromium et Firefox, puis publie exclusivement `build/pages/` sur GitHub Pages. Le statut de la livraison est consultable dans [Actions](https://github.com/edikkaweb/seo-migration-review-demo/actions). Voir [DEPLOYMENT](docs/DEPLOYMENT.md) pour reproduire la publication. Aucun fichier CSV utilisateur ne doit être ajouté au dépôt.

Documentation : [METHOD](METHOD.md), [TESTING](TESTING.md), [CHANGELOG](CHANGELOG.md), [texte de bibliothèque](docs/LIBRARY-COPY.md). Le code original est fourni sous MIT avec attribution Edikka ; licences des dépendances conservées dans [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md).
