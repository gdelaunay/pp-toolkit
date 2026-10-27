// Sources de données des canvas apps ↔ specs de tables : chaque table Dataverse personnalisée qu'une app utilise
// (apps/<App>/app.msapr, References/DataSources.json) doit être décrite dans tables/*.yaml. Les tables standard
// (account, task…) ne sont signalées que si elles sont absentes : elles n'ont pas à être décrites.
// Les colonnes utilisées dans les formules relèvent du typage Power Fx (voir ROADMAP.md).
import { specFiles, readSpecs } from '../../core/tables.mjs';
import { readZipEntry } from '../../core/zip.mjs';

// Sources Dataverse d'une app : [{ name, logicalName, custom }]. ObjectTypeCode ≥ 10000 : table personnalisée
export function dataverseSources(file) {
  const entry = readZipEntry(file, 'References/DataSources.json');
  if (!entry) return [];
  const { DataSources = [] } = JSON.parse(entry.toString('utf8').replace(/^﻿/, ''));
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
function declaredTables(project) {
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

export default {
  id: 'pa-datasources',
  description: 'Tables Dataverse personnalisées des canvas apps décrites dans tables/*.yaml',
  match: (file) => /[\\/]apps[\\/][^\\/]+[\\/][^\\/]+\.msapr$/.test(file),
  run(files, { project }) {
    // Sans specs de tables, rien à comparer ; specs illisibles : signalées par tables-schema
    if (!specFiles(project).length) return [];
    let declared;
    try {
      declared = declaredTables(project);
    } catch {
      return [];
    }
    return files.flatMap((file) => dataverseSources(file)
      .filter((s) => s.custom && !isDeclared(declared, s.logicalName))
      .map((s) => ({
        file, line: 1, severity: 'warning', rule: 'table',
        message: `table '${s.logicalName}' (source « ${s.name} ») utilisée par l'app, absente de tables/*.yaml (\`pp tables pull ${s.logicalName}\` génère sa spec)`,
      })));
  },
};
