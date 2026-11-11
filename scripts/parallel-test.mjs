// Test hors ligne de core/parallel.mjs : tous les items traités, concurrence bornée, première erreur
// propagée, items vides. node scripts/parallel-test.mjs
import { deepStrictEqual } from 'node:assert';
import { parallel } from '../core/parallel.mjs';

let failures = 0;
const check = async (label, fn) => {
  try {
    await fn();
    console.log(`ok    ${label}`);
  } catch (e) {
    failures++;
    console.log(`ÉCHEC ${label} : ${e.message}`);
  }
};
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

await check('tous les items traités une fois', async () => {
  const seen = [];
  await parallel([1, 2, 3, 4, 5], async (x) => { seen.push(x); });
  deepStrictEqual(seen.sort((a, b) => a - b), [1, 2, 3, 4, 5]);
});

await check('concurrence bornée (max 4 simultanés)', async () => {
  let active = 0;
  let maxActive = 0;
  await parallel(Array.from({ length: 30 }, (_, i) => i), async () => {
    active++;
    maxActive = Math.max(maxActive, active);
    await delay(5);
    active--;
  }, { concurrency: 4 });
  if (maxActive > 4) throw new Error(`max simultanés ${maxActive} > 4`);
  if (maxActive < 2) throw new Error('pas de parallélisme effectif');
});

await check('première erreur propagée', async () => {
  let message;
  try {
    await parallel([1, 2, 3], async (x) => { if (x === 2) throw new Error('boom'); });
  } catch (e) {
    message = e.message;
  }
  deepStrictEqual(message, 'boom');
});

await check('items vides : aucun run, pas d\'erreur', async () => {
  await parallel([], async () => { throw new Error('ne doit pas tourner'); });
});

await check('accepte un Set (itérable)', async () => {
  const seen = [];
  await parallel(new Set(['a', 'b', 'a']), async (x) => { seen.push(x); });
  deepStrictEqual(seen.sort(), ['a', 'b']);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
