// Variables d'environnement (variables.yaml) : syntaxe YAML, schéma variables.schema.yaml, noms en double
import { duplicatesValidator } from '../duplicates.mjs';
import { tr } from '../../core/i18n.mjs';

export default duplicatesValidator({
  id: 'variables-schema',
  description: tr`Variables d'environnement : syntaxe, schéma variables.schema.yaml, noms en double`,
  schema: 'variables',
  file: 'variables',
  path: 'variables',
  section: 'EnvironmentVariables',
  label: 'variable',
});
