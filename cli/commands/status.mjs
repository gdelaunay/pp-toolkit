import { pac } from '../../core/pac.mjs';

export default async function status(project) {
  await pac('auth', 'who');
  console.log(`\nProjet : ${project.root}\nSolution : ${project.solution}  |  Env '${project.env}' : ${project.envUrl}`);
}
