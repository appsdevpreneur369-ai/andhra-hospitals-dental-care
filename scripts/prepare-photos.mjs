// Builds the website's clinic photos from the originals in images/ (git-ignored: this repository is public).
// Run: npm run photos   → writes public/images/photos/<id>.jpg (committed).
// Every original is cropped for the web and, where needed, has personal details blurred: certificate numbers and
// portraits, vehicle number plates, the payment QR code and a political sticker on the pillar by the door.
// Coordinates are pixels in the ORIGINAL photo. After changing them, open the output and check every blurred area.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'images');
const outDir = path.join(root, 'public/images/photos');

const wa = (t) => `WhatsApp Image 2026-12-01 at ${t}.jpeg`;
const box = (left, top, width, height) => ({ left, top, width, height });

/** id → source file, crop (optional), blur regions (optional). */
export const PHOTOS = [
  { id: 'clinic-front', file: 'exterior-1.jpeg', crop: box(0, 0, 1600, 1000), blur: [box(766, 662, 70, 50)] },
  { id: 'clinic-front-tall', file: 'exterior-2.jpeg', crop: box(0, 0, 1200, 1500), blur: [box(562, 832, 50, 42), box(0, 1245, 40, 55), box(244, 1245, 76, 55)] },
  { id: 'clinic-entrance', file: 'exterior-entrance.jpeg', crop: box(345, 0, 1255, 1100) },
  { id: 'reception-desk', file: 'reception-3.jpeg', crop: box(0, 90, 1200, 1480), blur: [box(176, 878, 76, 82)] },
  { id: 'waiting-lounge', file: 'waiting-room-4.jpeg' },
  // Cropped on the right so the wall board listing individual doctors is out of frame.
  { id: 'waiting-tooth-chart', file: 'waiting-room-1.jpeg', crop: box(0, 0, 990, 1600) },
  { id: 'tooth-chart-wall', file: 'waiting-room-left-2.jpeg' },
  { id: 'waiting-library', file: 'waiting-room-3.jpeg' },
  { id: 'waiting-coffee-table', file: 'waiting-room-2.jpeg' },
  { id: 'treatment-chair', file: 'treatment-room-3.jpeg', crop: box(0, 140, 1200, 1460) },
  { id: 'treatment-room-wide', file: 'treatment-room-2.jpeg' },
  { id: 'treatment-room-side', file: 'treatment-room-4.jpeg' },
  { id: 'consultation-desk', file: 'consultation-room-2.jpeg', blur: [box(14, 66, 126, 164), box(238, 62, 118, 164)] },
  { id: 'consultation-nameplate', file: 'consultation-room-3.jpeg', blur: [box(0, 150, 52, 215)] },
  { id: 'xray-station', file: 'analysis-room-2.jpeg', crop: box(0, 150, 1200, 1300) },
  // The doctor's portrait (framed certificates softened until unreadable) and a head-and-shoulders crop for small round avatars.
  { id: 'dr-mounika', file: 'dr-mounika.png', blur: [{ ...box(0, 0, 42, 94), sigma: 3 }, { ...box(679, 112, 40, 108), sigma: 2 }] },
  { id: 'dr-mounika-avatar', file: 'dr-mounika.png', crop: box(262, 212, 290, 290) },
  { id: 'tooth-art', file: wa('9.25.29 PM'), crop: box(346, 24, 1096, 1096) },
  { id: 'services-banner', file: wa('9.25.28 PM'), crop: box(170, 105, 1380, 575) },
];

async function build({ id, file, crop, blur = [] }) {
  const src = path.join(srcDir, file);
  let base = await sharp(src).rotate().toBuffer();
  if (blur.length) {
    const layers = await Promise.all(
      blur.map(async (b) => ({ input: await sharp(base).extract(b).blur(b.sigma ?? 16).toBuffer(), left: b.left, top: b.top })),
    );
    base = await sharp(base).composite(layers).toBuffer();
  }
  let img = sharp(base);
  if (crop) img = img.extract(crop);
  const info = await img
    // Gentle lift for phone photos taken indoors: a little brighter, richer and crisper.
    .modulate({ brightness: 1.08, saturation: 1.1 })
    .linear(1.05, -6)
    .sharpen({ sigma: 0.6 })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(path.join(outDir, `${id}.jpg`));
  return `${id.padEnd(24)} ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`;
}

if (!fs.existsSync(srcDir)) {
  console.error('images/ (the original photos) is not on this machine. The prepared photos in public/images/photos are already committed.');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
for (const p of PHOTOS.filter((x) => !only.length || only.includes(x.id))) console.log(await build(p));
