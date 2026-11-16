// Apps model-driven (mda/*.yaml) : syntaxe YAML, schéma mda.schema.yaml, noms uniques en double
import { checkYaml, lineOf, schemaOf } from '../../core/yaml-schema.mjs';
import { tr } from '../../core/i18n.mjs';

export default {
  id: 'mda-schema',
  description: tr`Apps model-driven : syntaxe, schéma mda.schema.yaml, noms uniques en double`,
  match: (file) => /[\\/]mda[\\/][^\\/]+\.ya?ml$/.test(file),
  run(files) {
    const diagnostics = [];
    const names = new Map();
    for (const file of files) {
      const result = checkYaml(file, schemaOf('mda'));
      diagnostics.push(...result.diagnostics);
      const { doc, lineCounter, data } = result;
      if (!data) continue;
      const name = data.UniqueName.toLowerCase();
      if (names.has(name)) diagnostics.push({ file, line: lineOf(doc, lineCounter, '/UniqueName'), severity: 'error', rule: 'model', message: tr`App '${data.UniqueName}' déjà décrite dans ${names.get(name)}` });
      names.set(name, file);
    }
    return diagnostics;
  },
};
