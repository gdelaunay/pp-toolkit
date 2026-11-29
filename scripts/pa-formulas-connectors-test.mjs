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
  // erreur du moteur (réponses simulées refusées en bloc) : une ligne de contenu par entrée attendue
  const got = d.flatMap((x) => x.rule === 'engine' ? x.message.split('\n').slice(1).map((l) => l.trim())
    : [`${x.file.endsWith('.pa.yaml') ? 'formule' : `${x.file.split(/[\\/]/).at(-1)}:${x.line}`} ${x.message}`]);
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
check('corps binaire : opération typée, comportement hors propriété action', ['formule']);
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
// refus en bloc (ConnectorData de la lib) : chaque ligne de l'erreur liste son entrée
check('réponses simulées invalides', [
  'Absente : opération inconnue de Utilisateursd’Office365',
  'Response.displayName : valeur simple attendue',
  'Response : champ inconnu inconnu',
  'Response.hireDate : date attendue',
  'Args : paramètre userId inconnu (id, $select)',
  "Response : l'opération ne renvoie rien",
]);

writeFileSync(responses, 'Connector: Sharepoint\nOperations: {}\n');
check('connecteur absent de l\'app', ["connecteur Sharepoint absent de l'app"]);

rmSync(root, { recursive: true, force: true });
console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
