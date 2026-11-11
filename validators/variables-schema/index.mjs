// Variables d'environnement (variables.yaml) : syntaxe YAML, schéma variables.schema.yaml, noms en double
import { duplicatesValidator } from '../duplicates.mjs';

export default duplicatesValidator({
  id: 'variables-schema',
  description: 'Variables d\'environnement : syntaxe, schéma variables.schema.yaml, noms en double',
  schema: 'variables',
  file: 'variables',
  path: 'variables',
  section: 'EnvironmentVariables',
  label: 'variable',
});
