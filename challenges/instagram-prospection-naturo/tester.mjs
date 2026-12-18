// Tests your app like the robot does, then scores it on the 8 labelled examples.
// Usage: node tester.mjs https://votre-application.example   (or http://localhost:3000)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const R = createRequire(import.meta.url)('../../scripts/regles.js');
const app = (process.argv[2] || '').replace(/\/+$/, '');
if (!app) { console.error('Usage : node tester.mjs <adresse de votre application>'); process.exit(2); }

const commentaires = JSON.parse(fs.readFileSync(path.join(here, 'donnees/commentaires.json'), 'utf8'));
const exemples = JSON.parse(fs.readFileSync(path.join(here, 'donnees/exemples-etiquetes.json'), 'utf8'));

const t0 = Date.now();
const res = await fetch(`${app}/api/banc`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ commentaires }), signal: AbortSignal.timeout(120000),
});
console.log(`HTTP ${res.status} en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const data = await res.json();
const errors = R.checkBanc(data, commentaires.map((c) => c.id));
if (errors.length) { console.log('NON CONFORME :'); errors.forEach((e) => console.log(`- ${e}`)); process.exit(1); }
console.log('Format conforme : le robot acceptera ce rendu.');

const rows = new Map((Array.isArray(data) ? data : data.resultats).map((r) => [r.id, r]));
let ok = 0;
for (const ex of exemples) {
  const got = rows.get(ex.id)?.decision;
  if (got === ex.decision_attendue) ok++;
  else console.log(`  ${ex.id} : attendu ${ex.decision_attendue}, reçu ${got}`);
}
console.log(`Exemples étiquetés : ${ok}/${exemples.length} justes (indicatif : la note porte sur un lot caché).`);
const perDay = {};
for (const r of rows.values()) if (r.decision === 'contacter') perDay[r.jour] = (perDay[r.jour] || 0) + 1;
const over = Object.entries(perDay).filter(([, n]) => n > 4);
console.log(over.length ? `Budget dépassé les jours ${over.map(([d]) => d).join(', ')}` : 'Budget de 4 contacts par jour respecté.');
const long = [...rows.values()].filter((r) => r.decision === 'contacter' && r.commentaire.length > 220);
if (long.length) console.log(`${long.length} commentaire(s) de plus de 220 caractères.`);
