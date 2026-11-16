// Sources de données des canvas apps ↔ specs de tables : chaque table Dataverse personnalisée qu'une app utilise
// (apps/<App>/app.msapr, References/DataSources.json) doit être décrite dans tables/*.yaml. Les tables standard
// (account, task…) ne sont signalées que si elles sont absentes : elles n'ont pas à être décrites.
// Avec apps/<App>/datasources.yaml : chaque table déclarée doit figurer dans le .msapr (sinon `pp apps sync`).
// Les colonnes utilisées dans les formules relèvent du typage Power Fx (voir ROADMAP.md).
import { dirname, join } from 'node:path';
import { declaredTables, DECLARATION } from '../../core/canvas-datasources.mjs';
import { specFiles, readSpecs } from '../../core/tables.mjs';
import { readZipEntry } from '../../core/zip.mjs';
import { stripBom } from '../../core/fs.mjs';
import { tr } from '../../core/i18n.mjs';

// Sources Dataverse d'une app : [{ name, logicalName, custom }]. ObjectTypeCode ≥ 10000 : table personnalisée
export function dataverseSources(file) {
  const entry = readZipEntry(file, 'References/DataSources.json');
  if (!entry) return [];
  const { DataSources = [] } = JSON.parse(stripBom(entry.toString('utf8')));
  return DataSources.filter((s) => s.Type === 'NativeCDSDataSourceInfo').map((s) => {
    let code;
    try {
      code = JSON.parse(JSON.parse(s.TableDefinition).EntityMetadata).ObjectTypeCode;
    } catch {
      // Métadonnées absentes ou illisibles : table considérée comme personnalisée si son nom a un préfixe
    }
    return { name: s.Name, logicalName: s.LogicalName.toLowerCase(), custom: code === undefined ? s.LogicalName.includes('_') : code >= 10000 };
  });
}

// Noms des tables du YAML : LogicalName tel quel, SchemaName sans préfixe (le préfixe du publisher n'est connu qu'en ligne)
function specTables(project) {
  const names = { logical: new Set(), bare: new Set() };
  for (const { data } of readSpecs(specFiles(project))) {
    for (const t of data.Tables ?? []) {
      if (t.LogicalName) names.logical.add(t.LogicalName.toLowerCase());
      if (t.SchemaName) names.bare.add(t.SchemaName.toLowerCase().replace(/^[a-z0-9]+_/, ''));
    }
  }
  return names;
}

const isDeclared = ({ logical, bare }, name) => logical.has(name) || bare.has(name) || bare.has(name.replace(/^[a-z0-9]+_/, ''));

// datasources.yaml ↔ tables du .msapr
function declarationDiagnostics(file) {
  let declared;
  try {
    declared = declaredTables(dirname(file));
  } catch (e) {
    return [{ file: join(dirname(file), DECLARATION), line: 1, severity: 'error', rule: 'declaration', message: e.message }];
  }
  if (!declared) return [];
  const present = dataverseSources(file).map((s) => s.logicalName);
  return [
    ...declared.filter((t) => !present.includes(t)).map((t) => ({
      file: join(dirname(file), DECLARATION), line: 1, severity: 'error', rule: 'sync',
      message: tr`table '${t}' déclarée, absente du .msapr : lance \`pp apps sync\``,
    })),
    ...present.filter((t) => !declared.includes(t)).map((t) => ({
      file: join(dirname(file), DECLARATION), line: 1, severity: 'warning', rule: 'sync',
      message: tr`table '${t}' utilisée par l'app, absente de ${DECLARATION} (\`pp apps sync\` proposera de la retirer)`,
    })),
  ];
}

function specDiagnostics(files, project) {
  // Sans specs de tables, rien à comparer ; specs illisibles : signalées par tables-schema
  if (!specFiles(project).length) return [];
  let declared;
  try {
    declared = specTables(project);
  } catch {
    return [];
  }
  return files.flatMap((file) => dataverseSources(file)
    .filter((s) => s.custom && !isDeclared(declared, s.logicalName))
    .map((s) => ({
      file, line: 1, severity: 'warning', rule: 'table',
      message: tr`table '${s.logicalName}' (source « ${s.name} ») utilisée par l'app, absente de tables/*.yaml (\`pp tables pull ${s.logicalName}\` génère sa spec)`,
    })));
}

export default {
  id: 'pa-datasources',
  description: tr`Tables Dataverse des canvas apps : décrites dans tables/*.yaml, synchronisées avec datasources.yaml`,
  match: (file) => /[\\/]apps[\\/][^\\/]+[\\/][^\\/]+\.msapr$/.test(file),
  run(files, { project }) {
    return [...files.flatMap(declarationDiagnostics), ...specDiagnostics(files, project)];
  },
};
