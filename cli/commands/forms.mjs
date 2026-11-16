// pp forms [plan|push|pull] : formulaires décrits dans forms/*.yaml ↔ environnement, dans la solution
import { run } from './views.mjs';

export const online = true;

export default (project, options) => run('forms', project, options);
