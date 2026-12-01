// Technical SEO + structured-data audit of a running, indexable build: every URL in /sitemap.xml.
// Usage: node scripts/qa/seo-audit.mjs http://localhost:3301 [out.json]
// Per page: status, unique title (≤ 60) and description (70–160), one <h1>, no skipped heading levels, self canonical,
// index robots, lang, viewport, Open Graph/Twitter with a working share image, img alt, enough text, and JSON-LD
// validated LOCALLY against the official schema.org vocabulary. Site-wide: every internal link resolves, no orphan
// pages, robots.txt, sitemap images, manifest, icons, 404 status, security headers. No page content leaves this machine.
import fs from 'node:fs';
import path from 'node:path';
import { checker, outDir, root, sitePaths } from './lib.mjs';

const [base = 'http://localhost:3301', outFile] = process.argv.slice(2);
const t = checker();

// The schema.org vocabulary (downloaded once; qa/ is git-ignored).
const vocabFile = path.join(outDir('qa'), 'schemaorg.jsonld');
if (!fs.existsSync(vocabFile)) {
  const r = await fetch('https://schema.org/version/latest/schemaorg-current-https.jsonld');
  if (!r.ok) throw new Error(`Could not download the schema.org vocabulary (HTTP ${r.status})`);
  fs.writeFileSync(vocabFile, await r.text());
}
const vocab = JSON.parse(fs.readFileSync(vocabFile, 'utf8'))['@graph'];
const id = (x) => (typeof x === 'string' ? x : x['@id']).replace(/^schema:/, '');
const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const classes = new Map();
const props = new Map();
for (const n of vocab) {
  const ty = arr(n['@type']);
  if (ty.includes('rdfs:Class')) classes.set(id(n), arr(n['rdfs:subClassOf']).map(id));
  if (ty.includes('rdf:Property')) props.set(id(n), { domains: arr(n['schema:domainIncludes']).map(id) });
}
const ancestors = (c, seen = new Set()) => {
  if (seen.has(c)) return seen;
  seen.add(c);
  for (const p of classes.get(c) ?? []) ancestors(p, seen);
  return seen;
};
function validate(node, at, errors) {
  if (Array.isArray(node)) return node.forEach((n, i) => validate(n, `${at}[${i}]`, errors));
  if (!node || typeof node !== 'object') return;
  const types = arr(node['@type']);
  if (!types.length) {
    if (!node['@id'] && Object.keys(node).some((k) => !k.startsWith('@'))) errors.push(`${at}: object without @type`);
    return;
  }
  const all = new Set();
  for (const ty of types) {
    if (!classes.has(ty)) errors.push(`${at}: unknown type ${ty}`);
    else ancestors(ty).forEach((a) => all.add(a));
  }
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith('@')) continue;
    const p = props.get(k);
    if (!p) {
      errors.push(`${at}.${k}: unknown property`);
      continue;
    }
    if (!p.domains.some((d) => all.has(d))) errors.push(`${at}.${k}: not a property of ${types.join('+')}`);
    for (const item of arr(v)) if (item && typeof item === 'object') validate(item, `${at}.${k}`, errors);
  }
}

const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const first = (html, re) => decode((html.match(re) ?? [])[1] ?? '');
const paths = await sitePaths(base);
const rows = [];
const titles = new Map();
const descs = new Map();
const links = new Map(); // internal path → pages linking to it
const origin = new URL(base).origin;

for (const p of paths) {
  const res = await fetch(base + p);
  const html = await res.text();
  const body = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ');
  const title = first(html, /<title>([^<]*)<\/title>/);
  const desc = first(html, /<meta name="description" content="([^"]*)"/);
  const canonical = first(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = first(html, /<meta name="robots" content="([^"]*)"/);
  const ogImage = first(html, /<meta property="og:image" content="([^"]*)"/);
  const headings = [...body.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const issues = [];
  if (res.status !== 200) issues.push(`HTTP ${res.status}`);
  if (!title || title.length > 60 || title.length < 15) issues.push(`title length ${title.length}: ${title}`);
  if (desc.length < 70 || desc.length > 160) issues.push(`description length ${desc.length}`);
  if (headings.filter((h) => h === 1).length !== 1) issues.push(`${headings.filter((h) => h === 1).length} h1`);
  headings.forEach((h, i) => i && h > headings[i - 1] + 1 && issues.push(`heading jumps h${headings[i - 1]} → h${h}`));
  if (canonical.replace(/\/$/, '') !== (base + p).replace(/\/$/, '')) issues.push(`canonical ${canonical}`);
  if (!robots.includes('index') || robots.includes('noindex')) issues.push(`robots "${robots}"`);
  if (!/<html[^>]*lang="en-IN"/.test(html)) issues.push('html lang missing');
  if (!/<meta name="viewport" content="width=device-width, initial-scale=1"/.test(html)) issues.push('viewport meta');
  for (const k of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'og:site_name']) if (!html.includes(`property="${k}"`)) issues.push(`${k} missing`);
  if (!html.includes('name="twitter:card" content="summary_large_image"')) issues.push('twitter card missing');
  if (ogImage && (await fetch(base + new URL(ogImage).pathname)).status !== 200) issues.push(`share image broken: ${ogImage}`);
  const noAlt = (body.match(/<img(?![^>]*\balt=)[^>]*>/g) ?? []).length;
  if (noAlt) issues.push(`${noAlt} img without alt`);
  if (words < 150) issues.push(`thin page: ${words} words`);
  if (/<a [^>]*href="#"/.test(body)) issues.push('empty "#" link');
  const types = [];
  const errors = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      for (const d of arr(data)) types.push(arr(d['@type']).join('+'));
      validate(data, 'ld', errors);
    } catch (e) {
      errors.push(`invalid JSON: ${e.message}`);
    }
  }
  if (!types.includes('Dentist')) errors.push('Dentist (LocalBusiness) node missing');
  if (p !== '/' && !types.includes('BreadcrumbList')) errors.push('BreadcrumbList missing');
  for (const m of body.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const href = decode(m[1]);
    if (!href.startsWith('/') && !href.startsWith(origin)) continue;
    const target = new URL(href, base).pathname;
    links.set(target, (links.get(target) ?? new Set()).add(p));
  }
  titles.set(title, [...(titles.get(title) ?? []), p]);
  descs.set(desc, [...(descs.get(desc) ?? []), p]);
  rows.push({ path: p, title, titleLength: title.length, descriptionLength: desc.length, words, jsonLdTypes: types, issues: [...issues, ...errors] });
}
for (const [v, ps] of titles) if (ps.length > 1) rows.find((r) => r.path === ps[1]).issues.push(`duplicate title with ${ps[0]}: ${v}`);
for (const [, ps] of descs) if (ps.length > 1) rows.find((r) => r.path === ps[1]).issues.push(`duplicate description with ${ps[0]}`);
for (const r of rows) t.check(`${r.path} (${r.titleLength}/${r.descriptionLength}, ${r.words} words)`, !r.issues.length, r.issues.join(' | '));

const broken = [];
for (const [target, from] of links) {
  const res = await fetch(base + target, { redirect: 'manual' });
  if (res.status >= 400) broken.push(`${target} (${res.status}) linked from ${[...from][0]}`);
}
t.check(`all ${links.size} internal link targets resolve`, !broken.length, broken.join(' | '));
const orphans = paths.filter((p) => p !== '/' && !links.get(p === '/' ? '/' : p));
t.check('no orphan pages (every sitemap page is linked from another page)', !orphans.length, orphans.join(' '));

const robots = await (await fetch(`${base}/robots.txt`)).text();
t.check('robots.txt allows crawling and names the sitemap', /Allow: \//.test(robots) && robots.includes(`Sitemap: ${base}/sitemap.xml`) && !/Disallow: \/\s*$/m.test(robots), robots);
const sitemap = await fetch(`${base}/sitemap.xml`);
const xml = await sitemap.text();
const images = [...xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1]);
let bad = 0;
for (const i of images) if ((await fetch(base + new URL(i).pathname)).status !== 200) bad++;
t.check(`sitemap is XML with ${paths.length} URLs and ${images.length} working images`, sitemap.headers.get('content-type').includes('xml') && !bad, `${bad} broken`);
const manifest = await (await fetch(`${base}/manifest.webmanifest`)).json();
let iconBad = 0;
for (const i of [...manifest.icons.map((x) => x.src), '/favicon.ico', '/icon.png', '/apple-icon.png', '/brand/logo.svg']) if ((await fetch(base + i)).status !== 200) iconBad++;
t.check('manifest, favicon and app icons load', !iconBad, `${iconBad} missing`);
const missing = await fetch(`${base}/no-such-page`);
const missingHtml = await missing.text();
t.check('unknown URL returns a real 404 with noindex', missing.status === 404 && /noindex/.test(missingHtml), missing.status);
const home = await fetch(`${base}/`);
const need = ['strict-transport-security', 'x-content-type-options', 'referrer-policy', 'content-security-policy', 'x-frame-options', 'permissions-policy'];
const lacking = need.filter((h) => !home.headers.get(h));
t.check('security headers present, no X-Powered-By, indexable', !lacking.length && !home.headers.get('x-powered-by') && !home.headers.get('x-robots-tag'), lacking.join(', '));
t.check('text compression on', /gzip|br/.test((await fetch(`${base}/`, { headers: { 'Accept-Encoding': 'gzip, br' } })).headers.get('content-encoding') ?? ''));

if (outFile) {
  fs.mkdirSync(path.dirname(path.resolve(root, outFile)), { recursive: true });
  fs.writeFileSync(path.resolve(root, outFile), JSON.stringify({ base, date: new Date().toISOString(), rows, sitemapImages: images.length }, null, 2));
}
t.finish('SEO audit');
