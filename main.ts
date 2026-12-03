// GLOWHOLLOW hand-in: ship the playable settlement and its real browser captures.
import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
if (destination === resolve(root) || destination === resolve(root, 'game') || destination === resolve(root, 'screenshots')) throw new Error('Output must not overwrite the source repository or its deliverables.');
const images = readdirSync(join(root, 'screenshots')).filter(name => /\.(png|jpg|jpeg)$/i.test(name)).sort();
if (images.length < 3 || images.length > 4) throw new Error('Capture three or four real gameplay images before packaging.');
mkdirSync(destination, { recursive: true });
cpSync(join(root, 'game'), join(destination, 'game'), { recursive: true });
mkdirSync(join(destination, 'screenshots'), { recursive: true });
for (const image of images) cpSync(join(root, 'screenshots', image), join(destination, 'screenshots', image));
const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(destination, 'dossier.json'), dossier);
