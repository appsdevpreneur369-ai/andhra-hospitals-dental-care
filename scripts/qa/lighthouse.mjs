// Lighthouse (mobile + desktop) on every sitemap page of a LOCAL production-like build.
// Usage: node scripts/qa/lighthouse.mjs http://localhost:3301 docs/seo-reports/<date> [path ...]
// The build must use NEXT_PUBLIC_SITE_ENV=production, otherwise noindex costs SEO points by design.
// Targets: SEO 100, Accessibility ≥ 95, Best practices ≥ 95, Performance ≥ 90. Performance varies between runs, so a
// page below target is measured three times and the median run counts (Lighthouse's own advice).
// LH_FORMS=mobile limits the run to one form factor.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { CHROME, outDir, root, sitePaths } from './lib.mjs';

const [base = 'http://localhost:3301', out = 'docs/seo-reports/latest', ...only] = process.argv.slice(2);
const dir = outDir(out);
const routes = only.length ? only : await sitePaths(base);
const cli = path.join(root, 'node_modules/lighthouse/cli/index.js');
const rows = [];

/** One usable report, or null. Chrome sometimes records an unusable trace (NO_NAVSTART): such a run is repeated. */
function measure(url, file, form) {
  const args = [cli, url, '--quiet', '--output=json', `--output-path=${file}`, '--only-categories=performance,accessibility,best-practices,seo',
    '--chrome-flags=--headless=new --no-sandbox', ...(form === 'desktop' ? ['--preset=desktop'] : [])];
  let stderr = '';
  for (let attempt = 1; attempt <= 4; attempt++) {
    fs.rmSync(file, { force: true });
    // On Windows Lighthouse can fail while deleting its temp profile AFTER writing the report, so judge by the file.
    const run = spawnSync(process.execPath, args, { env: { ...process.env, CHROME_PATH: CHROME }, timeout: 240000, encoding: 'utf8' });
    stderr = run.stderr ?? '';
    if (!fs.existsSync(file)) continue;
    const report = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!report.runtimeError && report.categories.performance?.score != null) return report;
  }
  console.log(`${url}: Lighthouse could not measure this page\n${stderr.slice(-600)}`);
  return null;
}

for (const form of (process.env.LH_FORMS ?? 'mobile,desktop').split(',')) {
  for (const r of routes) {
    const name = `${form}-${r === '/' ? 'home' : r.slice(1).replace(/\//g, '_')}`;
    const file = path.join(dir, `${name}.report.json`);
    const runs = [];
    const first = measure(`${base}${r}`, file, form);
    if (first) runs.push(first);
    if (first && first.categories.performance.score < 0.9) {
      for (let n = 0; n < 2; n++) {
        const again = measure(`${base}${r}`, file, form);
        if (again) runs.push(again);
      }
    }
    if (!runs.length) {
      rows.push({ form, path: r, performance: 0, accessibility: 0, bestPractices: 0, seo: 0, failing: ['run failed'] });
      continue;
    }
    runs.sort((a, b) => a.categories.performance.score - b.categories.performance.score);
    const j = runs[Math.floor(runs.length / 2)];
    fs.writeFileSync(file, JSON.stringify(j));
    const s = (k) => Math.round((j.categories[k]?.score ?? 0) * 100);
    const failing = Object.values(j.categories)
      .flatMap((c) => c.auditRefs.filter((a) => a.weight > 0).map((a) => j.audits[a.id]))
      .filter((a) => a.score !== null && a.score < 0.9)
      .map((a) => `${a.id}${a.displayValue ? ` (${a.displayValue})` : ''}`);
    const row = {
      form, path: r, performance: s('performance'), accessibility: s('accessibility'), bestPractices: s('best-practices'), seo: s('seo'), runs: runs.length,
      fcp: j.audits['first-contentful-paint'].displayValue, lcp: j.audits['largest-contentful-paint'].displayValue,
      cls: j.audits['cumulative-layout-shift'].displayValue, tbt: j.audits['total-blocking-time'].displayValue, si: j.audits['speed-index'].displayValue, failing,
    };
    rows.push(row);
    console.log(`${form.padEnd(7)} ${r.padEnd(46)} P${row.performance} A${row.accessibility} BP${row.bestPractices} SEO${row.seo}  LCP ${row.lcp} CLS ${row.cls} TBT ${row.tbt}${row.runs > 1 ? ` (median of ${row.runs})` : ''}${failing.length ? `  ⚠ ${failing.join(', ')}` : ''}`);
  }
}
fs.writeFileSync(path.join(dir, 'summary.json'), JSON.stringify({ base, date: new Date().toISOString(), rows }, null, 2));
const bad = rows.filter((r) => r.seo < 100 || r.accessibility < 95 || r.bestPractices < 95 || r.performance < 90);
const range = (k, f) => {
  const v = rows.filter((r) => !f || r.form === f).map((r) => r[k]);
  return v.length ? `${Math.min(...v)}–${Math.max(...v)}` : 'n/a';
};
console.log(`\n${rows.length} pages measured · SEO ${range('seo')} · Accessibility ${range('accessibility')} · Best practices ${range('bestPractices')} · Performance mobile ${range('performance', 'mobile')}, desktop ${range('performance', 'desktop')}`);
console.log(bad.length ? `${bad.length} page run(s) below target: ${bad.map((r) => `${r.form} ${r.path}`).join(', ')}` : 'All runs meet the targets.');
process.exitCode = bad.length ? 1 : 0;
