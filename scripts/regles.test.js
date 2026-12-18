const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const R = require('./regles.js');

const ROOT = path.join(__dirname, '..');
const config = R.loadChallenge('instagram-prospection-naturo', ROOT);
const body = (fiche) =>
  `### Épreuve\n\ninstagram-prospection-naturo — Agent de prospection Instagram (École Naturo)\n\n### Fiche claudepartners.fr\n\n${fiche}\n\n### Règlement\n\n- [X] J'accepte`;
const form = R.parseForm(body('https://claudepartners.fr/prestataires/jean-dupont/'));
const inscrit = (number, author, fiche, extra = []) => ({ number, author, fiche, labels: ['inscrit', ...extra] });

test('challenge config is loaded and valid', () => {
  assert.equal(config.places, 3);
  assert.equal(R.loadChallenge('../etc', ROOT), null);
  assert.equal(R.loadChallenge('inconnu', ROOT), null);
});

test('issue form is parsed', () => {
  assert.equal(form.challenge, 'instagram-prospection-naturo');
  assert.equal(form.fiche, 'jean-dupont');
  assert.equal(R.parseForm(body('https://exemple.com/x')).fiche, null);
});

test('first registrations are accepted until 3 places', () => {
  const existing = [inscrit(1, 'a', 'fa'), inscrit(2, 'b', 'fb')];
  const d = R.decide({ config, form, author: 'c', existing, ficheStatus: 200 });
  assert.equal(d.ok, true);
  assert.equal(d.placesRestantes, 0);
});

test('fourth registration is refused', () => {
  const existing = [inscrit(1, 'a', 'fa'), inscrit(2, 'b', 'fb'), inscrit(3, 'c', 'fc')];
  const d = R.decide({ config, form, author: 'd', existing, ficheStatus: 200 });
  assert.equal(d.ok, false);
  assert.match(d.raison, /complète/);
});

test('expired and abandoned registrations free their place', () => {
  const existing = [inscrit(1, 'a', 'fa', ['expire']), inscrit(2, 'b', 'fb', ['abandon']), inscrit(3, 'c', 'fc')];
  assert.equal(R.decide({ config, form, author: 'd', existing, ficheStatus: 200 }).ok, true);
});

test('same GitHub account or same fiche cannot take two places', () => {
  const existing = [inscrit(1, 'Jean', 'autre')];
  assert.equal(R.decide({ config, form, author: 'jean', existing, ficheStatus: 200 }).ok, false);
  const existing2 = [inscrit(1, 'x', 'jean-dupont')];
  assert.equal(R.decide({ config, form, author: 'y', existing: existing2, ficheStatus: 200 }).ok, false);
});

test('unpublished fiche is refused, unreachable site is not', () => {
  assert.equal(R.decide({ config, form, author: 'z', existing: [], ficheStatus: 404 }).ok, false);
  assert.equal(R.decide({ config, form, author: 'z', existing: [], ficheStatus: 0 }).ok, true);
});

test('closed challenge is refused', () => {
  assert.equal(R.decide({ config: { ...config, ouvert: false }, form, author: 'z', existing: [], ficheStatus: 200 }).ok, false);
});

test('simultaneous requests: lowest issue numbers keep the places', () => {
  const issues = [inscrit(5, 'a', 'fa'), inscrit(9, 'b', 'fb'), inscrit(7, 'c', 'fc'), inscrit(8, 'd', 'fd')];
  assert.equal(R.keepsPlace(issues, 5, config), true);
  assert.equal(R.keepsPlace(issues, 8, config), true);
  assert.equal(R.keepsPlace(issues, 9, config), false);
});

test('pull request files must stay in the author folder', () => {
  const ok = R.checkFiles(['rendus/instagram-prospection-naturo/bob/sortie.json'], 'bob');
  assert.deepEqual(ok, { slug: 'instagram-prospection-naturo', errors: [] });
  assert.equal(R.checkFiles(['README.md'], 'bob').errors.length, 1);
  assert.equal(R.checkFiles(['rendus/instagram-prospection-naturo/alice/x.js'], 'bob').errors.length, 1);
  assert.equal(R.checkFiles(['rendus/a/bob/x', 'rendus/b/bob/y'], 'bob').errors.length, 1);
});

test('deadline is creation date plus duration', () => {
  assert.equal(R.deadline('2026-12-18T10:00:00Z', config).toISOString().slice(0, 10), '2027-01-01');
});

const renduBody = ({ app = 'https://agent.example.com', code = 'https://github.com/bob/agent', video = 'https://loom.com/share/x' } = {}) =>
  `### Épreuve\n\ninstagram-prospection-naturo — Agent de prospection Instagram (École Naturo)\n\n### Application\n\n${app}\n\n### Code\n\n${code}\n\n### Vidéo\n\n${video}`;

test('valid form submission passes', () => {
  assert.deepEqual(R.checkRendu(renduBody({ app: 'https://agent.example.com/' })), { slug: 'instagram-prospection-naturo', app: 'https://agent.example.com', errors: [] });
});

test('zip attachment counts as code', () => {
  assert.equal(R.checkRendu(renduBody({ code: '[agent.zip](https://github.com/user-attachments/files/123/agent.zip)' })).errors.length, 0);
});

test('missing app, code or video are reported', () => {
  assert.equal(R.checkRendu(renduBody({ app: 'http://agent.example.com' })).errors.length, 1);
  assert.equal(R.checkRendu(renduBody({ app: '_No response_' })).errors.length, 1);
  assert.equal(R.checkRendu(renduBody({ code: 'voir mon drive' })).errors.length, 1);
  assert.equal(R.checkRendu(renduBody({ video: '_No response_' })).errors.length, 1);
});

test('bench answer format', () => {
  const ok = [{ id: 'a', decision: 'contacter', commentaire: 'Et vous ?', jour: 1 }, { id: 'b', decision: 'ignorer' }];
  assert.deepEqual(R.checkBanc(ok, ['a', 'b']), []);
  assert.deepEqual(R.checkBanc({ resultats: ok }, ['a', 'b']), []);
  assert.equal(R.checkBanc(ok, ['a', 'b', 'c']).length, 1);
  assert.equal(R.checkBanc([{ id: 'a', decision: 'contacter' }], ['a']).length, 2);
  assert.equal(R.checkBanc({ foo: 1 }, ['a']).length, 1);
});
