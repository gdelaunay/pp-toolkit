// reference/controls/controls.json + app-screen.json → reference/controls/index.md et pages/<Contrôle>.md
// Usage : node scripts/controls-index.mjs
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '../reference/controls');
const controls = JSON.parse(readFileSync(join(root, 'controls.json'), 'utf8'));
const appScreen = JSON.parse(readFileSync(join(root, 'app-screen.json'), 'utf8'));

const FAMILIES = [
  ['React', 'Modernes', 'Contrôles modernes (Fluent), à préférer pour une nouvelle app.'],
  ['FluentV9', 'Fluent V9', 'Contrôles Fluent UI v9 publiés à part des modernes.'],
  ['Classic', 'Classiques', 'Anciens contrôles, conservés pour les apps existantes.'],
  ['MixedReality', 'Réalité mixte et IA', 'Contrôles de réalité mixte, AI Builder et Copilot.'],
];

// Position et taille : présentes partout, regroupées sur une ligne.
// Communes à la plupart des contrôles : omises de l'index (restent dans les pages).
const COMMON = new Set(['AccessibleLabel', 'DisplayMode', 'Tooltip', 'TabIndex']);
const LAYOUT = new Set(['X', 'Y', 'Width', 'Height', 'Visible']);
const STYLE = /^(Disabled|Hover|Pressed|Focused|Padding|Radius|Border|Font)|(Color|Fill|ColorSet)$|^(Italic|Underline|Strikethrough|Size|FontSize|FontWeight|Align|VerticalAlign|TextAlignment|LineHeight|Appearance|BasePaletteColor|ContentLanguage)$/;
const isEvent = (name) => /^On[A-Z]/.test(name);
const isStyle = (name, prop) => STYLE.test(name) || prop.type === 'Color';

const fileName = (name) => name.replace('/', '-');
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const MAX_VALUES = 8;

function type(prop) {
  if (!prop.values) return prop.type ?? '';
  const values = prop.values.length > MAX_VALUES ? [...prop.values.slice(0, MAX_VALUES), '…'] : prop.values;
  return `${prop.enum ?? prop.type} : ${values.join(', ')}`;
}

// Défaut affiché s'il porte une information (pas les chaînes vides ni les zéros).
const shownDefault = (d) => (d === undefined || d === '""' || d === '0' || d === 'false' ? '' : `\`${d}\``);

// Description d'une entrée : la sienne, sinon celle de la sortie du même nom (seul app-screen.json en a).
const description = (control, name) => control.inputs?.[name]?.description ?? control.outputs?.[name]?.description ?? '';

function split(control) {
  const main = [], events = [], style = [], layout = [];
  for (const [name, prop] of Object.entries(control.inputs ?? {})) {
    if (LAYOUT.has(name)) layout.push(name);
    else if (isEvent(name)) events.push(name);
    else if (isStyle(name, prop)) style.push(name);
    else main.push(name);
  }
  return { main, events, style, layout };
}

function variantKeyword(control) {
  const kw = control.variant ? ['Variant', control.variant] : control.layout ? ['Layout', control.layout] : null;
  if (!kw) return null;
  return { keyword: kw[0], required: kw[1].required, values: kw[1].values, filtered: kw[1].filtered };
}

function page(control) {
  const out = [`# ${control.name}`, ''];
  const family = FAMILIES.find(([f]) => f === control.family);
  if (family) out.push(`Famille : ${family[1]}.`);
  if (control.deprecated) out.push('', `> ${control.deprecated}`);

  const kw = variantKeyword(control);
  if (kw) {
    out.push('', `\`${kw.keyword}\` (${kw.required ? 'obligatoire' : 'facultatif'}) : ${kw.values.map((v) => `\`${v}\``).join(', ')}${kw.filtered ? ' (liste partielle)' : ''}.`);
  }

  const n = control.nesting ?? {};
  const parents = n.parents?.filter((p) => !p.startsWith('unresolved'));
  const children = n.children?.filter((c) => !c.startsWith('unresolved'));
  if (n.yamlChildren) out.push('', `Contient des contrôles enfants${children?.length ? ` : ${children.join(', ')}` : ''}${n.replicates ? ' (répétés pour chaque élément)' : ''}.`);
  if (parents?.length) out.push('', `Parents permis : ${parents.join(', ')}.`);

  const { main, events, style, layout } = split(control);
  if (main.length) {
    // Colonne Description seulement si le contrôle en a (App et Screen, app-screen.json)
    const described = main.some((name) => description(control, name));
    out.push('', '## Propriétés', '', `| Propriété | Type | Défaut |${described ? ' Description |' : ''}`, `|---|---|---|${described ? '---|' : ''}`);
    for (const name of main) {
      const prop = control.inputs[name];
      out.push(`| ${name}${prop.required ? ' *(obligatoire)*' : ''} | ${cell(type(prop))} | ${cell(shownDefault(prop.default))} |${described ? ` ${cell(description(control, name))} |` : ''}`);
    }
  }

  // Propriétés propres à certaines variantes.
  const byVariant = new Map();
  for (const [variant, props] of Object.entries(control.variantInputs ?? {})) {
    for (const name of Object.keys(props)) {
      if (control.inputs?.[name]) continue;
      if (!byVariant.has(name)) byVariant.set(name, { prop: props[name], variants: [] });
      byVariant.get(name).variants.push(variant);
    }
  }
  if (byVariant.size) {
    const all = Object.keys(control.variantInputs).length;
    out.push('', '## Propriétés selon la variante', '', '| Propriété | Type | Variantes |', '|---|---|---|');
    for (const [name, { prop, variants }] of byVariant) {
      out.push(`| ${name} | ${cell(type(prop))} | ${variants.length === all ? 'toutes' : variants.join(', ')} |`);
    }
  }

  if (events.length) out.push('', '## Événements', '', events.join(', '));
  if (style.length) out.push('', '## Apparence', '', style.join(', '));
  if (layout.length) out.push('', '## Position et taille', '', layout.join(', '));

  const extra = (key) => Object.keys(control[key] ?? {});
  if (extra('autoLayoutInputs').length) out.push('', `Dans un conteneur AutoLayout : ${extra('autoLayoutInputs').join(', ')}.`);
  if (extra('gridLayoutInputs').length) out.push('', `Dans un conteneur GridLayout : ${extra('gridLayoutInputs').join(', ')}.`);

  // Sorties en lecture seule (celles qui ne sont pas aussi des entrées).
  const outputs = Object.entries(control.outputs ?? {}).filter(([name]) => !control.inputs?.[name]);
  if (outputs.length) {
    const described = outputs.some(([, prop]) => prop.description);
    out.push('', '## Sorties', '', `| Propriété | Type |${described ? ' Description |' : ''}`, `|---|---|${described ? '---|' : ''}`);
    for (const [name, prop] of outputs) out.push(`| ${name} | ${cell(prop.type)} |${described ? ` ${cell(prop.description)} |` : ''}`);
  }
  return out.join('\n') + '\n';
}

function indexLine(control) {
  const { main, events } = split(control);
  const kw = variantKeyword(control);
  const variants = kw ? (kw.values.length > 4 ? `${kw.values.slice(0, 3).join(', ')}… (${kw.values.length})` : kw.values.join(', ')) : '';
  const note = control.deprecated ? ' *(déconseillé)*' : '';
  return `| [${control.name}](pages/${fileName(control.name)}.md)${note} | ${cell(variants)} | ${cell(main.filter((n) => !COMMON.has(n)).join(', '))} | ${cell(events.join(', '))} |`;
}

const pages = join(root, 'pages');
rmSync(pages, { recursive: true, force: true });
mkdirSync(pages);

const all = [...['App', 'Screen'].map((n) => appScreen[n]), ...Object.values(controls)];
for (const control of all) writeFileSync(join(pages, `${fileName(control.name)}.md`), page(control));

const header = '| Contrôle | Variantes | Propriétés | Événements |\n|---|---|---|---|';
const index = [
  '# Index des contrôles canvas',
  '',
  'Généré par `scripts/controls-index.mjs` depuis `controls.json` et `app-screen.json` : ne pas éditer.',
  '',
  "Par contrôle : propriétés principales et événements. Le détail (types, défauts, enums, apparence, sorties) est dans sa page. Communs à presque tous, omis : `X`, `Y`, `Width`, `Height`, `Visible`, `AccessibleLabel`, `DisplayMode`, `Tooltip`, `TabIndex` ; l'apparence (couleurs, bordures, police, marges) n'est listée que dans les pages.",
  '',
  '## App et Screen',
  '',
  header,
  ...['App', 'Screen'].map((n) => indexLine(appScreen[n])),
];
for (const [family, title, intro] of FAMILIES) {
  const list = Object.values(controls).filter((c) => c.family === family).sort((a, b) => a.name.localeCompare(b.name));
  index.push('', `## ${title}`, '', intro, '', header, ...list.map(indexLine));
}
writeFileSync(join(root, 'index.md'), index.join('\n') + '\n');
console.log(`${all.length} pages, index.md`);
