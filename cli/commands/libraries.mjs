// pp libraries new <Nom> : bibliothèque de composants vide dans la solution (sources dans libraries/<nom>/)
import { create } from './apps.mjs';
import { tr } from '../../core/i18n.mjs';

export default async function libraries(project, { args }) {
  const [action, ...rest] = args;
  if (action === 'new') return create(project, rest, { library: true });
  throw new Error(tr`Action inconnue : pp libraries ${action ?? ''} (new)`);
}
