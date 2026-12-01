// Pre-generates responsive WebP variants for every photo, so the site never resizes images at runtime.
// Output: public/images/opt/<name>-<width>.webp for every width in IMAGE_WIDTHS (never upscaled: a narrower
// original is written at its own size under each width name). Runs automatically before `npm run build` and `dev`.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { IMAGE_WIDTHS } from '../src/lib/image-widths.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public/images/photos');
const sources = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const outDir = path.join(root, 'public/images/opt');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
let count = 0;
for (const file of sources) {
  const name = file.replace(/\.[^.]+$/, '');
  await Promise.all(
    IMAGE_WIDTHS.map(async (w) => {
      await sharp(path.join(dir, file)).resize({ width: w, withoutEnlargement: true }).webp({ quality: 64, effort: 6, smartSubsample: true }).toFile(path.join(outDir, `${name}-${w}.webp`));
      count++;
    }),
  );
}
console.log(`image variants: ${count} files for ${sources.length} images`);
