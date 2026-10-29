// Vues et formulaires des tables : views/*.yaml et forms/*.yaml → savedquery (fetchxml, layoutxml) et systemform (formxml), par la Web API.
// Le YAML garantit la présence de ses éléments sans posséder la vue ou le formulaire : le XML de l'environnement est
// patché, jamais régénéré, pour garder ce qui a été fait dans le maker (contrôles PCF, réglages des champs…).
import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { parse } from 'yaml';
import { labelMap, naming, quote } from './tables.mjs';

const COMPONENT = { table: 1, view: 26, form: 60 };
export const DEFAULT_WIDTH = 150;
const typeOf = (attr) => attr.AttributeTypeName?.Value;

// Contrôles standard par type de colonne (AttributeTypeName : AttributeType vaut Virtual pour fichier, image et choix multiple),
// quand aucun formulaire de la table n'en fournit un. Image : contrôle inconnu, à reprendre d'un formulaire.
const CLASSIDS = {
  StringType: '{4273EDBD-AC1D-40d3-9FB2-095C621B552D}',
  MemoType: '{E0DECE4B-6FC8-4a8f-A065-082708572369}',
  IntegerType: '{C6D124CA-7EDA-4a60-AEA9-7FB8D318B68F}',
  DecimalType: '{C3EFE0C3-0EC6-42be-8349-CBD9079DFD8E}',
  DoubleType: '{0D2C745A-E5A8-4c8f-BA63-C6D3BB604660}',
  MoneyType: '{533B9E00-756B-4312-95A0-DC888637AC78}',
  DateTimeType: '{5B773807-9FB2-42db-97C3-7A91EFF8ADFF}',
  BooleanType: '{67FAC785-CD58-4f9f-ABB3-4B7DDC6ED5ED}',
  PicklistType: '{3EF39988-22BB-4f0b-BBBE-64B5A3748AEE}',
  StateType: '{3EF39988-22BB-4f0b-BBBE-64B5A3748AEE}',
  StatusType: '{5D68B988-0661-4db2-BC3E-17598AD3BE6C}',
  LookupType: '{270BD3DB-D9AF-4782-9025-509E298DEC0A}',
  OwnerType: '{270BD3DB-D9AF-4782-9025-509E298DEC0A}',
  CustomerType: '{270BD3DB-D9AF-4782-9025-509E298DEC0A}',
  MultiSelectPicklistType: '{4AA28AB7-9C13-4F57-A73D-AD894D048B5F}',
  FileType: '{0A7FF475-B016-4687-9CE5-042BFDBD6519}',
};

// kind : 'views' ou 'forms', dossier du projet
export function specFiles(project, kind) {
  const dir = project.paths[kind];
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => /\.ya?ml$/.test(f) && !f.startsWith('_')).map((f) => join(dir, f));
}

export const readSpecs = (files) => files.map((file) => parse(readFileSync(file, 'utf8')) ?? {});

// --- XML ---

export const parseXml = (text) => new DOMParser().parseFromString(text, 'text/xml');
const serialize = (doc) => new XMLSerializer().serializeToString(doc);
export const children = (node, tag) => [...(node?.childNodes ?? [])].filter((n) => n.nodeType === 1 && (!tag || n.tagName === tag));
export const child = (node, tag) => children(node, tag)[0];
export const all = (node, tag) => [...node.getElementsByTagName(tag)];

function element(doc, tag, attrs = {}, kids = []) {
  const el = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) el.setAttribute(k, String(v));
  for (const kid of kids) el.appendChild(kid);
  return el;
}

function ensure(parent, tag) {
  return child(parent, tag) ?? parent.appendChild(parent.ownerDocument.createElement(tag));
}

const guid = () => `{${randomUUID().toUpperCase()}}`;

// <labels> d'un onglet, d'une section ou d'une cellule
const readLabels = (node) => children(child(node, 'labels'), 'label').map((l) => l.getAttribute('description'));

function setLabels(node, map) {
  const labels = ensure(node, 'labels');
  let changed = false;
  for (const [lcid, text] of Object.entries(map)) {
    const label = children(labels, 'label').find((l) => l.getAttribute('languagecode') === lcid);
    if (label?.getAttribute('description') === text) continue;
    if (label) label.setAttribute('description', text);
    else labels.appendChild(element(node.ownerDocument, 'label', { description: text, languagecode: lcid }));
    changed = true;
  }
  return changed;
}

const labelsNode = (doc, map) => element(doc, 'labels', {}, Object.entries(map).map(([lcid, text]) => element(doc, 'label', { description: text, languagecode: lcid })));

// --- Lecture de l'environnement ---

export async function readTable(dv, name, prefix) {
  const { withPrefix } = naming(prefix);
  const select = '$select=MetadataId,LogicalName,SchemaName,ObjectTypeCode,PrimaryIdAttribute,PrimaryNameAttribute&$expand=Attributes($select=LogicalName,SchemaName,AttributeTypeName,DisplayName)';
  for (const logical of [...new Set([withPrefix(name).toLowerCase(), name.toLowerCase()])]) {
    const table = await dv.find(`EntityDefinitions(LogicalName=${quote(logical)})?${select}`);
    if (table) return table;
  }
}

export async function readEnvironment(dv, specs, { solution, prefix }) {
  const [{ solutionid }] = (await dv.get(`solutions?$filter=uniquename eq ${quote(solution)}&$select=solutionid`)).value;
  // Une table ajoutée avec tous ses sous-composants (rootcomponentbehavior 0) couvre ses vues et formulaires
  const components = await dv.getAll(`solutioncomponents?$filter=_solutionid_value eq ${solutionid} and (componenttype eq ${COMPONENT.table} or componenttype eq ${COMPONENT.view} or componenttype eq ${COMPONENT.form})&$select=objectid,componenttype,rootcomponentbehavior`);
  const members = new Set(components.filter((c) => c.componenttype !== COMPONENT.table || c.rootcomponentbehavior === 0).map((c) => c.objectid));
  // Par nom du YAML (undefined : table introuvable)
  const tables = new Map();
  for (const spec of specs) {
    const key = spec.Table.toLowerCase();
    if (tables.has(key)) continue;
    const table = await readTable(dv, spec.Table, prefix);
    tables.set(key, table);
    if (!table) continue;
    const name = quote(table.LogicalName);
    table.views = !spec.Views ? [] : await dv.getAll(`savedqueries?$filter=returnedtypecode eq ${name} and querytype eq 0&$select=savedqueryid,name,fetchxml,layoutxml`);
    table.forms = !spec.Forms ? [] : await dv.getAll(`systemforms?$filter=objecttypecode eq ${name} and type eq 2&$select=formid,name,formxml`);
  }
  return { tables, members };
}

// --- Plan ---

// Colonne du YAML (nom sans préfixe ou nom logique) → attribut de la table
function columnResolver(table, prefix) {
  const { withPrefix } = naming(prefix);
  const byName = new Map(table.Attributes.map((a) => [a.LogicalName, a]));
  return (name) => byName.get(withPrefix(name).toLowerCase()) ?? byName.get(name.toLowerCase());
}

const columnSpec = (c) => (typeof c === 'string' ? { Name: c } : c);
const orderSpec = (o) => (typeof o === 'string' ? { Column: o } : o);
export const same = (a, b) => a?.toLowerCase() === b?.toLowerCase();

export function plan(specs, env, ctx, { destructive }) {
  const steps = [];
  const warnings = [];
  const errors = [];
  const touched = new Set();

  for (const spec of specs) {
    const table = env.tables.get(spec.Table.toLowerCase());
    if (!table) {
      errors.push(`Table '${spec.Table}' introuvable dans l'environnement.`);
      continue;
    }
    const resolve = columnResolver(table, ctx.prefix);
    const column = (name, where) => {
      const attr = resolve(name);
      if (!attr) errors.push(`${where} : colonne '${name}' introuvable dans ${table.LogicalName}.`);
      return attr;
    };
    const count = errors.length;
    const work = [
      ...(spec.Views ?? []).map((view) => planView(table, view, column, env, ctx, { destructive, warnings })),
      ...(spec.Forms ?? []).map((form) => planForm(table, form, column, env, ctx, { destructive, warnings, errors })),
    ];
    if (errors.length > count) continue;
    for (const step of work.flat()) {
      steps.push(step);
      touched.add(table.LogicalName);
    }
  }
  return { steps, warnings, errors, touched: [...touched] };
}

function planView(table, spec, column, env, ctx, { destructive, warnings }) {
  const where = `Vue '${spec.Name}'`;
  const columns = spec.Columns.map(columnSpec).map((c) => ({ ...c, attr: column(c.Name, where) }));
  const orders = spec.Order?.map(orderSpec).map((o) => ({ ...o, attr: column(o.Column, where) }));
  const conditions = spec.Filter?.map((f) => ({ ...f, attr: column(f.Column, where) }));
  if ([...columns, ...(orders ?? []), ...(conditions ?? [])].some((c) => !c.attr)) return [];

  const existing = table.views.find((v) => same(v.name, spec.Name));
  const fetch = parseXml(existing?.fetchxml ?? `<fetch version="1.0" mapping="logical"><entity name="${table.LogicalName}"><attribute name="${table.PrimaryIdAttribute}"/></entity></fetch>`);
  const layout = parseXml(existing?.layoutxml ?? `<grid name="resultset" object="${table.ObjectTypeCode}" jump="${table.PrimaryNameAttribute}" select="1" icon="1" preview="1"><row name="result" id="${table.PrimaryIdAttribute}"/></grid>`);
  const entity = child(fetch.documentElement, 'entity');
  const row = child(layout.documentElement, 'row');
  const changes = [];

  for (const c of columns) {
    const name = c.attr.LogicalName;
    let cell = children(row, 'cell').find((n) => n.getAttribute('name') === name);
    if (!cell) {
      cell = row.appendChild(element(layout, 'cell', { name, width: c.Width ?? DEFAULT_WIDTH }));
      changes.push(`+ ${name}`);
    } else if (c.Width !== undefined && cell.getAttribute('width') !== String(c.Width)) {
      cell.setAttribute('width', c.Width);
      changes.push(`~ largeur ${name}`);
    }
    if (!children(entity, 'attribute').some((a) => a.getAttribute('name') === name)) entity.appendChild(element(fetch, 'attribute', { name }));
  }

  const wanted = new Set(columns.map((c) => c.attr.LogicalName));
  for (const cell of children(row, 'cell').filter((n) => !wanted.has(n.getAttribute('name')))) {
    const name = cell.getAttribute('name');
    if (!destructive) {
      if (existing) warnings.push(`${table.LogicalName}, ${where} : colonne ${name} absente du YAML (--destructive la retire)`);
      continue;
    }
    row.removeChild(cell);
    // Colonnes liées (alias.colonne) : l'attribut est dans un link-entity, laissé tel quel
    const attribute = children(entity, 'attribute').find((a) => a.getAttribute('name') === name);
    if (attribute) entity.removeChild(attribute);
    changes.push(`- ${name}`);
  }

  // Tri et filtre : remplacés quand le YAML les donne, gardés sinon
  if (orders) {
    const before = children(entity, 'order').map((o) => `${o.getAttribute('attribute')}:${o.getAttribute('descending')}`).join();
    const after = orders.map((o) => `${o.attr.LogicalName}:${!!o.Descending}`).join();
    if (before !== after) {
      for (const o of children(entity, 'order')) entity.removeChild(o);
      for (const o of orders) entity.appendChild(element(fetch, 'order', { attribute: o.attr.LogicalName, descending: !!o.Descending }));
      changes.push('~ tri');
    }
  }
  if (conditions) {
    const filter = element(fetch, 'filter', { type: 'and' }, conditions.map((f) => {
      const values = Array.isArray(f.Value) ? f.Value : [];
      const condition = element(fetch, 'condition', { attribute: f.attr.LogicalName, operator: f.Operator ?? 'eq', value: Array.isArray(f.Value) ? undefined : f.Value });
      for (const v of values) condition.appendChild(element(fetch, 'value', {}, [fetch.createTextNode(String(v))]));
      return condition;
    }));
    const current = child(entity, 'filter');
    if (!current || serialize(current) !== serialize(filter)) {
      if (current) entity.replaceChild(filter, current);
      else entity.appendChild(filter);
      changes.push('~ filtre');
    }
  }

  const label = `${table.LogicalName} : ${spec.Name}`;
  const fields = { fetchxml: serialize(fetch), layoutxml: serialize(layout) };
  if (!existing) {
    return [{
      op: '+', label: `${label} (${columns.map((c) => c.attr.LogicalName).join(', ')})`,
      run: (dv) => dv.post('savedqueries', { name: spec.Name, returnedtypecode: table.LogicalName, querytype: 0, ...fields }, { solution: ctx.solution }),
    }];
  }
  const steps = [];
  if (changes.length) {
    steps.push({ op: changes.some((c) => c.startsWith('-')) ? '-' : '~', label: `${label} : ${changes.join(', ')}`, run: (dv) => dv.patch(`savedqueries(${existing.savedqueryid})`, fields) });
  }
  if (!env.members.has(existing.savedqueryid) && !env.members.has(table.MetadataId)) steps.push(addToSolution(label, existing.savedqueryid, COMPONENT.view, ctx));
  return steps;
}

const addToSolution = (label, id, type, { solution }) => ({
  op: '+', label: `${label} : ajout à la solution`,
  run: (dv) => dv.post('AddSolutionComponent', { ComponentId: id, ComponentType: type, SolutionUniqueName: solution, AddRequiredComponents: false }),
});

// Contrôle de chaque type de colonne d'après les formulaires de la table (sinon contrôle standard)
function classIds(table, resolveLogical) {
  const learned = {};
  for (const form of table.forms) {
    for (const control of all(parseXml(form.formxml), 'control')) {
      const attr = resolveLogical(control.getAttribute('datafieldname') ?? '');
      if (attr && control.getAttribute('classid')) learned[typeOf(attr)] ??= control.getAttribute('classid');
    }
  }
  return (attr) => learned[typeOf(attr)] ?? CLASSIDS[typeOf(attr)];
}

function planForm(table, spec, column, env, ctx, { destructive, warnings, errors }) {
  const where = `Formulaire '${spec.Name}'`;
  const tabs = spec.Tabs.map((tab) => ({
    ...tab,
    sections: tab.Sections.map((section) => ({ ...section, attrs: section.Columns.map((c) => column(c, where)) })),
  }));
  if (tabs.some((t) => t.sections.some((s) => s.attrs.some((a) => !a)))) return [];

  const existing = table.forms.find((f) => same(f.name, spec.Name));
  const doc = parseXml(existing?.formxml ?? '<form><tabs/></form>');
  const tabsNode = ensure(doc.documentElement, 'tabs');
  const byLogical = new Map(table.Attributes.map((a) => [a.LogicalName, a]));
  const classId = classIds(table, (name) => byLogical.get(name.toLowerCase()));
  const changes = [];
  const count = errors.length;
  const field = (cell) => child(cell, 'control')?.getAttribute('datafieldname')?.toLowerCase();
  const allCells = () => all(tabsNode, 'cell').filter(field);
  // Onglet ou section reconnu par son nom, sinon par un de ses libellés
  const match = (nodes, s) => nodes.find((n) => n.getAttribute('name') === s.Name) ?? nodes.find((n) => readLabels(n).some((l) => l === (typeof s.Label === 'string' ? s.Label : s.Name)));
  const labelOf = (s) => labelMap(s.Label ?? s.Name, ctx);
  // Onglets et sections du YAML, trouvés ou créés ; section → ses colonnes
  const tabsKept = new Set();
  const sectionFields = new Map();

  for (const tabSpec of tabs) {
    let tab = match(children(tabsNode, 'tab'), tabSpec);
    if (!tab) {
      tab = tabsNode.appendChild(element(doc, 'tab', { name: tabSpec.Name, id: guid(), IsUserDefined: 1, verticallayout: 'true', showlabel: 'true' }, [
        labelsNode(doc, labelOf(tabSpec)),
        element(doc, 'columns', {}, [element(doc, 'column', { width: '100%' }, [element(doc, 'sections')])]),
      ]));
      changes.push(`+ onglet ${tabSpec.Name}`);
    } else if (tabSpec.Label !== undefined && setLabels(tab, labelOf(tabSpec))) changes.push(`~ onglet ${tabSpec.Name}`);
    tabsKept.add(tab);

    for (const sectionSpec of tabSpec.sections) {
      const path = `${tabSpec.Name}/${sectionSpec.Name}`;
      let section = match(all(tab, 'section'), sectionSpec);
      if (!section) {
        const sections = ensure(ensure(child(tab, 'columns') ?? tab.appendChild(element(doc, 'columns')), 'column'), 'sections');
        section = sections.appendChild(element(doc, 'section', { name: sectionSpec.Name, id: guid(), IsUserDefined: 1, showlabel: 'true', showbar: 'false' }, [
          labelsNode(doc, labelOf(sectionSpec)),
          element(doc, 'rows'),
        ]));
        changes.push(`+ section ${path}`);
      } else if (sectionSpec.Label !== undefined && setLabels(section, labelOf(sectionSpec))) changes.push(`~ section ${path}`);
      sectionFields.set(section, new Set(sectionSpec.attrs.map((a) => a.LogicalName)));
      const rows = ensure(section, 'rows');

      for (const attr of sectionSpec.attrs) {
        const name = attr.LogicalName;
        if (all(section, 'cell').some((c) => field(c) === name)) continue;
        const elsewhere = allCells().find((c) => field(c) === name);
        if (elsewhere) {
          // Déplacée telle quelle : son contrôle (PCF compris) et ses réglages suivent
          if (destructive) {
            const row = elsewhere.parentNode;
            row.removeChild(elsewhere);
            if (!children(row, 'cell').length) row.parentNode.removeChild(row);
            rows.appendChild(element(doc, 'row', {}, [elsewhere]));
            changes.push(`~ ${name} déplacé dans ${path}`);
          } else warnings.push(`${table.LogicalName}, ${where} : ${name} est déjà dans une autre section, laissé en place (--destructive le déplace dans ${path})`);
          continue;
        }
        const classid = classId(attr);
        if (!classid) {
          errors.push(`${table.LogicalName}, ${where} : pas de contrôle connu pour ${name} (type ${typeOf(attr)}). Place-le une fois dans un formulaire de la table, dans le maker : son contrôle sera repris.`);
          continue;
        }
        const display = attr.DisplayName?.UserLocalizedLabel?.Label ?? '';
        rows.appendChild(element(doc, 'row', {}, [element(doc, 'cell', { id: guid() }, [
          labelsNode(doc, { [ctx.language]: display }),
          element(doc, 'control', { id: name, classid, datafieldname: name }),
        ])]));
        changes.push(`+ ${name}`);
      }
    }
  }
  if (errors.length > count) return [];

  // Ce qui n'est pas dans le YAML : retiré avec --destructive, signalé sinon. En-tête et pied de page ne sont pas concernés.
  if (existing) {
    for (const tab of children(tabsNode, 'tab')) {
      const tabName = tab.getAttribute('name') || readLabels(tab)[0];
      if (!tabsKept.has(tab)) {
        if (destructive) {
          tabsNode.removeChild(tab);
          changes.push(`- onglet ${tabName}`);
        } else warnings.push(`${table.LogicalName}, ${where} : onglet ${tabName} absent du YAML (--destructive le retire)`);
        continue;
      }
      for (const section of all(tab, 'section')) {
        const sectionName = section.getAttribute('name') || readLabels(section)[0];
        const fields = sectionFields.get(section);
        if (!fields) {
          if (destructive) {
            section.parentNode.removeChild(section);
            changes.push(`- section ${tabName}/${sectionName}`);
          } else warnings.push(`${table.LogicalName}, ${where} : section ${tabName}/${sectionName} absente du YAML (--destructive la retire)`);
          continue;
        }
        for (const cell of all(section, 'cell').filter((c) => field(c) && !fields.has(field(c)))) {
          if (destructive) {
            const row = cell.parentNode;
            row.removeChild(cell);
            if (!children(row, 'cell').length) row.parentNode.removeChild(row);
            changes.push(`- ${field(cell)}`);
          } else warnings.push(`${table.LogicalName}, ${where} : ${field(cell)} dans ${tabName}/${sectionName}, absent du YAML (--destructive le retire)`);
        }
      }
    }
  }

  const label = `${table.LogicalName} : ${spec.Name}`;
  const formxml = serialize(doc);
  if (!existing) {
    return [{
      op: '+', label,
      run: (dv) => dv.post('systemforms', { name: spec.Name, objecttypecode: table.LogicalName, type: 2, formxml }, { solution: ctx.solution }),
    }];
  }
  const steps = [];
  if (changes.length) {
    steps.push({ op: changes.some((c) => c.startsWith('-')) ? '-' : '~', label: `${label} : ${changes.join(', ')}`, run: (dv) => dv.patch(`systemforms(${existing.formid})`, { formxml }) });
  }
  if (!env.members.has(existing.formid) && !env.members.has(table.MetadataId)) steps.push(addToSolution(label, existing.formid, COMPONENT.form, ctx));
  return steps;
}

export async function publish(dv, tables) {
  await dv.post('PublishXml', { ParameterXml: `<importexportxml><entities>${tables.map((t) => `<entity>${t}</entity>`).join('')}</entities></importexportxml>` });
}
