import { components } from '../../components/index.mjs';
import { pullSolution } from '../../core/solution.mjs';

export default async function pull(project) {
  await pullSolution(project);
  for (const component of components) await component.afterPull?.(project);
}
