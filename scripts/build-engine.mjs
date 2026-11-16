// Compile le moteur Power Fx dans engine/fx/dist/, livré dans le paquet (lancé par npm avant chaque pack).
// node scripts/build-engine.mjs
import { compile } from '../engine/fx/index.mjs';

compile({ quiet: true });
console.log('Moteur Power Fx à jour dans engine/fx/dist/.');
