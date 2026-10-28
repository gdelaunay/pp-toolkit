// reference/controls/raw/*.md (sorties de describe_control) → reference/controls/controls.json
// Usage : node scripts/controls-parse.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '../reference/controls');
const SECTIONS = {
  'Input Properties:': 'inputs',
  'Additional input properties if a child of a Vertical or Horizontal GroupContainer:': 'autoLayoutInputs',
  'Additional input properties if a child of a Grid GroupContainer:': 'gridLayoutInputs',
  'Output Properties:': 'outputs',
};

const SECTIONS_SET = new Set(Object.values(SECTIONS));

export function parseControl(text) {
  const lines = text.split(/\r?\n/);
  const control = { name: lines[0].replace(/^# Control /, '').trim() };
  let section = null;
  let prop = null;
  let list = null;
  for (const line of lines.slice(1)) {
    const family = line.match(/^Part of the control family (\w+)\./);
    if (family) control.family = family[1];
    const keyword = line.match(/^(Variant|Layout): <[^>]+> # \((required|optional)\)(?:.*one of: (.*))?/);
    if (keyword) {
      const key = keyword[1].toLowerCase();
      control[key] = { required: keyword[2] === 'required', values: keyword[3] ? [...keyword[3].matchAll(/`([^`]+)`/g)].map((m) => m[1]) : [] };
    }
    if (/^The `Variant` keyword/.test(line)) { list = control.variant.values; section = null; continue; }
    if (line.startsWith('Note: The list of variants')) control.variant.filtered = true;
    const containment = line.match(/^- Declared nesting: supports=(\w+), replicates=(\w+)/);
    if (containment) control.nesting = { supports: containment[1] === 'True', replicates: containment[2] === 'True' };
    const yamlChildren = line.match(/^- YAML children supported: (\w+); Canvas Component descendants supported: (\w+)/);
    if (yamlChildren) Object.assign(control.nesting, { yamlChildren: yamlChildren[1] === 'True', componentDescendants: yamlChildren[2] === 'True' });
    const allowed = line.match(/^- Supported immediate (parents|children): (.*)/);
    if (allowed) control.nesting[allowed[1]] = allowed[2].split(',').map((s) => s.trim());
    if (/^Do not use /.test(line)) control.deprecated = line;
    if (SECTIONS[line]) { section = SECTIONS[line]; control[section] = {}; list = null; continue; }
    // Propriétés propres à une variante : variantInputs.<variante>
    const variant = line.match(/^Additional input properties for variant `([^`]+)`:$/);
    if (variant) {
      control.variantInputs ??= {};
      control.variantInputs[variant[1]] = {};
      section = variant[1];
      list = null;
      continue;
    }
    const item = line.match(/^- `([^`]+)`$/);
    if (list && item) { list.push(item[1]); continue; }
    const p = line.match(/^  - ([A-Za-z0-9_]+): ([^-]+?)(?: - (.*))?$/);
    if (section && p) {
      prop = { type: p[2].trim() };
      if (p[3]) prop.description = p[3].trim();
      (SECTIONS_SET.has(section) ? control[section] : control.variantInputs[section])[p[1]] = prop;
      continue;
    }
    const attr = line.match(/^      (Default|Enum name|Enum values|Required): (.*)$/);
    if (section && prop && attr) {
      if (attr[1] === 'Default') prop.default = attr[2];
      if (attr[1] === 'Enum name') prop.enum = attr[2];
      if (attr[1] === 'Enum values') prop.values = attr[2].split(', ');
      if (attr[1] === 'Required') prop.required = attr[2] === 'true';
    }
  }
  return control;
}

const controls = {};
for (const file of readdirSync(join(root, 'raw')).filter((f) => f.endsWith('.md')).sort()) {
  const c = parseControl(readFileSync(join(root, 'raw', file), 'utf8'));
  controls[c.name] = c;
}
// Variantes de galerie filtrées par le MCP : relevées dans Studio (Insérer → galeries, puis chaque Disposition), avec les
// propriétés de leur variante de base. Liste complète : la galerie n'est plus marquée filtered.
const GALLERY_LAYOUTS = {
  Vertical: ['OneTextVariant', 'TwoTextVariant', 'ThreeTextVariant', 'OneTextOneImageVariant', 'TwoTextOneImageVariant',
    'ThreeTextOneImageVariant', 'OneImageTwoColumnVariant', 'OneImageThreeColumnVariant', 'TwoTextOneImageTwoColumnVariant',
    'TwoTextOneImageTwoColumnOverlayVariant'],
  Horizontal: ['TwoTextOneImageVariant', 'TwoTextOneImageOverlayVariant'],
  VariableHeight: ['SocialFeed', 'NewsFeed'],
};
const gallery = controls.Gallery;
for (const [base, layouts] of Object.entries(GALLERY_LAYOUTS)) {
  const prefix = base === 'VariableHeight' ? 'Flexible' : base;
  for (const layout of layouts) {
    const name = `BrowseLayout_${prefix}_${layout}_ver5.0`;
    gallery.variant.values.push(name);
    gallery.variantInputs[name] = gallery.variantInputs[base];
  }
}
delete gallery.variant.filtered;

writeFileSync(join(root, 'controls.json'), JSON.stringify(controls, null, 1) + '\n');
console.log(`${Object.keys(controls).length} contrôles → reference/controls/controls.json`);
