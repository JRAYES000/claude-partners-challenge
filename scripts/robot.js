// GitHub glue, called from actions/github-script.
const R = require('./regles.js');
const fs = require('fs');
const path = require('path');

const fmt = (d) => d.toISOString().slice(0, 10);

async function listChallengeIssues(github, repo, slug) {
  const issues = await github.paginate(github.rest.issues.listForRepo, {
    ...repo,
    labels: `challenge:${slug}`,
    state: 'all',
    per_page: 100,
  });
  return issues
    .filter((i) => !i.pull_request)
    .map((i) => ({
      number: i.number,
      author: i.user.login,
      fiche: R.parseForm(i.body).fiche,
      labels: R.labelsOf(i),
      created_at: i.created_at,
    }));
}

async function ficheStatus(url) {
  try {
    const res = await fetch(url, { redirect: 'follow' });
    return res.status;
  } catch {
    return 0;
  }
}

async function comment(github, repo, number, body) {
  await github.rest.issues.createComment({ ...repo, issue_number: number, body });
}

async function inscription({ github, context }) {
  const repo = context.repo;
  const issue = context.payload.issue;
  const author = issue.user.login;
  const form = R.parseForm(issue.body);
  const config = R.loadChallenge(form.challenge);
  const existing = config ? await listChallengeIssues(github, repo, form.challenge) : [];
  const status = form.fiche ? await ficheStatus(form.ficheUrl) : 0;
  const d = R.decide({ config, form, author, existing, ficheStatus: status });

  if (!d.ok) {
    await comment(github, repo, issue.number, `Inscription refusée : ${d.raison}`);
    await github.rest.issues.addLabels({ ...repo, issue_number: issue.number, labels: ['refuse'] });
    await github.rest.issues.update({ ...repo, issue_number: issue.number, state: 'closed', state_reason: 'not_planned' });
    return;
  }

  const labels = ['inscrit', `challenge:${form.challenge}`];
  if (status !== 200) labels.push('fiche-a-verifier');
  await github.rest.issues.addLabels({ ...repo, issue_number: issue.number, labels });

  // Two requests may pass decide() at the same time: the lowest issue numbers keep the places.
  const after = await listChallengeIssues(github, repo, form.challenge);
  // The label listing can lag a few seconds behind addLabels.
  if (!after.some((i) => i.number === issue.number)) {
    after.push({ number: issue.number, author, fiche: form.fiche, labels, created_at: issue.created_at });
  }
  if (!R.keepsPlace(after, issue.number, config)) {
    for (const name of labels) {
      await github.rest.issues.removeLabel({ ...repo, issue_number: issue.number, name });
    }
    await comment(github, repo, issue.number, `Inscription refusée : épreuve complète (${config.places} places), une demande est arrivée juste avant la vôtre.`);
    await github.rest.issues.addLabels({ ...repo, issue_number: issue.number, labels: ['refuse'] });
    await github.rest.issues.update({ ...repo, issue_number: issue.number, state: 'closed', state_reason: 'not_planned' });
    return;
  }
  d.placesRestantes = Math.max(0, config.places - after.filter(R.isActive).length);
  await github.rest.issues.update({ ...repo, issue_number: issue.number, title: `Inscription : ${form.challenge} — ${author}` });
  const limite = fmt(R.deadline(issue.created_at, config));
  await comment(
    github,
    repo,
    issue.number,
    [
      `Place attribuée sur **${config.titre}**, @${author}.`,
      '',
      `- Date limite : **${limite}** (fin de journée UTC).`,
      `- Votre dossier : \`rendus/${form.challenge}/${author}/\`. Rien en dehors.`,
      `- Places restantes : ${d.placesRestantes}.`,
      '',
      `Énoncé : [challenges/${form.challenge}](../tree/main/challenges/${form.challenge}/).`,
      'Pour libérer la place : commentez `/abandon`.',
      status !== 200 ? '\nFiche non vérifiée automatiquement : elle sera contrôlée à la main.' : '',
    ].join('\n'),
  );
}

async function abandon({ github, context }) {
  const repo = context.repo;
  const issue = context.payload.issue;
  const c = context.payload.comment;
  if (c.body.trim() !== '/abandon') return;
  if (c.user.login !== issue.user.login) return;
  if (!R.isActive(issue)) return;
  await github.rest.issues.addLabels({ ...repo, issue_number: issue.number, labels: ['abandon'] });
  await comment(github, repo, issue.number, 'Place libérée. Merci de votre participation.');
  await github.rest.issues.update({ ...repo, issue_number: issue.number, state: 'closed', state_reason: 'not_planned' });
}

// The PR number comes from an untrusted artifact: it only counts if the PR head matches the run.
async function renduDepuisSignal({ github, context, number, headSha }) {
  if (!Number.isInteger(number) || number < 1) return;
  const { data: pr } = await github.rest.pulls.get({ ...context.repo, pull_number: number });
  if (pr.head.sha !== headSha || pr.state !== 'open') return;
  await rendu({ github, context, pr });
}

async function rendu({ github, context, pr }) {
  const repo = context.repo;
  const author = pr.user.login;
  if (process.env.RENDU_PAR_PR !== 'oui') {
    await github.rest.issues.addLabels({ ...repo, issue_number: pr.number, labels: ['rendu-invalide'] });
    await comment(github, repo, pr.number, `@${author}, les rendus ne passent plus par pull request : déposez l'adresse de votre application avec le [formulaire de rendu](https://github.com/${repo.owner}/${repo.repo}/issues/new?template=rendu.yml).`);
    return;
  }
  const files = (await github.paginate(github.rest.pulls.listFiles, { ...repo, pull_number: pr.number, per_page: 100 })).map(
    (f) => f.filename,
  );
  const { slug, errors } = R.checkFiles(files, author);
  let inscriptionIssue = null;
  if (slug) {
    const config = R.loadChallenge(slug);
    if (!config) errors.push(`L'épreuve \`${slug}\` n'existe pas.`);
    else {
      const mine = (await listChallengeIssues(github, repo, slug)).filter(
        (i) => i.author.toLowerCase() === author.toLowerCase() && R.isActive(i),
      );
      inscriptionIssue = mine[0] || null;
      if (!inscriptionIssue) errors.push(`\`${author}\` n'a pas de place active sur \`${slug}\`.`);
      else if (new Date() > R.deadline(inscriptionIssue.created_at, config)) {
        errors.push('La date limite est dépassée.');
      }
      if (!files.some((f) => f.endsWith(`/${author}/VIDEO.md`))) errors.push('`VIDEO.md` manque.');
      if (!files.some((f) => f.endsWith(`/${author}/PROCESS.md`))) errors.push('`PROCESS.md` manque.');
    }
  } else if (!errors.length) errors.push('Aucun fichier de rendu.');

  const labels = await github.rest.issues.listLabelsOnIssue({ ...repo, issue_number: pr.number });
  for (const l of labels.data.filter((l) => ['rendu-valide', 'rendu-invalide'].includes(l.name))) {
    await github.rest.issues.removeLabel({ ...repo, issue_number: pr.number, name: l.name });
  }
  if (errors.length) {
    await github.rest.issues.addLabels({ ...repo, issue_number: pr.number, labels: ['rendu-invalide'] });
    await comment(github, repo, pr.number, ['Rendu non conforme :', '', ...errors.map((e) => `- ${e}`), '', 'Corrigez puis poussez à nouveau.'].join('\n'));
    return;
  }
  await github.rest.issues.addLabels({ ...repo, issue_number: pr.number, labels: ['rendu-valide', `challenge:${slug}`] });
  await github.rest.issues.addLabels({ ...repo, issue_number: inscriptionIssue.number, labels: ['rendu'] });
  await comment(github, repo, pr.number, `Rendu conforme, rattaché à l'inscription #${inscriptionIssue.number}. Il sera noté après la date limite.`);
}

// Sends the public bench to <app>/api/banc and checks the answer format.
async function callBanc(app, slug, bancFile) {
  const file = path.join(process.cwd(), 'challenges', slug, bancFile);
  const commentaires = JSON.parse(fs.readFileSync(file, 'utf8'));
  const url = `${app}/api/banc`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'claude-partners-challenge-robot' },
      body: JSON.stringify({ commentaires }),
      signal: AbortSignal.timeout(120000),
    });
    if (!res.ok) return [`\`POST ${url}\` a répondu HTTP ${res.status}.`];
    let data;
    try { data = await res.json(); } catch { return [`\`POST ${url}\` n'a pas renvoyé de JSON.`]; }
    return R.checkBanc(data, commentaires.map((c) => c.id)).map((e) => `Banc d'essai : ${e}`);
  } catch (e) {
    return [`\`POST ${url}\` est injoignable ou a mis plus de 2 minutes (${e.name}).`];
  }
}

// Submission through the "Rendu" issue form: no fork, no git.
async function renduFormulaire({ github, context }) {
  const repo = context.repo;
  const issue = context.payload.issue;
  const author = issue.user.login;
  const { slug, app, errors } = R.checkRendu(issue.body);
  const config = R.loadChallenge(slug);
  let inscriptionIssue = null;
  if (!config) errors.unshift(`L'épreuve \`${slug}\` n'existe pas.`);
  else {
    if (config.banc && !errors.some((e) => e.includes('Application'))) {
      errors.push(...(await callBanc(app, slug, config.banc)));
    }
    const mine = (await listChallengeIssues(github, repo, slug)).filter(
      (i) => i.author.toLowerCase() === author.toLowerCase() && R.isActive(i) && i.labels.includes('inscrit'),
    );
    inscriptionIssue = mine[0] || null;
    if (!inscriptionIssue) errors.unshift(`@${author} n'a pas de place active sur cette épreuve : inscrivez-vous d'abord.`);
    else if (new Date() > R.deadline(inscriptionIssue.created_at, config)) errors.push('La date limite est dépassée.');
  }

  const current = R.labelsOf(issue);
  for (const name of ['rendu-valide', 'rendu-invalide'].filter((l) => current.includes(l))) {
    await github.rest.issues.removeLabel({ ...repo, issue_number: issue.number, name });
  }
  if (errors.length) {
    await github.rest.issues.addLabels({ ...repo, issue_number: issue.number, labels: ['rendu-invalide'] });
    await comment(github, repo, issue.number, ['Rendu non conforme :', '', ...errors.map((e) => `- ${e}`), '', 'Modifiez cette demande (bouton « … » puis « Edit ») : le robot revérifie aussitôt.'].join('\n'));
    return;
  }
  await github.rest.issues.addLabels({ ...repo, issue_number: issue.number, labels: ['rendu-valide', `challenge:${slug}`] });
  await github.rest.issues.update({ ...repo, issue_number: issue.number, title: `Rendu : ${slug} — ${author}` });
  await github.rest.issues.addLabels({ ...repo, issue_number: inscriptionIssue.number, labels: ['rendu'] });
  await comment(github, repo, issue.number, `Rendu conforme : l'application répond au banc d'essai. Rattaché à l'inscription #${inscriptionIssue.number}. Gardez l'application en ligne jusqu'à la note : le jury lui enverra un lot caché. Vous pouvez modifier le rendu jusqu'à la date limite.`);
}

async function expiration({ github, context }) {
  const repo = context.repo;
  const issues = await github.paginate(github.rest.issues.listForRepo, { ...repo, labels: 'inscrit', state: 'open', per_page: 100 });
  for (const i of issues) {
    const labels = R.labelsOf(i);
    if (!R.isActive(i) || labels.includes('rendu')) continue;
    const slug = (labels.find((l) => l.startsWith('challenge:')) || '').slice('challenge:'.length);
    const config = R.loadChallenge(slug);
    if (!config || new Date() <= R.deadline(i.created_at, config)) continue;
    await github.rest.issues.addLabels({ ...repo, issue_number: i.number, labels: ['expire'] });
    await comment(github, repo, i.number, 'Date limite dépassée sans rendu : la place est libérée.');
    await github.rest.issues.update({ ...repo, issue_number: i.number, state: 'closed', state_reason: 'not_planned' });
  }
}

module.exports = { inscription, abandon, rendu, renduDepuisSignal, renduFormulaire, expiration };
