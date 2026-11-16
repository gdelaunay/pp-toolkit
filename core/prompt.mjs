// Questions interactives dans le terminal (init, connexions pac / az, confirmation de push)
import { createInterface } from 'node:readline';
import { lang, tr } from './i18n.mjs';

// Créé à la première question : un readline ouvert sur stdin empêche Node de se terminer
let rl;
let lines;

export async function ask(question, fallback) {
  if (!rl) {
    rl = createInterface({ input: process.stdin });
    // Lignes mises en file : marche aussi quand les réponses arrivent toutes d'un coup (stdin redirigé)
    lines = rl[Symbol.asyncIterator]();
  }
  process.stdout.write(`${question}${fallback ? ` [${fallback}]` : ''}${lang === 'fr' ? ' : ' : ': '}`);
  const { value, done } = await lines.next();
  if (done) throw new Error(tr`Saisie interrompue.`);
  const answer = value.trim();
  return answer || fallback || ask(question, fallback);
}

// fallback : 'o' (oui) ou 'n' ; en anglais, oui s'écrit y. Les deux lettres sont acceptées dans les deux langues.
export async function confirm(question, fallback = 'o') {
  const yes = lang === 'fr' ? 'o' : 'y';
  const shown = fallback === 'o' ? yes : fallback;
  return ['o', 'y'].includes((await ask(`${question} (${yes}/n)`, shown)).toLowerCase());
}

// Confirmation d'une écriture (push / pull) : --yes passe outre ; hors terminal, erreur plutôt qu'un
// blocage (CI). Renvoie true pour appliquer, false si l'utilisateur refuse.
export async function confirmApply(question, { yes } = {}) {
  if (yes) return true;
  if (!process.stdin.isTTY) throw new Error(tr`Confirmation impossible hors terminal : relance avec --yes.`);
  return confirm(question, 'n');
}

export async function choose(question, items, label) {
  items.forEach((item, i) => console.log(`  ${i + 1}. ${label(item)}`));
  const n = Number(await ask(question));
  return items[n - 1] ?? choose(question, items, label);
}

export function closePrompt() {
  rl?.close();
  rl = undefined;
}
