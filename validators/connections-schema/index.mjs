// Références de connexion (connections.yaml) : syntaxe YAML, schéma connections.schema.yaml, noms en double
import { duplicatesValidator } from '../duplicates.mjs';

export default duplicatesValidator({
  id: 'connections-schema',
  description: 'Références de connexion : syntaxe, schéma connections.schema.yaml, noms en double',
  schema: 'connections',
  file: 'connections',
  path: 'connections',
  section: 'ConnectionReferences',
  label: 'référence',
});
