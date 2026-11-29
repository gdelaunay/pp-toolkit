// Corpus de fixtures canvas : la source unique est la lib Pp.Canvas (paquet de contenu Pp.Canvas.Fixtures, même
// version que Pp.Canvas). Le paquet (un .nupkg, zip) est téléchargé du feed Forgejo puis décompressé une fois dans
// un cache utilisateur ; les tests du toolkit lisent ce cache, aucune copie de corpus n'est versionnée ici.
// await fixturesDir() → <cache>/fixtures (apps/, libraries/)
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { ZipArchive } from './zip.mjs';
import { tr } from './i18n.mjs';

// Version épinglée du paquet Pp.Canvas (engine/fx/PpFx.csproj) : le paquet de fixtures suit le même numéro
function canvasVersion() {
  const csproj = readFileSync(join(import.meta.dirname, '..', 'engine', 'fx', 'PpFx.csproj'), 'utf8');
  const m = csproj.match(/Include="Pp\.Canvas"\s+Version="([^"]+)"/);
  if (!m) throw new Error(tr`version de Pp.Canvas introuvable dans engine/fx/PpFx.csproj`);
  return m[1];
}

// Répertoire des fixtures de la lib, téléchargées et décompressées à la demande (cache par version)
export async function fixturesDir() {
  const version = canvasVersion();
  const dir = join(process.env.PP_FIXTURES_CACHE ?? join(homedir(), '.cache', 'pp-toolkit'), `fixtures-${version}`);
  if (existsSync(join(dir, 'ok'))) return join(dir, 'fixtures');
  const url = `https://forgejo.gdelaunay.fr/api/packages/gdelaunay/nuget/package/pp.canvas.fixtures/${version}/pp.canvas.fixtures.${version}.nupkg`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(tr`Pp.Canvas.Fixtures ${version} : téléchargement impossible (${res.status})`);
  const partial = join(tmpdir(), `fixtures-${version}-${process.pid}.nupkg`);
  const stamp = join(dir, 'ok');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  try {
    writeFileSync(partial, Buffer.from(await res.arrayBuffer()));
    const zip = ZipArchive.open(partial);
    const prefix = 'contentFiles/any/any/';
    for (const name of zip.names()) {
      if (!name.startsWith(prefix)) continue;
      const target = join(dir, name.slice(prefix.length));
      mkdirSync(join(target, '..'), { recursive: true });
      writeFileSync(target, zip.read(name));
    }
  } catch (e) {
    rmSync(dir, { recursive: true, force: true });
    throw e;
  } finally {
    rmSync(partial, { force: true });
  }
  if (!existsSync(join(dir, 'fixtures', 'apps'))) {
    rmSync(dir, { recursive: true, force: true });
    throw new Error(tr`paquet Pp.Canvas.Fixtures ${version} : fixtures/apps absent`);
  }
  writeFileSync(stamp, version + '\n');
  return join(dir, 'fixtures');
}
