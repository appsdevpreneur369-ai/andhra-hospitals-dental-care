// Accessibility: axe-core on every sitemap page (phone + desktop), the open booking dialog and mobile menu, then
// keyboard and reduced-motion behaviour. Usage: node scripts/qa/a11y.mjs http://localhost:3301
import fs from 'node:fs';
import path from 'node:path';
import { checker, launch, outDir, quietPopup, root, settle, sitePaths, wait } from './lib.mjs';

const base = process.argv[2] ?? 'http://localhost:3301';
const axeSource = fs.readFileSync(path.join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');
const t = checker();
const browser = await launch();

/** `scope`: audit only this element (a modal covers the page behind it, which is audited on its own). */
async function axe(page, label, scope) {
  // Evaluated over the DevTools protocol, so the site's Content-Security-Policy does not block it.
  await page.evaluate(axeSource);
  const violations = await page.evaluate(async (sel) => {
    const r = await window.axe.run(sel ? document.querySelector(sel) : document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] });
    return r.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);
  }, scope);
  t.check(`axe ${label}`, !violations.length, violations.join(' | '));
}

const paths = await sitePaths(base);
for (const [w, h] of [[390, 800], [1280, 900]]) {
  const page = await browser.newPage();
  await quietPopup(page);
  // Reduced motion: audit the final state, not half-faded reveal animations.
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setViewport({ width: w, height: h });
  for (const p of paths) {
    await page.goto(base + p, { waitUntil: 'load' });
    await settle(page);
    await axe(page, `${p} @${w}`);
  }
  await page.goto(`${base}/`, { waitUntil: 'load' });
  // Phones open booking from the bottom dock, wider screens from the header.
  await page.click(w < 768 ? 'nav[aria-label="Quick actions"] button[aria-haspopup=dialog]' : 'header button[aria-haspopup=dialog]');
  await page.waitForSelector('[role=dialog]');
  await wait(2500);
  await axe(page, `booking dialog @${w}`, '[role=dialog]');
  await page.keyboard.press('Escape');
  if (w < 1280) {
    await page.click('button[aria-controls=mobile-menu]');
    await wait(300);
    await axe(page, `mobile menu @${w}`);
  }
  await page.close();
}

const active = (page) => page.evaluate(() => {
  const a = document.activeElement;
  const s = getComputedStyle(a);
  return { tag: a.tagName, text: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 50), outline: s.outlineStyle !== 'none' && s.outlineWidth !== '0px', inDialog: !!a.closest('[role=dialog]') };
});
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await quietPopup(page);
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.keyboard.press('Tab');
  let a = await active(page);
  t.check('keyboard: first Tab is "Skip to content", visibly focused', a.text === 'Skip to content' && a.outline, a);
  await page.keyboard.press('Enter');
  a = await active(page);
  t.check('keyboard: skip link moves focus to <main>', a.tag === 'MAIN', a);
  await page.goto(`${base}/`, { waitUntil: 'load' });
  let found = false;
  for (let i = 0; i < 30 && !found; i++) {
    await page.keyboard.press('Tab');
    a = await active(page);
    if (/^book appointment$/i.test(a.text)) found = true;
  }
  t.check('keyboard: header "Book appointment" reachable with visible focus', found && a.outline, a);
  await page.keyboard.press('Enter');
  await page.waitForSelector('[role=dialog]');
  await wait(2500);
  t.check('keyboard: dialog opens with focus inside', (await active(page)).inDialog);
  let escaped = false;
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    if (!(await active(page)).inDialog) escaped = true;
  }
  t.check('keyboard: focus stays inside the dialog', !escaped);
  await page.keyboard.press('Escape');
  await wait(400);
  a = await active(page);
  t.check('keyboard: Esc closes the dialog and focus returns', !(await page.$('[role=dialog]')) && /book appointment/i.test(a.text), a);

  await page.focus('button[data-tooth="3"]');
  await page.keyboard.press('ArrowRight');
  a = await active(page);
  t.check('tooth chart: arrow key moves to the next tooth', /^Tooth 4:/.test(a.text), a);
  await page.keyboard.press('Enter');
  const panel = await page.$eval('[data-testid=tooth-panel]', (e) => e.textContent);
  t.check('tooth chart: Enter selects and the panel names the tooth', /Upper right second premolar/.test(panel) && /FDI 15/.test(panel), panel.slice(0, 120));

  await page.focus('[role=tab][aria-selected=true]');
  await page.keyboard.press('ArrowRight');
  const tabs = await page.$$eval('[role=tab]', (els) => els.map((e) => e.getAttribute('aria-selected')));
  t.check('treatment tabs: arrow key selects the next tab', tabs[1] === 'true' && tabs[0] === 'false', tabs);

  await page.goto(`${base}/faqs`, { waitUntil: 'load' });
  await page.focus('summary');
  await page.keyboard.press('Enter');
  t.check('FAQ accordion opens with Enter', await page.$eval('details', (d) => d.open));

  await page.goto(`${base}/gallery`, { waitUntil: 'load' });
  await page.focus('button[aria-label^="Enlarge photo"]');
  await page.keyboard.press('Enter');
  const opened = await page.$eval('dialog', (d) => d.open);
  await page.keyboard.press('Escape');
  await wait(200);
  t.check('gallery lightbox opens by keyboard and closes with Esc', opened && !(await page.$eval('dialog', (d) => d.open)));

  await page.setViewport({ width: 390, height: 844 });
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.focus('button[aria-controls=mobile-menu]');
  await page.keyboard.press('Enter');
  const expanded = await page.$eval('button[aria-controls=mobile-menu]', (b) => b.getAttribute('aria-expanded'));
  await page.keyboard.press('Escape');
  await wait(200);
  const collapsed = await page.$eval('button[aria-controls=mobile-menu]', (b) => b.getAttribute('aria-expanded'));
  t.check('mobile menu opens by keyboard and Esc closes it', expanded === 'true' && collapsed === 'false', `${expanded}/${collapsed}`);
  await page.click('button[aria-controls=mobile-menu]');
  await page.click('#mobile-menu a[href="/gallery"]');
  await page.waitForFunction(() => location.pathname === '/gallery');
  await wait(500);
  t.check('mobile menu closes after choosing a page', (await page.$eval('button[aria-controls=mobile-menu]', (b) => b.getAttribute('aria-expanded'))) === 'false');
  await page.close();
}
{
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setViewport({ width: 1280, height: 900 });
  await quietPopup(page);
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await wait(800);
  const r = await page.evaluate(() => ({
    jsReveal: document.documentElement.classList.contains('js-reveal'),
    hidden: [...document.querySelectorAll('.reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length,
    moving: [...document.querySelectorAll('.animate-float,.animate-spin-slow')].filter((e) => parseFloat(getComputedStyle(e).animationDuration) > 0.001).length,
  }));
  t.check('reduced motion: all content visible and nothing keeps moving', !r.jsReveal && !r.hidden && !r.moving, r);
  await page.close();
}
await browser.close();
t.finish('accessibility', path.join(outDir('qa'), 'a11y.json'));
