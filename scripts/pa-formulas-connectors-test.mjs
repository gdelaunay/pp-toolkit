// Test de pa-formulas sur les connecteurs, d'après la fixture Connecteurs du corpus de Pp.Canvas (Office 365 Users) :
// appels typés d'après la WADL, opération non prise en charge non signalée, réponses simulées (tests/connectors) vérifiées.
// node scripts/pa-formulas-connectors-test.mjs
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fixturesDir } from '../core/fixtures.mjs';
import { tmpdir } from 'node:os';
import validator from '../validators/pa-formulas/index.mjs';

// fs.cpSync fait planter Node sous Windows
const copy = (from, to) => {
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true }))
    (e.isDirectory() ? copy : copyFileSync)(join(from, e.name), join(to, e.name));
};

const root = mkdtempSync(join(tmpdir(), 'pa-connectors-'));
const dir = join(root, 'apps', 'Connecteurs');
copy(join(await fixturesDir(), 'apps', 'Connecteurs'), dir);
const screen = join(dir, 'Src', 'Screen2.pa.yaml');
const responses = join(dir, 'tests', 'connectors', 'Office365Users.yaml');
const files = [screen, join(dir, 'tests', 'connecteurs.yaml'), responses];
const original = readFileSync(screen, 'utf8');
const users = "'Utilisateursd’Office365'";

let failures = 0;
const check = (label, expected) => {
  const d = validator.run(files);
  const got = d.map((x) => `${x.file.endsWith('.pa.yaml') ? 'formule' : `${x.file.split(/[\\/]/).at(-1)}:${x.line}`} ${x.message}`);
  const ok = expected.length === got.length && expected.every((e, i) => got[i].includes(e));
  console.log(`${ok ? 'ok   ' : 'ECHEC'} ${label}${got.length ? got.map((g) => `\n        ${g}`).join('') : ' → RAS'}`);
  if (!ok) failures++;
};
const formula = (text) => writeFileSync(screen, original.replace(`=${users}.MyProfileV2().displayName`, `=${text}`));

check('fixture', []);

formula(`${users}.MyProfileV2().absent`);
check('champ inconnu de la réponse', ['absent']);

formula(`${users}.UserProfileV2()`);
check('argument obligatoire manquant', ['formule']);

formula(`${users}.SearchUserV2({nope:1}).value`);
check('option inconnue', ['nope']);

formula(`${users}.Inconnue()`);
check('opération inconnue', ['formule']);

formula(`If(${users}.UpdateMyProfile({aboutMe:"x"}), "a", "b")`);
check('écriture hors formule d\'action', ['formule']);

formula(`If(${users}.UpdateMyPhoto("x"), "a", "b")`);
check('opération non prise en charge (corps binaire) : non vérifiée', []);
writeFileSync(screen, original);

writeFileSync(responses, `Connector: office365users
Operations:
  Absente: {}
  MyProfileV2:
    Response: { displayName: [a], inconnu: 1, hireDate: demain }
  UserProfileV2:
    - Args: { userId: x }
  UpdateMyProfile:
    Response: {}
`);
check('réponses simulées invalides', [
  'yaml:3 Absente : opération inconnue de Utilisateursd’Office365',
  'yaml:5 MyProfileV2 : Response.displayName : valeur simple attendue',
  'yaml:5 MyProfileV2 : Response : champ inconnu inconnu',
  'yaml:5 MyProfileV2 : Response.hireDate : date attendue',
  'yaml:7 UserProfileV2 : Args : paramètre userId inconnu (id, $select)',
  'yaml:9 UpdateMyProfile : Response : l\'opération ne renvoie rien',
]);

writeFileSync(responses, 'Connector: Sharepoint\nOperations: {}\n');
check('connecteur absent de l\'app', ['yaml:1 connecteur Sharepoint absent de l\'app']);

rmSync(root, { recursive: true, force: true });
console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
