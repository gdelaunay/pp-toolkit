// Exécute run(item) sur les items avec au plus `concurrency` workers en parallèle (lectures Web API…).
// La première erreur arrête les workers et est propagée ; les items déjà traités le restent.
// Les écritures qui ont un ordre obligatoire (table → colonnes → clés) ne passent pas par ici.
export async function parallel(items, run, { concurrency = 8 } = {}) {
  const queue = [...items];
  let failure;
  const worker = async () => {
    while (queue.length && !failure) {
      const item = queue.shift();
      try {
        await run(item);
      } catch (e) {
        failure ??= e;
      }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  if (failure) throw failure;
}
