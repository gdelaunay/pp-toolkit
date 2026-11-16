// pp views pull / pp forms pull : environnement → views/*.yaml et forms/*.yaml.
// Seuls les vues et formulaires nommés dans le YAML sont relus : un autre s'ajoute en le nommant (pp views pull <table> <nom…>).
// Les fichiers sont modifiés sur place, propriété par propriété : une propriété équivalente à l'environnement n'est pas réécrite.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Document, parse, parseDocument } from 'yaml';
import { labelMap, naming, yamlLabel } from './tables.mjs';
import { unpadSequences } from './tables-pull.mjs';
import { DEFAULT_WIDTH, readEnvironment, specFiles } from './views-forms.mjs';
import { all, child, children, parseXml, same } from './xml.mjs';
import { schemaErrors } from './yaml-schema.mjs';
import { tr } from './i18n.mjs';

const KINDS = {
  views: { list: 'Views', what: 'Vue', items: (table) => table.views, keys: { Columns: 'colonnes', Order: 'tri', Filter: 'filtre' } },
  forms: { list: 'Forms', what: 'Formulaire', items: (table) => table.forms, keys: { Tabs: 'onglets' } },
};
const json = (v) => JSON.stringify(v);

// Opérateurs de filtre acceptés par le YAML
const OPERATORS = new Set(parse(readFileSync(join(import.meta.dirname, '../reference/schemas/views.schema.yaml'), 'utf8'))
  .$defs.View.properties.Filter.items.properties.Operator.enum);

// <labels> → { <LCID>: texte }
const xmlLabels = (node) => Object.fromEntries(children(child(node, 'labels'), 'label')
  .filter((l) => l.getAttribute('description')).map((l) => [Number(l.getAttribute('languagecode')), l.getAttribute('description')]));

const scalar = (v) => (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v);

// --- Spec voulue, déduite du XML de l'environnement (forme du YAML) ---

function desiredView(saved, spell, warn) {
  const entity = child(parseXml(saved.fetchxml).documentElement, 'entity');
  const columns = [];
  for (const cell of children(child(parseXml(saved.layoutxml).documentElement, 'row'), 'cell')) {
    const name = cell.getAttribute('name');
    if (name.includes('.')) {
      warn(tr`colonne liée ${name} ignorée`);
      continue;
    }
    const width = Number(cell.getAttribute('width'));
    columns.push(width && width !== DEFAULT_WIDTH ? { Name: spell(name), Width: width } : spell(name));
  }
  const view = { Columns: columns };
  const orders = children(entity, 'order');
  if (orders.length) view.Order = orders.map((o) => (o.getAttribute('descending') === 'true' ? { Column: spell(o.getAttribute('attribute')), Descending: true } : spell(o.getAttribute('attribute'))));

  // Filtre : un seul niveau en ET, sinon gardé tel quel dans le YAML
  const filters = children(entity, 'filter');
  const simple = filters.length === 1 && filters[0].getAttribute('type') !== 'or' && !children(filters[0], 'filter').length;
  const conditions = simple ? children(filters[0], 'condition') : [];
  if (filters.length && (!simple || conditions.some((c) => c.getAttribute('entityname') || !OPERATORS.has(c.getAttribute('operator'))))) {
    warn(tr`filtre imbriqué, en OU ou à opérateur non géré : laissé tel quel dans le YAML`);
    view.Filter = null;
  } else if (conditions.length) {
    view.Filter = conditions.map((c) => {
      const condition = { Column: spell(c.getAttribute('attribute')) };
      const operator = c.getAttribute('operator');
      if (operator !== 'eq') condition.Operator = operator;
      const values = children(c, 'value').map((v) => scalar(v.textContent));
      if (values.length) condition.Value = values;
      else if (c.hasAttribute('value')) condition.Value = scalar(c.getAttribute('value'));
      return condition;
    });
  }
  return view;
}

// current : formulaire du YAML, dont les noms d'onglets et de sections sont gardés quand le push les reconnaît (nom, sinon libellé)
function desiredForm(saved, current, spell, ctx, warn) {
  const nameOf = (node) => node.getAttribute('name') || Object.values(xmlLabels(node))[0];
  const matchOf = (specs, node) => specs?.find((s) => s.Name === node.getAttribute('name'))
    ?? specs?.find((s) => Object.values(xmlLabels(node)).includes(typeof s.Label === 'string' ? s.Label : s.Name));
  const withLabel = (spec, node) => {
    const label = yamlLabel(xmlLabels(node), ctx);
    return label === undefined || label === spec.Name ? spec : { Name: spec.Name, Label: label, ...spec };
  };
  const placed = new Set();
  let ignored = 0;
  const tabs = [];
  for (const tab of children(child(parseXml(saved.formxml).documentElement, 'tabs'), 'tab')) {
    const tabSpec = matchOf(current.Tabs, tab);
    const sections = all(tab, 'section').map((section) => {
      const columns = [];
      for (const control of all(section, 'cell').map((c) => child(c, 'control')).filter(Boolean)) {
        const name = control.getAttribute('datafieldname')?.toLowerCase();
        if (!name) ignored++;
        else if (placed.has(name)) warn(tr`${name} présent deux fois, gardé à sa première place`);
        else {
          placed.add(name);
          columns.push(spell(name));
        }
      }
      return withLabel({ Name: matchOf(tabSpec?.Sections, section)?.Name ?? nameOf(section), Columns: columns }, section);
    });
    if (!sections.length) {
      warn(tr`onglet ${nameOf(tab)} sans section ignoré`);
      continue;
    }
    tabs.push(withLabel({ Name: tabSpec?.Name ?? nameOf(tab), Sections: sections }, tab));
  }
  if (ignored) warn(tr`${ignored} élément(s) sans colonne ignoré(s) (sous-grilles, ressources web…)`);
  return { Tabs: tabs };
}

// --- Comparaison : noms résolus (avec ou sans préfixe), défauts appliqués ---

function normalizer(table, ctx) {
  const n = naming(ctx.prefix);
  const byName = new Map(table.Attributes.map((a) => [a.LogicalName, a]));
  const col = (name) => (byName.get(n.withPrefix(name).toLowerCase()) ?? byName.get(name.toLowerCase()))?.LogicalName ?? name.toLowerCase();
  const label = (s) => json(labelMap(s.Label ?? s.Name, ctx));
  return {
    col,
    Columns: (v) => v?.map((c) => (typeof c === 'string' ? { Name: c } : c)).map((c) => [col(c.Name), c.Width ?? DEFAULT_WIDTH]),
    Order: (v) => v?.map((o) => (typeof o === 'string' ? { Column: o } : o)).map((o) => [col(o.Column), !!o.Descending]),
    Filter: (v) => v?.map((f) => [col(f.Column), f.Operator ?? 'eq', json([f.Value].flat().map(String))]),
    Tabs: (v) => v?.map((t) => [t.Name, label(t), t.Sections.map((s) => [s.Name, label(s), s.Columns.map(col)])]),
  };
}

// Nom d'une colonne pour le YAML : celui déjà écrit s'il désigne la même colonne, sinon sans préfixe pour les nôtres
function speller(table, ctx, written) {
  const n = naming(ctx.prefix);
  const byLogical = new Map(table.Attributes.map((a) => [a.LogicalName, a]));
  return (logical) => {
    if (written.has(logical)) return written.get(logical);
    const attr = byLogical.get(logical);
    return attr && n.ours(logical) ? n.bare(attr.SchemaName) : logical;
  };
}

// Noms de colonnes écrits dans une spec (vue ou formulaire)
function writtenNames(spec) {
  const names = [];
  for (const c of spec.Columns ?? []) names.push(typeof c === 'string' ? c : c.Name);
  for (const o of spec.Order ?? []) names.push(typeof o === 'string' ? o : o.Column);
  for (const f of spec.Filter ?? []) names.push(f.Column);
  for (const t of spec.Tabs ?? []) for (const s of t.Sections ?? []) names.push(...(s.Columns ?? []));
  return names;
}

// Style des specs : listes de colonnes et conditions en ligne, structure des formulaires en blocs
function node(doc, key, value) {
  const created = doc.createNode(value);
  const flow = (n) => n && (n.flow = true);
  if (key === 'Columns' || key === 'Order') flow(created);
  if (key === 'Filter') created.items.forEach(flow);
  if (key === 'Tabs') {
    for (const tab of created.items) {
      flow(tab.get('Label', true)?.items && tab.get('Label', true));
      for (const section of tab.get('Sections', true).items) {
        flow(section.get('Label', true)?.items && section.get('Label', true));
        flow(section.get('Columns', true));
      }
    }
  }
  return created;
}

// requested : [table, nom…] pour ajouter des vues ou formulaires au YAML ; [table] seul : liste ce qui peut l'être
export async function pull(kind, dv, project, ctx, requested = []) {
  const { list, what, items, keys } = KINDS[kind];
  const n = naming(ctx.prefix);
  const changes = [];
  const warnings = [];
  const docs = new Map(specFiles(project, kind).map((file) => [file, parseDocument(readFileSync(file, 'utf8'))]));
  const added = new Set();
  const created = [];

  const [tableName, ...names] = requested;
  if (tableName) {
    const { tables } = await readEnvironment(dv, [{ Table: tableName, [list]: [] }], ctx);
    const table = tables.get(tableName.toLowerCase());
    if (!table) throw new Error(tr`Table '${tableName}' introuvable dans l'environnement.`);
    const inYaml = new Set();
    let file = [...docs].find(([, doc]) => {
      const spec = doc.toJS() ?? {};
      if (!spec.Table) return false;
      const match = [spec.Table, n.withPrefix(spec.Table)].some((t) => same(t, table.LogicalName));
      if (match) for (const item of spec[list] ?? []) inYaml.add(item.Name.toLowerCase());
      return match;
    })?.[0];
    const available = items(table).map((i) => i.name).sort((a, b) => a.localeCompare(b));
    if (!names.length) return { available: available.map((name) => ({ name, inYaml: inYaml.has(name.toLowerCase()) })) };

    if (!file) {
      file = join(project.paths[kind], `${n.bare(table.LogicalName)}.yaml`);
      if (existsSync(file)) throw new Error(tr`${file} existe déjà pour une autre table : ajoute-y la table à la main, ou renomme-le.`);
      const doc = new Document({ Table: n.ours(table.LogicalName) ? n.bare(table.SchemaName) : table.LogicalName, [list]: [] });
      doc.commentBefore = tr` Généré par pp ${kind} pull depuis l'environnement (table ${table.LogicalName}).`;
      docs.set(file, doc);
      created.push(file);
    }
    const doc = docs.get(file);
    for (const name of names) {
      const found = items(table).find((i) => same(i.name, name));
      if (!found) throw new Error(tr`${what} '${name}' introuvable pour ${table.LogicalName}. Disponibles : ${available.join(', ')}`);
      if (inYaml.has(found.name.toLowerCase())) continue;
      const item = doc.createNode({ Name: found.name });
      doc.get(list, true).items.push(item);
      added.add(item);
    }
  }

  const specs = [...docs.values()].map((doc) => doc.toJS() ?? {});
  const env = await readEnvironment(dv, specs, ctx);
  for (const [file, doc] of docs) {
    const spec = doc.toJS() ?? {};
    const table = env.tables.get(spec.Table.toLowerCase());
    if (!table) {
      warnings.push(tr`${file} : table '${spec.Table}' introuvable dans l'environnement (YAML laissé tel quel).`);
      continue;
    }
    const normalize = normalizer(table, ctx);
    const seq = doc.get(list, true);
    seq.items = seq.items.filter((item) => {
      const current = item.toJS(doc);
      const where = `${table.LogicalName} : ${current.Name}`;
      const saved = items(table).find((i) => same(i.name, current.Name));
      if (!saved) {
        changes.push({ op: '-', file, label: where });
        return false;
      }
      const written = new Map(writtenNames(current).map((name) => [normalize.col(name), name]));
      const warn = (message) => warnings.push(`${where} : ${message}`);
      const desired = kind === 'views' ? desiredView(saved, speller(table, ctx, written), warn) : desiredForm(saved, current, speller(table, ctx, written), ctx, warn);
      const changed = [];
      for (const key of Object.keys(keys)) {
        const wanted = desired[key];
        if (wanted === null || json(normalize[key](current[key])) === json(normalize[key](wanted))) continue;
        if (wanted === undefined) item.delete(key);
        else item.set(key, node(doc, key, wanted));
        changed.push(keys[key]);
      }
      if (added.has(item)) changes.push({ op: '+', file, label: where });
      else if (changed.length) changes.push({ op: '~', file, label: `${where} : ${changed.join(', ')}` });
      return true;
    });
  }

  const touched = new Set([...changes.map((c) => c.file), ...created]);
  return {
    changes,
    warnings,
    // Le YAML est validé avant d'être écrit : un fichier invalide bloquerait les commandes suivantes
    write() {
      const invalid = [...touched].flatMap((file) => schemaErrors(kind, docs.get(file).toJS() ?? {}).map((e) => `${file} : ${e}`));
      if (invalid.length) throw new Error(tr`YAML obtenu invalide, rien n'est écrit :\n${invalid.join('\n')}`);
      if (created.length) mkdirSync(project.paths[kind], { recursive: true });
      for (const file of touched) writeFileSync(file, unpadSequences(docs.get(file).toString({ lineWidth: 0 })));
      return [...touched];
    },
  };
}
