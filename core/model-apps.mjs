// Apps model-driven : mda/*.yaml → appmodule, sitemap généré et composants (tables, vues, formulaires), par la Web API.
// L'app garde ce qui a été fait dans le maker (autres composants, réglages) ; le sitemap, lui, est celui du YAML.
import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOMParser } from '@xmldom/xmldom';
import { parse } from 'yaml';
import { labelMap, naming, quote } from './tables.mjs';

const COMPONENT = { table: 1, view: 26, form: 60, sitemap: 62, app: 80 };
// Icône fournie par le système pour les apps
const DEFAULT_ICON = '953b9fac-1e5e-e611-80d6-00155ded156f';

export function specFiles(project) {
  const dir = project.paths.mda;
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => /\.ya?ml$/.test(f) && !f.startsWith('_')).map((f) => join(dir, f));
}

export const readSpecs = (files) => files.map((file) => parse(readFileSync(file, 'utf8')) ?? {});

const tableEntry = (t) => (typeof t === 'string' ? { Table: t } : t);
const same = (a, b) => a?.toLowerCase() === b?.toLowerCase();
const unpublished = (set, query) => `${set}/Microsoft.Dynamics.CRM.RetrieveUnpublishedMultiple()?${query}`;

// --- Lecture de l'environnement ---

async function readTable(dv, name, prefix) {
  const { withPrefix } = naming(prefix);
  for (const logical of [...new Set([withPrefix(name).toLowerCase(), name.toLowerCase()])]) {
    const table = await dv.find(`EntityDefinitions(LogicalName=${quote(logical)})?$select=MetadataId,LogicalName`);
    if (table) return table;
  }
}

export async function readEnvironment(dv, specs, { solution, prefix }) {
  const { withPrefix } = naming(prefix);
  const [{ solutionid }] = (await dv.get(`solutions?$filter=uniquename eq ${quote(solution)}&$select=solutionid`)).value;
  const components = await dv.getAll(`solutioncomponents?$filter=_solutionid_value eq ${solutionid} and (componenttype eq ${COMPONENT.app} or componenttype eq ${COMPONENT.sitemap})&$select=objectid`);
  const members = new Set(components.map((c) => c.objectid));
  // Non publiés compris : une app créée par un push interrompu existe déjà
  const allApps = (await dv.get(unpublished('appmodules', '$select=appmoduleid,appmoduleidunique,name,uniquename,description,webresourceid'))).value;
  const allSitemaps = (await dv.get(unpublished('sitemaps', '$select=sitemapid,sitemapnameunique,sitemapxml'))).value;

  const apps = new Map();
  for (const spec of specs) {
    const uniquename = withPrefix(spec.UniqueName);
    const app = allApps.find((a) => same(a.uniquename, uniquename));
    if (app) {
      app.components = await dv.getAll(`appmodulecomponents?$filter=_appmoduleidunique_value eq ${app.appmoduleidunique}&$select=componenttype,objectid`);
      app.sitemap = allSitemaps.find((s) => same(s.sitemapnameunique, uniquename));
    }
    apps.set(uniquename.toLowerCase(), app);
  }

  // Par nom du YAML (undefined : table introuvable), avec vues publiques et formulaires principaux si l'app en cite
  const tables = new Map();
  for (const entry of specs.flatMap((s) => s.Navigation.flatMap((g) => g.Tables.map(tableEntry)))) {
    const key = entry.Table.toLowerCase();
    if (!tables.has(key)) tables.set(key, await readTable(dv, entry.Table, prefix));
    const table = tables.get(key);
    if (!table) continue;
    const name = quote(table.LogicalName);
    if (entry.Views && !table.views) table.views = await dv.getAll(`savedqueries?$filter=returnedtypecode eq ${name} and querytype eq 0&$select=savedqueryid,name`);
    if (entry.Forms && !table.forms) table.forms = await dv.getAll(`systemforms?$filter=objecttypecode eq ${name} and type eq 2&$select=formid,name`);
  }
  return { apps, tables, members };
}

// --- Sitemap ---

const parseXml = (text) => new DOMParser().parseFromString(text, 'text/xml');
const elements = (node, tag) => [...node.getElementsByTagName(tag)];
const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const titles = (map) => `<Titles>${Object.entries(map).map(([lcid, text]) => `<Title LCID="${lcid}" Title="${xmlEscape(text)}" />`).join('')}</Titles>`;

// Une zone, un groupe par entrée de Navigation, une sous-zone par table (libellé : celui de la table)
function sitemapXml(groups, ctx) {
  const body = groups.map((g, i) => `<Group Id="group_${i + 1}">${titles(g.label)}${g.tables.map((t) => `<SubArea Id="subarea_${t.LogicalName}_${i + 1}" Entity="${t.LogicalName}" />`).join('')}</Group>`).join('');
  return `<SiteMap IntroducedVersion="7.0.0.0"><Area Id="area_main" ShowGroups="true">${titles({ [ctx.language]: 'Navigation' })}${body}</Area></SiteMap>`;
}

// Ce qui compte pour comparer : groupes (libellés) et tables, dans l'ordre
function outline(xml) {
  return JSON.stringify(elements(parseXml(xml).documentElement, 'Group').map((g) => ({
    titles: Object.fromEntries(elements(g, 'Title').filter((t) => t.parentNode.parentNode === g).map((t) => [t.getAttribute('LCID'), t.getAttribute('Title')]).sort()),
    tables: elements(g, 'SubArea').map((s) => s.getAttribute('Entity')?.toLowerCase()),
  })));
}

// --- Plan ---

// componenttype → AppElementType de SaveAppModule
const ELEMENT = { [COMPONENT.table]: 'entity', [COMPONENT.view]: 'savedquery', 29: 'workflow', 59: 'savedqueryvisualization', [COMPONENT.form]: 'systemform', [COMPONENT.sitemap]: 'sitemap' };
const KIND = { [COMPONENT.table]: 'table', [COMPONENT.view]: 'vue', [COMPONENT.form]: 'formulaire' };
const KINDS = { [COMPONENT.table]: 'tables', [COMPONENT.view]: 'vues', [COMPONENT.form]: 'formulaires' };

// « tables a, b ; vues « X » (a) » : composants regroupés par type
const describe = (items) => Object.entries(KINDS)
  .map(([type, kind]) => [kind, items.filter((w) => w.type === Number(type)).map((w) => w.name)])
  .filter(([, names]) => names.length).map(([kind, names]) => `${kind} ${names.join(', ')}`).join(' ; ');

export function plan(specs, env, ctx, { destructive }) {
  const steps = [];
  const warnings = [];
  const errors = [];
  const touched = [];
  const { withPrefix } = naming(ctx.prefix);

  for (const spec of specs) {
    const uniquename = withPrefix(spec.UniqueName);
    const where = `App '${spec.Name}'`;
    const count = errors.length;

    // Composants voulus : { type, id, name }
    const wanted = [];
    const groups = spec.Navigation.map((g) => ({ label: labelMap(g.Group, ctx), tables: [] }));
    spec.Navigation.forEach((g, i) => {
      for (const entry of g.Tables.map(tableEntry)) {
        const table = env.tables.get(entry.Table.toLowerCase());
        if (!table) {
          errors.push(`${where} : table '${entry.Table}' introuvable dans l'environnement.`);
          continue;
        }
        groups[i].tables.push(table);
        wanted.push({ type: COMPONENT.table, id: table.MetadataId, name: table.LogicalName });
        for (const [list, items, idKey, type, command] of [[entry.Views, table.views, 'savedqueryid', COMPONENT.view, 'pp views push'], [entry.Forms, table.forms, 'formid', COMPONENT.form, 'pp forms push']]) {
          for (const name of list ?? []) {
            const found = items.find((v) => same(v.name, name));
            if (found) wanted.push({ type, id: found[idKey], name: `« ${name} » (${table.LogicalName})` });
            else errors.push(`${where} : ${KIND[type]} '${name}' introuvable pour ${table.LogicalName} (à créer avec ${command} ?).`);
          }
        }
      }
    });
    if (errors.length > count) continue;

    // Dédoublonnage : une table peut être dans plusieurs groupes
    const unique = [...new Map(wanted.map((w) => [w.id, w])).values()];
    const xml = sitemapXml(groups, ctx);
    const label = `app ${uniquename}`;
    const app = env.apps.get(uniquename.toLowerCase());
    const fields = { name: spec.Name, description: spec.Description ?? null };
    // Identifiants connus à l'exécution seulement : partagés entre les étapes
    const state = { appId: app?.appmoduleid, sitemapId: app?.sitemap?.sitemapid };
    // Sans isappaware : avec, Dataverse cherche l'app publiée de même nom unique, absente tant que l'app n'a pas de sitemap
    const createSitemap = async (dv) => {
      ({ sitemapid: state.sitemapId } = await dv.post('sitemaps?$select=sitemapid', { sitemapname: spec.Name, sitemapnameunique: uniquename, sitemapxml: xml }, { solution: ctx.solution, headers: { Prefer: 'return=representation' } }));
    };
    // Comme le designer : liste complète des composants (AddAppComponents enregistre account comme la table système entity)
    const save = (dv, elements) => dv.post('SaveAppModule', {
      AppModule: { '@odata.type': '#Microsoft.Dynamics.CRM.appmodule', appmoduleid: state.appId, uniquename, webresourceid: app?.webresourceid ?? DEFAULT_ICON, ...fields },
      AppElements: [{ ObjectId: state.sitemapId, AppElementType: ELEMENT[COMPONENT.sitemap] }, ...elements],
      IsNew: false,
      SolutionUniqueName: ctx.solution,
    });
    const element = (w) => ({ ObjectId: w.id, AppElementType: ELEMENT[w.type] });

    if (!app) {
      steps.push({
        op: '+', label: `${label} « ${spec.Name} »`,
        run: async (dv) => {
          // Id fixé ici : relire l'app créée échoue tant qu'elle n'est pas publiée
          state.appId = randomUUID();
          await dv.post('appmodules', { appmoduleid: state.appId, ...fields, uniquename, webresourceid: DEFAULT_ICON, clienttype: 4 }, { solution: ctx.solution });
          touched.push(state.appId);
        },
      });
      steps.push({ op: '+', label: `${label} : sitemap (${groups.length} groupe(s))`, run: createSitemap });
      steps.push({ op: '+', label: `${label} : ajout de ${describe(unique)}`, run: (dv) => save(dv, unique.map(element)) });
      continue;
    }

    const appId = app.appmoduleid;
    const before = steps.length;
    const has = new Set(app.components.map((c) => c.objectid));
    if (!app.sitemap) {
      steps.push({ op: '+', label: `${label} : sitemap (${groups.length} groupe(s))`, run: createSitemap });
    } else {
      if (outline(app.sitemap.sitemapxml ?? '<SiteMap/>') !== outline(xml)) {
        steps.push({ op: '~', label: `${label} : sitemap (${groups.length} groupe(s))`, run: (dv) => dv.patch(`sitemaps(${state.sitemapId})`, { sitemapxml: xml }) });
      }
      if (!env.members.has(state.sitemapId)) steps.push(addToSolution(`${label} : sitemap`, state.sitemapId, COMPONENT.sitemap, ctx));
    }

    // Tables, vues et formulaires de l'app absents du YAML ; les autres composants (tableaux de bord…) sont gardés tels quels
    const wantedIds = new Set(unique.map((w) => w.id));
    const extra = app.components.filter((c) => KIND[c.componenttype] && !wantedIds.has(c.objectid));
    const removed = destructive ? extra : [];
    if (extra.length && !destructive) {
      warnings.push(`${where} : ${extra.map((c) => `${KIND[c.componenttype]} ${c.objectid}`).join(', ')} absent(s) du YAML (--destructive les retire de l'app)`);
    }
    const kept = app.components.filter((c) => c.componenttype !== COMPONENT.sitemap && !removed.includes(c));
    const unknown = [...new Set(kept.filter((c) => !ELEMENT[c.componenttype]).map((c) => c.componenttype))];
    if (unknown.length) {
      errors.push(`${where} : composants de type ${unknown.join(', ')} non pris en charge, l'app ne peut pas être enregistrée sans les perdre.`);
      continue;
    }
    const missing = unique.filter((w) => !has.has(w.id));
    const nameChanged = app.name !== fields.name || (app.description ?? null) !== fields.description;
    if (missing.length || removed.length || nameChanged || !has.has(state.sitemapId)) {
      const changes = [
        nameChanged && 'nom, description',
        missing.length && `ajout de ${describe(missing)}`,
        removed.length && `retrait de ${removed.map((c) => `${KIND[c.componenttype]} ${c.objectid}`).join(', ')}`,
        !has.has(state.sitemapId) && 'sitemap rattaché',
      ].filter(Boolean);
      const op = missing.length && !removed.length ? '+' : removed.length && !missing.length ? '-' : '~';
      steps.push({
        op, label: `${label} : ${changes.join(' ; ')}`,
        run: (dv) => save(dv, [...kept.map((c) => ({ ObjectId: c.objectid, AppElementType: ELEMENT[c.componenttype] })), ...missing.map(element)]),
      });
    }

    if (!env.members.has(appId)) steps.push(addToSolution(label, appId, COMPONENT.app, ctx));
    if (steps.length > before) touched.push(appId);
  }
  return { steps, warnings, errors, touched };
}

const addToSolution = (label, id, type, { solution }) => ({
  op: '+', label: `${label} : ajout à la solution`,
  run: (dv) => dv.post('AddSolutionComponent', { ComponentId: id, ComponentType: type, SolutionUniqueName: solution, AddRequiredComponents: false }),
});

// Comme le designer : publie l'app avec son sitemap
export async function publish(dv, apps) {
  for (const id of apps) await dv.post('PublishAppModule', { AppModuleId: id });
}

// Problèmes relevés par l'app designer (Valider) : { ErrorType, Message, DisplayName } (Message souvent null)
export async function validateApps(dv, apps) {
  const issues = [];
  for (const id of apps) {
    const { AppValidationResponse: r } = await dv.get(`ValidateApp(AppModuleId=${id})`);
    issues.push(...r.ValidationIssueList);
  }
  return issues;
}
