// Fabrique des validateurs « syntaxe + schéma + noms en double » : un fichier YAML du projet contenant une
// seule liste d'éléments nommés (connections.yaml, variables.yaml). Partagée pour ne pas dupliquer le run.
import { checkYaml, lineOf, schemaOf } from '../core/yaml-schema.mjs';
import { tr } from '../core/i18n.mjs';

// schema : nom du schéma du référentiel ; file : nom du fichier (sans extension) ; path : clé de project.paths ;
// section : clé de la liste dans le YAML ; label : mot du message (« référence », « variable »…).
export function duplicatesValidator({ id, description, schema, file, path, section, label }) {
  return {
    id,
    description,
    match: (f) => new RegExp(`[\\\\/]${file}\\.ya?ml$`, 'i').test(f),
    run(files, { project }) {
      return files.filter((f) => f === project.paths[path]).flatMap((f) => {
        const { diagnostics, doc, lineCounter, data } = checkYaml(f, schemaOf(schema));
        if (!data) return diagnostics;
        const seen = new Map();
        data[section].forEach((item, i) => {
          const name = item.Name.toLowerCase();
          if (seen.has(name)) {
            diagnostics.push({ file: f, line: lineOf(doc, lineCounter, `/${section}/${i}/Name`), severity: 'error', rule: 'model', message: tr`${label} '${item.Name}' en double (voir la n° ${seen.get(name) + 1})` });
          } else seen.set(name, i);
        });
        return diagnostics;
      });
    },
  };
}
