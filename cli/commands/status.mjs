import { azAccount } from '../../core/auth.mjs';
import { pac } from '../../core/pac.mjs';

export default async function status(project) {
  await pac('auth', 'who');
  const az = await azAccount();
  console.log(`az : ${az ?? 'non connecté (az login --allow-no-subscriptions), requis pour pp tables'}`);
  console.log(`\nProjet : ${project.root}\nSolution : ${project.solution}  |  Env '${project.env}' : ${project.envUrl}`);
}
