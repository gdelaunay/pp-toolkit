// Types de composants Power Platform gérés. Chaque composant peut fournir :
//   sourceOf(project, file)        dossier source qui contient ce fichier, ou null
//   afterPull(project)             après le sync de la solution (ex. décompresser)
//   beforePack(project, only?)     avant le pack de la solution (ex. recompresser)
// Les composants sans transformation ni --file (tables…) n'ont rien à déclarer ici : leurs validateurs suffisent.
import canvasApp from './canvas-app.mjs';
import flow from './flow.mjs';

export const components = [canvasApp, flow];
