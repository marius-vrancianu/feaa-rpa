// GitHub Pages serves 404.html for unknown paths. Copying the SPA shell there
// lets deep links like /feaa-rpa/feasibility survive a hard refresh.
import { copyFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
console.log('copied dist/index.html → dist/404.html');
