// Runs the production build exactly as the container does (Next standalone server): `npm start` or `PORT=3300 npm start`.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = process.env.NEXT_DIST_DIR || '.next';
const standalone = path.join(root, dist, 'standalone');
const server = path.join(standalone, 'server.js');
if (!fs.existsSync(server)) {
  console.error(`No build found at ${server}. Run: npm run build`);
  process.exit(1);
}
// The standalone folder has the server only; static assets, public files and Markdown content sit beside it.
for (const [from, to] of [[path.join(root, dist, 'static'), path.join(standalone, dist, 'static')], [path.join(root, 'public'), path.join(standalone, 'public')], [path.join(root, 'content'), path.join(standalone, 'content')]]) {
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true });
}
process.env.PORT ||= '3000';
process.env.HOSTNAME ||= '0.0.0.0';
await import(pathToFileURL(server).href);
