// Builds web assets from public/brand/logo.svg in brand.json colours.
// Run: npm run brand   (re-run after replacing the logo, changing colours, titles or the address)
// Outputs: public/brand/logo-mark.png, src/app/{icon.png,apple-icon.png,favicon.ico},
//          public/icons/icon-{192,512,maskable-512}.png, public/images/og.jpg and public/images/og/<page>.jpg
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import matter from 'gray-matter';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const { colors: c } = read('content/brand.json');
const images = read('content/images.json');
const clinic = read('content/clinic.json');
const pages = read('content/pages.json');
const services = read('content/services.json').categories;
const doctors = read('content/doctors.json').doctors;
const out = (p) => {
  const full = path.join(root, p);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  return full;
};
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);

// ---------- Logo ----------
const logoSvg = fs.readFileSync(path.join(root, images.logo.source.src));
/** The logo without the hands (sunburst + tooth): readable at favicon sizes. */
const badgeSvg = Buffer.from(logoSvg.toString().replace(/viewBox="[^"]+" width="\d+" height="\d+"/, 'viewBox="44 33 522 536" width="522" height="536"').replace(/<path id="hand"[\s\S]*?<\/svg>/, '</svg>'));
const render = (src, w, h) => sharp(src, { density: 300 }).resize({ width: w, height: h, fit: 'contain', background: clear }).png().toBuffer();

fs.writeFileSync(out('public/brand/logo-mark.png'), await render(logoSvg, images.logo.mark.width, images.logo.mark.height));

// ---------- App icons: the logo on a white tile ----------
async function appIcon(size, { rounded = true, frac = 0.86, badge = false } = {}) {
  const art = await render(badge ? badgeSvg : logoSvg, Math.round(size * frac), Math.round(size * frac));
  const r = rounded ? Math.round(size * 0.22) : 0;
  const tile = svg(size, size, `<rect width="${size}" height="${size}" rx="${r}" fill="#FFFFFF"/>`);
  return sharp(tile).composite([{ input: art, gravity: 'center' }]).png({ compressionLevel: 9 }).toBuffer();
}
fs.writeFileSync(out('src/app/icon.png'), await appIcon(512));
fs.writeFileSync(out('src/app/apple-icon.png'), await appIcon(180, { rounded: false }));
fs.writeFileSync(out('public/icons/icon-192.png'), await appIcon(192));
fs.writeFileSync(out('public/icons/icon-512.png'), await appIcon(512));
// Maskable: full-bleed square (the launcher applies its own mask), logo inside the safe zone.
fs.writeFileSync(out('public/icons/icon-maskable-512.png'), await appIcon(512, { rounded: false, frac: 0.64 }));

const icoSizes = [16, 32, 48];
const pngs = await Promise.all(icoSizes.map((s) => appIcon(s, { badge: true, frac: 0.98 })));
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);
let offset = header.length;
pngs.forEach((p, i) => {
  const o = 6 + i * 16;
  header.writeUInt8(icoSizes[i], o);
  header.writeUInt8(icoSizes[i], o + 1);
  header.writeUInt16LE(1, o + 4);
  header.writeUInt16LE(32, o + 6);
  header.writeUInt32LE(p.length, o + 8);
  header.writeUInt32LE(offset, o + 12);
  offset += p.length;
});
fs.writeFileSync(out('src/app/favicon.ico'), Buffer.concat([header, ...pngs]));

// ---------- Share images (1200x630), one per important page ----------
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const city = clinic.address.status === 'approved' ? clinic.address.city : '';
const fill = (t) => t.replaceAll('{{inCity}}', city ? ` in ${city}` : '');
const phone = clinic.phone.status === 'approved' ? clinic.phone.display : '';

/** Greedy word wrap for SVG text (no auto-wrapping there). */
function wrap(text, max) {
  const lines = [''];
  for (const w of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (!last) lines[lines.length - 1] = w;
    else if (`${last} ${w}`.length <= max) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  return lines;
}

const mark = await render(logoSvg, 96, 128);
async function ogImage(file, imageId, title, kicker) {
  const img = images.images[imageId];
  const photo = await sharp(path.join(root, 'public', img.src)).resize({ width: 500, height: 630, fit: 'cover', position: 'attention' }).toBuffer();
  let size = 66;
  let lines = wrap(title, 19);
  if (lines.length > 3) {
    size = 52;
    lines = wrap(title, 24);
  }
  const top = 300 - ((lines.length - 1) * size * 1.1) / 2;
  const body =
    `<rect width="1200" height="630" fill="${c.primaryDeep}"/>` +
    `<circle cx="20" cy="640" r="230" fill="${c.primary}" opacity=".55"/>` +
    `<rect x="56" y="40" width="122" height="152" rx="26" fill="#fff"/>` +
    `<text x="204" y="104" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#fff">Andhra Hospitals</text>` +
    `<text x="206" y="142" font-family="Arial, sans-serif" font-size="19" font-weight="700" letter-spacing="6" fill="${c.gold}">DENTAL CARE</text>` +
    lines.map((l, i) => `<text x="56" y="${top + i * size * 1.1}" font-family="Georgia, serif" font-size="${size}" font-weight="700" fill="#fff">${esc(l)}</text>`).join('') +
    `<rect x="58" y="490" width="120" height="7" rx="3.5" fill="${c.gold}"/>` +
    `<text x="56" y="540" font-family="Arial, sans-serif" font-size="27" fill="${c.onDarkMuted}">${esc(kicker)}</text>` +
    `<text x="56" y="586" font-family="Arial, sans-serif" font-size="27" font-weight="700" fill="#fff">${esc([phone, city].filter(Boolean).join('  ·  '))}</text>`;
  await sharp(svg(1200, 630, body))
    .composite([{ input: photo, left: 700, top: 0 }, { input: mark, left: 69, top: 52 }, { input: svg(10, 630, `<rect width="10" height="630" fill="${c.gold}"/>`), left: 692, top: 0 }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(out(file));
}

fs.rmSync(path.join(root, 'public/images/og'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'public/images/og.png'), { force: true });
await ogImage('public/images/og.jpg', 'reception-desk', 'Your smile, our priority', '4 MDS specialists under one roof');
const plain = [
  ['about', 'waiting-tooth-chart', pages.about.h1],
  ['doctors', 'team-board', pages.doctors.h1],
  ['treatments', 'treatment-chair', pages.treatments.h1],
  ['tooth-chart', 'tooth-chart-wall', pages.toothChart.h1],
  ['gallery', 'waiting-lounge', pages.gallery.h1],
  ['education', 'waiting-library', pages.education.h1],
  ['faqs', 'waiting-coffee-table', pages.faqs.h1],
  ['book', 'consultation-desk', pages.book.h1],
  ['contact', 'clinic-front-tall', 'Visit or call us'],
  ['emergency', 'treatment-room-wide', 'Dental emergency help'],
];
for (const [key, image, title] of plain) await ogImage(`public/images/og/${key}.jpg`, image, fill(title), 'Complete dental care under one roof');
for (const s of services) await ogImage(`public/images/og/treatment-${s.slug}.jpg`, s.image, s.title, s.tagline);
for (const d of doctors) await ogImage(`public/images/og/doctor-${d.slug}.jpg`, 'consultation-desk', d.displayName, `${d.specialty}, ${d.qualification}`);
for (const f of fs.readdirSync(path.join(root, 'content/education'))) {
  const { data } = matter(fs.readFileSync(path.join(root, 'content/education', f), 'utf8'));
  await ogImage(`public/images/og/guide-${data.slug}.jpg`, data.image, data.title, 'Dental health guide');
}
console.log('brand assets written');
