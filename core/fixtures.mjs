// Corpus de fixtures canvas : la source unique est la lib Pp.Canvas (paquet de contenu Pp.Canvas.Fixtures, même
// version que Pp.Canvas). Le paquet (un .nupkg, zip) est téléchargé du feed Forgejo puis décompressé une fois dans
// un cache utilisateur ; les tests du toolkit lisent ce cache, aucune copie de corpus n'est versionnée ici.
// await fixturesDir() → <cache>/fixtures (apps/, libraries/)
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { ZipArchive } from './zip.mjs';
import { tr } from './i18n.mjs';

// Version épinglée du paquet Pp.Canvas (engine/fx/PpFx.csproj) : le paquet de fixtures suit le même numéro
function canvasVersion() {
  const csproj = readFileSync(join(import.meta.dirname, '..', 'engine', 'fx', 'PpFx.csproj'), 'utf8');
  const m = csproj.match(/Include="Pp\.Canvas"\s+Version="([^"]+)"/);
  if (!m) throw new Error(tr`version de Pp.Canvas introuvable dans engine/fx/PpFx.csproj`);
  return m[1].replace(/[[\]]/g, "");
}

// Répertoire des fixtures de la lib, téléchargées et décompressées à la demande (cache par version).
// L'écriture est atomique (dossier temporaire puis rename) : deux tests lancés ensemble ne se marchent pas dessus.
export async function fixturesDir() {
  const version = canvasVersion();
  const dir = join(process.env.PP_FIXTURES_CACHE ?? join(homedir(), '.cache', 'pp-toolkit'), `fixtures-${version}`);
  const ok = join(dir, 'ok');
  if (existsSync(ok)) return join(dir, 'fixtures');
  const url = `https://forgejo.gdelaunay.fr/api/packages/gdelaunay/nuget/package/pp.canvas.fixtures/${version}/pp.canvas.fixtures.${version}.nupkg`;
  const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(tr`Pp.Canvas.Fixtures ${version} : téléchargement impossible (${res.status})`);
  const tmp = `${dir}.tmp-${process.pid}`;
  const pkg = join(tmpdir(), `fixtures-${version}-${process.pid}.nupkg`);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  try {
    writeFileSync(pkg, Buffer.from(await res.arrayBuffer()));
    const zip = ZipArchive.open(pkg);
    const prefix = 'contentFiles/any/any/';
    for (const name of zip.names()) {
      if (!name.startsWith(prefix)) continue;
      const target = join(tmp, name.slice(prefix.length));
      mkdirSync(join(target, '..'), { recursive: true });
      writeFileSync(target, zip.read(name));
    }
    if (!existsSync(join(tmp, 'fixtures', 'apps'))) throw new Error(tr`paquet Pp.Canvas.Fixtures ${version} : fixtures/apps absent`);
    writeFileSync(join(tmp, 'ok'), version + '\n');
    try {
      renameSync(tmp, dir);
    } catch (e) {
      // second processus concurrent : le dossier existe déjà, on attend sa marque plutôt que de tout casser
      if (e.code !== 'EEXIST' && e.code !== 'EPERM' && e.code !== 'EACCES') throw e;
      for (let t = Date.now(); !existsSync(ok) && Date.now() - t < 120_000; ) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
      if (!existsSync(ok)) throw new Error(tr`cache de fixtures ${dir} incomplet (autre processus ?)`);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
    rmSync(pkg, { force: true });
  }
  return join(dir, 'fixtures');
}
