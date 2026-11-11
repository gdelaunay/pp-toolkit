// Lancement du moteur Power Fx (.NET) : compilé au premier appel, puis à chaque modification de ses sources.
// dotnet : DOTNET_ROOT, PATH, sinon installation utilisateur sans admin (%LOCALAPPDATA%\Microsoft\dotnet, ~/.dotnet).
// Chaque installation ne voit que ses propres SDK : le premier capable de compiler le projet est retenu.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const dir = import.meta.dirname;
const out = join(dir, 'bin', 'out');
const dll = join(out, 'PpFx.dll');

// net10.0 dans PpFx.csproj : un SDK plus récent sait aussi le cibler
const target = Number(readFileSync(join(dir, 'PpFx.csproj'), 'utf8').match(/<TargetFramework>net(\d+)/)?.[1] ?? 0);

const hasSdk = (exe) => {
  const r = spawnSync(exe, ['--list-sdks'], { encoding: 'utf8' });
  return r.status === 0 && r.stdout.split('\n').some((l) => Number(l.split('.')[0]) >= target);
};

function findDotnet() {
  const exe = process.platform === 'win32' ? 'dotnet.exe' : 'dotnet';
  const candidates = [
    process.env.DOTNET_ROOT && join(process.env.DOTNET_ROOT, exe),
    exe,
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Microsoft', 'dotnet', exe),
    join(homedir(), '.dotnet', exe),
  ].filter(Boolean);
  return candidates.find((c) => (c === exe || existsSync(c)) && hasSdk(c)) ?? null;
}

const sources = () => readdirSync(dir).filter((f) => /\.(cs|csproj)$/.test(f)).map((f) => statSync(join(dir, f)).mtimeMs);

function env(dotnet) {
  const root = dotnet.includes('/') || dotnet.includes('\\') ? join(dotnet, '..') : undefined;
  return { ...process.env, ...(root && { DOTNET_ROOT: root }), DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1' };
}

// Cause d'un échec de msbuild : lignes « error MSB1234: » (présentes à la fois sur stdout et stderr,
// donc dédoublonnées, et sans le projet concerné en suffixe), sinon les dernières lignes de la sortie
function why(out) {
  const found = [...new Set([...out.matchAll(/error [A-Z]+\d+:.*/g)].map((m) => m[0].replace(/\s*\[[^\]]*\]$/, '').trim()))];
  const lines = found.length ? found : out.trim().split('\n').filter(Boolean);
  return lines.slice(0, 3).join('\n');
}

// Chemin du dotnet retenu, ou l'erreur qui empêche de se servir du moteur (mémorisée : un échec de
// compilation serait sinon rejoué à chaque app, avec la même erreur affichée autant de fois)
let ready;

function build() {
  if (ready instanceof Error) throw ready;
  if (ready) return ready;
  try {
    const dotnet = findDotnet();
    if (!dotnet) throw new Error(`SDK .NET ${target} ou plus récent introuvable (PATH, DOTNET_ROOT ou %LOCALAPPDATA%\\Microsoft\\dotnet) : installer le SDK (https://dotnet.microsoft.com/download), formules non vérifiées`);
    if (!existsSync(dll) || Math.max(...sources()) > statSync(dll).mtimeMs) {
      const r = spawnSync(dotnet, ['build', dir, '-c', 'Release', '-o', out, '--nologo', '-v', 'q'], { encoding: 'utf8', env: env(dotnet) });
      if (r.status !== 0) throw new Error(`compilation du moteur Power Fx échouée (${dotnet}) :\n${why(r.stdout + r.stderr)}`);
    }
    return (ready = dotnet);
  } catch (e) {
    // Moteur inutilisable quelle que soit l'app : pa-formulas le signale une fois
    e.fatal = true;
    throw (ready = e);
  }
}

function exec(input) {
  const dotnet = build();
  const r = spawnSync(dotnet, [dll], { input: JSON.stringify(input), encoding: 'utf8', env: env(dotnet), maxBuffer: 256 * 1024 * 1024 });
  // 2 : données de test invalides, message complet
  if (r.status === 2) throw new Error(r.stderr.trim());
  if (r.status !== 0) throw new Error(`moteur Power Fx : ${(r.stderr || r.stdout).trim().split('\n')[0]}`);
  return JSON.parse(r.stdout);
}

const run = (input) => exec(input).diagnostics;

// model : voir engine/fx/Model.cs. Renvoie les diagnostics bruts du moteur.
export const checkApp = (model) => run(model);

// Plusieurs apps en une invocation (un seul démarrage du moteur) : renvoie un tableau par app,
// { diagnostics } ou { error } si cette app a fait échouer le moteur (les autres sont quand même analysées).
export const checkApps = (models) => exec({ apps: models }).apps;

// model : voir engine/fx/FormulaColumnChecker.cs (core/formula-columns.mjs)
export const checkFormulaColumns = (model) => run({ formulaColumns: model });

// Tests Test Studio exécutés sur le runtime (engine/fx/TestRunner.cs) : { app: modèle, properties, suites } → rapport par suite
export const runTests = (tests) => exec({ tests }).suites;
