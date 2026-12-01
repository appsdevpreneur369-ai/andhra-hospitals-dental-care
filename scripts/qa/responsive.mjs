// Responsive audit of every sitemap page at 9 widths, from a 320 px phone to a 1920 px monitor.
// Usage: node scripts/qa/responsive.mjs http://localhost:3301 [qa/screens] [paths...]
// FAILS on: horizontal page scroll, text/controls/images poking outside the screen, tap targets under 24×24 px
// (WCAG 2.2 AA), broken images, a missing or duplicated h1, console errors. Saves full-page screenshots at 360/768/1280.
import fs from 'node:fs';
import { checker, launch, outDir, quietPopup, settle, sitePaths, wait } from './lib.mjs';

const [base = 'http://localhost:3301', out = 'qa/screens', ...only] = process.argv.slice(2);
const dir = outDir(out);
const WIDTHS = [320, 360, 390, 412, 768, 1024, 1280, 1440, 1920];
const SHOTS = new Set([360, 768, 1280]);
const t = checker();
const browser = await launch();
const page = await browser.newPage();
await quietPopup(page);
let consoleErrors = [];
page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
page.on('pageerror', (e) => consoleErrors.push(e.message));

const paths = only.length ? only : [...(await sitePaths(base)), '/this-page-does-not-exist'];
const report = [];
for (const p of paths) {
  for (const w of WIDTHS) {
    consoleErrors = [];
    await page.setViewport({ width: w, height: w < 768 ? 760 : 900, isMobile: w < 768, hasTouch: w < 1024 });
    await page.goto(base + p, { waitUntil: 'load', timeout: 60000 });
    await settle(page);
    const r = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const scrollsSideways = (el) => {
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
          if (/(auto|scroll)/.test(getComputedStyle(a).overflowX)) return true;
        }
        return false;
      };
      const label = (el) => `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || el.getAttribute('alt') || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
      const visible = (el) => {
        const s = getComputedStyle(el);
        const b = el.getBoundingClientRect();
        return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 1 && b.height > 1 && !el.closest('[hidden],dialog:not([open]),.sr-only');
      };
      const outside = [...document.querySelectorAll('h1,h2,h3,p,li,a,button,input,select,textarea,summary,img,table,dd,dt')]
        .filter((el) => visible(el) && !scrollsSideways(el))
        .filter((el) => { const b = el.getBoundingClientRect(); return b.right > vw + 1 || b.left < -1; })
        .map((el) => `${label(el)} [${Math.round(el.getBoundingClientRect().left)}…${Math.round(el.getBoundingClientRect().right)}]`);
      const tiny = [...document.querySelectorAll('a[href],button,input,select,summary')]
        .filter((el) => visible(el) && el.type !== 'checkbox' && !el.matches('a[href="#main"]'))
        // Links inside running text are exempt in WCAG 2.2.
        .filter((el) => !(el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p,li,.prose-site')))
        .filter((el) => { const b = el.getBoundingClientRect(); return b.width < 24 || b.height < 24; })
        .map((el) => `${label(el)} ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`);
      // Text clipped by its own box (a control too small for its label).
      const clipped = [...document.querySelectorAll('.btn-cta,.btn-primary,.btn-ghost,.chip,.nav-link,h1,h2,h3')]
        .filter((el) => visible(el) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible')
        .map(label);
      return {
        scroll: document.documentElement.scrollWidth - vw,
        outside: outside.slice(0, 8),
        tiny: tiny.slice(0, 8),
        clipped: clipped.slice(0, 5),
        brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
        h1: document.querySelectorAll('h1').length,
      };
    });
    // The 404 page logs its own status as a console error: expected.
    const errors = consoleErrors.filter((e) => !(p === '/this-page-does-not-exist' && /404/.test(e)));
    const problems = [
      r.scroll > 0 && `page scrolls sideways by ${r.scroll}px`,
      r.outside.length && `outside the screen: ${r.outside.join(' | ')}`,
      r.tiny.length && `tap targets < 24px: ${r.tiny.join(' | ')}`,
      r.clipped.length && `clipped text: ${r.clipped.join(' | ')}`,
      r.brokenImages.length && `broken images: ${r.brokenImages.join(' ')}`,
      r.h1 !== 1 && `${r.h1} h1 elements`,
      errors.length && `console: ${errors.slice(0, 3).join(' | ')}`,
    ].filter(Boolean);
    report.push({ page: p, width: w, problems });
    if (problems.length) t.check(`${p} @${w}`, false, problems.join(' ;; '));
    if (SHOTS.has(w)) {
      await wait(200);
      const name = `${p === '/' ? 'home' : p.slice(1).replace(/\//g, '_')}-${w}.png`;
      await page.screenshot({ path: `${dir}/${name}`, fullPage: true });
    }
  }
  if (!report.some((x) => x.page === p && x.problems.length)) t.check(`${p} at ${WIDTHS.length} widths`, true);
}
await browser.close();
fs.writeFileSync(`${dir}/report.json`, JSON.stringify({ date: new Date().toISOString(), widths: WIDTHS, report }, null, 2));
t.finish(`responsive (${paths.length} pages × ${WIDTHS.length} widths)`);
