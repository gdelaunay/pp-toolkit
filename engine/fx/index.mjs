// Lancement du moteur Power Fx (.NET). Le paquet livre le moteur compilé (dist/, écrit par scripts/build-engine.mjs
// avant chaque pack) : il suffit du runtime .NET. Si les sources ne correspondent plus à dist/ (développement du
// toolkit), il est recompilé, ce qui demande le SDK.
// dotnet : DOTNET_ROOT, PATH, sinon installation utilisateur sans admin (%LOCALAPPDATA%\Microsoft\dotnet, ~/.dotnet).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { styleText } from 'node:util';
import { catalogFile, lang, tr } from '../../core/i18n.mjs';

const dir = import.meta.dirname;
const dist = join(dir, 'dist');
const dll = join(dist, 'PpFx.dll');
const stamp = join(dist, 'sources.sha256');
const lock = join(dir, 'dist.lock');

// net10.0 dans PpFx.csproj : un runtime ou un SDK plus récent convient aussi (RollForward Major)
const target = Number(readFileSync(join(dir, 'PpFx.csproj'), 'utf8').match(/<TargetFramework>net(\d+)/)?.[1] ?? 0);

// Délai maximal d'un appel au moteur, en secondes
const timeout = Number(process.env.PP_ENGINE_TIMEOUT) || 300;

// Empreinte des sources : les dates ne servent pas, npm les remplace toutes dans le paquet
function sourcesHash() {
  const hash = createHash('sha256');
  for (const f of readdirSync(dir).filter((f) => /\.(cs|csproj)$/.test(f)).sort()) hash.update(f).update(readFileSync(join(dir, f)));
  return hash.digest('hex');
}
const upToDate = () => existsSync(dll) && existsSync(stamp) && readFileSync(stamp, 'utf8').trim() === sourcesHash();

// Version majeure ≥ target dans --list-runtimes (lignes « Microsoft.NETCore.App 10.0.8 [...] ») ou --list-sdks
function lists(exe, option, prefix) {
  const r = spawnSync(exe, [option], { encoding: 'utf8' });
  return r.status === 0 && r.stdout.split('\n').some((l) => l.startsWith(prefix) && Number(l.slice(prefix.length).split('.')[0]) >= target);
}
const hasRuntime = (exe) => lists(exe, '--list-runtimes', 'Microsoft.NETCore.App ');
const hasSdk = (exe) => lists(exe, '--list-sdks', '');

function findDotnet(usable) {
  const exe = process.platform === 'win32' ? 'dotnet.exe' : 'dotnet';
  const candidates = [
    process.env.DOTNET_ROOT && join(process.env.DOTNET_ROOT, exe),
    exe,
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Microsoft', 'dotnet', exe),
    join(homedir(), '.dotnet', exe),
  ].filter(Boolean);
  return candidates.find((c) => (c === exe || existsSync(c)) && usable(c)) ?? null;
}

function env(dotnet) {
  const root = dotnet.includes('/') || dotnet.includes('\\') ? join(dotnet, '..') : undefined;
  return { ...process.env, ...(root && { DOTNET_ROOT: root }), DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', PP_LANG: lang, PP_I18N: catalogFile };
}

// Cause d'un échec de msbuild : lignes « error MSB1234: » (présentes à la fois sur stdout et stderr,
// donc dédoublonnées, et sans le projet concerné en suffixe), sinon les dernières lignes de la sortie
function why(out) {
  const found = [...new Set([...out.matchAll(/error [A-Z]+\d+:.*/g)].map((m) => m[0].replace(/\s*\[[^\]]*\]$/, '').trim()))];
  const lines = found.length ? found : out.trim().split('\n').filter(Boolean);
  return lines.slice(0, 3).join('\n');
}

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// Prend le verrou de compilation (dossier dist.lock, création atomique) : deux commandes lancées ensemble ne
// compilent pas dans le même dossier, la seconde attend. Verrou de plus de 10 min : laissé par un processus tué.
function acquire() {
  for (const started = Date.now(); ;) {
    try {
      return mkdirSync(lock);
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
    }
    const age = Date.now() - (existsSync(lock) ? statSync(lock).mtimeMs : Date.now());
    if (age > 600_000) rmSync(lock, { recursive: true, force: true });
    else if (Date.now() - started > 600_000) throw new Error(tr`moteur Power Fx compilé par une autre commande depuis plus de 10 min (${lock})`);
    else sleep(500);
  }
}

// Compile dist/ depuis les sources (SDK requis). quiet : pas de message (script de build)
export function compile({ quiet = false } = {}) {
  const dotnet = findDotnet(hasSdk);
  if (!dotnet) throw new Error(tr`SDK .NET ${target} ou plus récent introuvable : les sources du moteur ont changé, il faut le recompiler (https://dotnet.microsoft.com/download)`);
  acquire();
  try {
    if (upToDate()) return;
    if (!quiet) console.error(styleText('gray', tr`Compilation du moteur Power Fx (sources modifiées)…`));
    const hash = sourcesHash();
    rmSync(dist, { recursive: true, force: true });
    const r = spawnSync(dotnet, ['publish', join(dir, 'PpFx.csproj'), '-c', 'Release', '-o', dist, '--nologo', '-v', 'q', '-p:DebugType=none'],
      { encoding: 'utf8', env: env(dotnet) });
    if (r.status !== 0) throw new Error(tr`compilation du moteur Power Fx échouée (${dotnet}) :\n${why(r.stdout + r.stderr)}`);
    writeFileSync(stamp, hash + '\n');
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
}

// Runtime .NET capable de lancer le moteur présent sur le poste (vérification de pp init)
export const hasEngineRuntime = () => findDotnet(hasRuntime) !== null;
export const engineTarget = target;

// Chemin du dotnet retenu, ou l'erreur qui empêche de se servir du moteur (mémorisée : un échec serait sinon
// rejoué à chaque app, avec la même erreur affichée autant de fois)
let ready;

function prepare() {
  if (ready instanceof Error) throw ready;
  if (ready) return ready;
  try {
    if (!upToDate()) compile();
    const dotnet = findDotnet(hasRuntime);
    if (!dotnet) throw new Error(tr`runtime .NET ${target} ou plus récent introuvable (PATH, DOTNET_ROOT ou %LOCALAPPDATA%\\Microsoft\\dotnet) : installer le runtime .NET (https://dotnet.microsoft.com/download), formules non vérifiées`);
    return (ready = dotnet);
  } catch (e) {
    // Moteur inutilisable quelle que soit l'app : pa-formulas le signale une fois
    e.fatal = true;
    throw (ready = e);
  }
}

function exec(input) {
  const dotnet = prepare();
  const r = spawnSync(dotnet, [dll], { input: JSON.stringify(input), encoding: 'utf8', env: env(dotnet), maxBuffer: 256 * 1024 * 1024, timeout: timeout * 1000 });
  if (r.error?.code === 'ETIMEDOUT') throw new Error(tr`moteur Power Fx : pas de réponse après ${timeout} s (PP_ENGINE_TIMEOUT pour allonger)`);
  // 2 : données de test invalides, message complet
  if (r.status === 2) throw new Error(r.stderr.trim());
  if (r.status !== 0) throw new Error(tr`moteur Power Fx : ${(r.stderr || r.stdout).trim().split('\n')[0]}`);
  return JSON.parse(r.stdout);
}

const run = (input) => exec(input).diagnostics;

// { dir, rules, powerFxV1? } : l'app chargée depuis son dossier par la lib, règles de position de l'hôte (model.mjs).
// Renvoie les diagnostics bruts du moteur (id de règle + offsets).
export const checkApp = (model) => run(model);

// Plusieurs apps en une invocation (un seul démarrage du moteur) : renvoie un tableau par app,
// { diagnostics } ou { error } si cette app a fait échouer le moteur (les autres sont quand même analysées).
export const checkApps = (models) => exec({ apps: models }).apps;

// Colonnes formule : voir engine/fx/Model.cs et core/formula-columns.mjs
export const checkFormulaColumns = (model) => run({ formulaColumns: model });

// Tests Test Studio exécutés sur le runtime de la lib : { dir } (la lib lit tests/, données et réponses simulées) → rapport par suite
export const runTests = (tests) => exec({ tests }).suites;

// Catalogue embarqué dans Pp.Canvas : source de la copie app-screen.json (scripts/sync-catalog.mjs)
export const dumpCatalog = () => exec({ dumpCatalog: true });

// Catalogue des contrôles livré par le paquet en contentFiles, copiés dans dist/ à la compilation :
// voie fichier Node pour les validateurs (pa-controls, pa-qa), rien n'est lu de l'assembly.
export function catalogPath(name) {
  const f = join(dist, 'reference', name);
  if (!existsSync(f)) {
    try { compile(); } catch (e) { throw new Error(tr`catalogue Pp.Canvas indisponible : ${e.message}`); }
    if (!existsSync(f)) throw new Error(tr`catalogue Pp.Canvas indisponible : dist/reference/${name} absent (paquet épinglé trop ancien, relancer npm run build:engine)`);
  }
  return f;
}
