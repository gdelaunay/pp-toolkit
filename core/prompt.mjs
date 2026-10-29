// Questions interactives dans le terminal (init, connexions pac / az, confirmation de push)
import { createInterface } from 'node:readline';

// Créé à la première question : un readline ouvert sur stdin empêche Node de se terminer
let rl;
let lines;

export async function ask(question, fallback) {
  if (!rl) {
    rl = createInterface({ input: process.stdin });
    // Lignes mises en file : marche aussi quand les réponses arrivent toutes d'un coup (stdin redirigé)
    lines = rl[Symbol.asyncIterator]();
  }
  process.stdout.write(`${question}${fallback ? ` [${fallback}]` : ''} : `);
  const { value, done } = await lines.next();
  if (done) throw new Error('Saisie interrompue.');
  const answer = value.trim();
  return answer || fallback || ask(question, fallback);
}

export async function confirm(question, fallback = 'o') {
  return (await ask(`${question} (o/n)`, fallback)).toLowerCase() === 'o';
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
