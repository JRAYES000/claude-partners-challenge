// Pure rules: no GitHub API here, so they can be unit tested.
const fs = require('fs');
const path = require('path');

const FICHE_RE = /^https?:\/\/(www\.)?claudepartners\.fr\/prestataires\/([a-z0-9-]+)\/?$/i;
const INACTIVE = ['expire', 'abandon'];

function loadChallenge(slug, root = process.cwd()) {
  if (!/^[a-z0-9-]+$/.test(slug || '')) return null;
  const file = path.join(root, 'challenges', slug, 'challenge.json');
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

// Reads a GitHub issue form body ("### Label\n\nvalue").
function parseForm(body) {
  const out = {};
  const parts = (body || '').split(/^###\s+/m).slice(1);
  for (const part of parts) {
    const [label, ...rest] = part.split('\n');
    out[label.trim()] = rest.join('\n').trim();
  }
  const challenge = (out['Épreuve'] || '').split(/\s/)[0];
  const ficheUrl = (out['Fiche claudepartners.fr'] || '').trim();
  const m = ficheUrl.match(FICHE_RE);
  return { challenge, ficheUrl, fiche: m ? m[2].toLowerCase() : null };
}

function labelsOf(issue) {
  return (issue.labels || []).map((l) => (typeof l === 'string' ? l : l.name));
}

function isActive(issue) {
  const labels = labelsOf(issue);
  return labels.includes('inscrit') && !labels.some((l) => INACTIVE.includes(l));
}

// existing: issues already labelled challenge:<slug>, each with
// { number, author, fiche, labels }.
function decide({ config, form, author, existing, ficheStatus }) {
  if (!config) return { ok: false, raison: "Cette épreuve n'existe pas." };
  if (!config.ouvert) return { ok: false, raison: 'Cette épreuve est fermée aux inscriptions.' };
  if (!form.fiche) {
    return {
      ok: false,
      raison: 'Le lien de fiche doit avoir la forme https://claudepartners.fr/prestataires/votre-slug/.',
    };
  }
  if (ficheStatus === 404) {
    return { ok: false, raison: "Cette fiche n'est pas publiée sur claudepartners.fr." };
  }
  const active = existing.filter(isActive);
  if (active.some((i) => i.author.toLowerCase() === author.toLowerCase())) {
    return { ok: false, raison: 'Ce compte GitHub a déjà une place sur cette épreuve.' };
  }
  if (active.some((i) => i.fiche === form.fiche)) {
    return { ok: false, raison: 'Cette fiche a déjà une place sur cette épreuve.' };
  }
  if (active.length >= config.places) {
    return {
      ok: false,
      raison: `Épreuve complète (${config.places} places). Une place peut se libérer : réessayez plus tard.`,
    };
  }
  return { ok: true, placesRestantes: config.places - active.length - 1 };
}

function keepsPlace(issues, number, config) {
  const active = issues.filter(isActive).sort((a, b) => a.number - b.number);
  const rank = active.findIndex((i) => i.number === number);
  return rank !== -1 && rank < config.places;
}

function deadline(createdAt, config) {
  const d = new Date(createdAt);
  d.setUTCDate(d.getUTCDate() + config.duree_jours);
  return d;
}

// files: paths changed by the pull request.
function checkFiles(files, author) {
  const re = /^rendus\/([a-z0-9-]+)\/([^/]+)\/.+/;
  const slugs = new Set();
  const errors = [];
  for (const f of files) {
    const m = f.match(re);
    if (!m) {
      errors.push(`\`${f}\` est hors de \`rendus/<épreuve>/${author}/\`.`);
      continue;
    }
    if (m[2].toLowerCase() !== author.toLowerCase()) {
      errors.push(`\`${f}\` est dans le dossier d'un autre compte que \`${author}\`.`);
    }
    slugs.add(m[1]);
  }
  if (slugs.size > 1) errors.push('Une pull request ne porte que sur une épreuve.');
  return { slug: [...slugs][0] || null, errors };
}

module.exports = { loadChallenge, parseForm, decide, deadline, checkFiles, isActive, labelsOf, keepsPlace };
