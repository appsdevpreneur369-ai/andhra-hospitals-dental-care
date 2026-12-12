// Post-deploy smoke test of a deployed environment (read-only: GET requests only).
// Usage: node scripts/qa/smoke.mjs <base url> [--production]
// Staging must be blocked from search engines; production must be open to them.
import { checker, sitePaths } from './lib.mjs';

const base = (process.argv[2] ?? '').replace(/\/$/, '');
if (!base) throw new Error('Usage: node scripts/qa/smoke.mjs <base url> [--production]');
const production = process.argv.includes('--production');
const t = checker();

const paths = await sitePaths(base);
t.check(`sitemap lists ${paths.length} pages`, paths.length >= 30);
const bad = [];
const slow = [];
for (const p of paths) {
  const t0 = Date.now();
  const r = await fetch(base + p);
  const html = await r.text();
  if (r.status !== 200 || !/<h1[\s>]/.test(html)) bad.push(`${p} ${r.status}`);
  if (!html.includes(`<link rel="canonical" href="${base}${p === '/' ? '' : p}`)) bad.push(`${p} canonical`);
  if (Date.now() - t0 > 4000) slow.push(`${p} ${Date.now() - t0}ms`);
}
t.check('every page returns 200 with an h1 and its own canonical URL', !bad.length, bad.join(' | '));
t.check('no page slower than 4 s', !slow.length, slow.join(' | '));

const home = await fetch(`${base}/`);
const html = await home.text();
const robots = await (await fetch(`${base}/robots.txt`)).text();
const blocked = /noindex/.test(home.headers.get('x-robots-tag') ?? '') && /Disallow: \/\s*$/m.test(robots) && /name="robots" content="noindex/.test(html);
const open = !home.headers.get('x-robots-tag') && /Allow: \//.test(robots) && /name="robots" content="index/.test(html);
t.check(production ? 'production is open to search engines' : 'staging is blocked from search engines (header, robots.txt, meta)', production ? open : blocked, robots);
t.check('no Draft labels', !/>Draft</.test(html));
if (production) t.check('no staging leftovers (OTP hint)', !/123456/.test(html));
const need = ['strict-transport-security', 'x-content-type-options', 'content-security-policy', 'referrer-policy'];
t.check('security headers present', need.every((h) => home.headers.get(h)), need.filter((h) => !home.headers.get(h)).join(', '));
t.check('unknown URL → 404', (await fetch(`${base}/no-such-page`)).status === 404);
const login = await fetch(`${base}/login`, { redirect: 'manual' });
t.check('/login redirects to the patient portal', login.status === 307 && /\/clinic\/andhra-hospitals-dental-care\/login$/.test(login.headers.get('location') ?? ''), login.headers.get('location'));
const assets = ['/images/opt/reception-desk-640.webp', '/images/og.jpg', '/favicon.ico', '/icon.png', '/manifest.webmanifest', '/brand/logo.svg'];
const missing = [];
for (const a of assets) if ((await fetch(base + a)).status !== 200) missing.push(a);
t.check('images, icons and manifest load', !missing.length, missing.join(' '));
const css = html.match(/\/_next\/static\/[^"]+\.css/)?.[0];
t.check('stylesheet loads', css && (await fetch(base + css)).status === 200, css);
const reviews = await fetch(`${base}/api/google-reviews`);
t.check('reviews endpoint answers', reviews.status === 200);
const blockedProxy = await fetch(`${base}/api/clinicflow/users`);
t.check('booking proxy refuses paths outside its allow-list', blockedProxy.status === 404);
t.finish(`smoke test of ${base}`);
