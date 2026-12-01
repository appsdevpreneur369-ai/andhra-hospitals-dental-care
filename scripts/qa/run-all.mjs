// The whole browser test suite in one command: npm run qa
// Builds a production-like, indexable copy pointed at the mock booking API, serves it on :3301 and runs the SEO,
// responsive, accessibility, booking and Lighthouse checks. Nothing leaves this machine.
//   QA_SKIP=lighthouse,responsive  skips suites · QA_NO_BUILD=1 reuses the last QA build
import { spawn } from 'node:child_process';
import path from 'node:path';
import { root, wait } from './lib.mjs';
import { SLUG, startMockApi } from './mock-api.mjs';

const PORT = 3301;
const base = `http://localhost:${PORT}`;
const api = await startMockApi(8089);
const env = {
  ...process.env,
  NEXT_PUBLIC_SITE_ENV: 'production',
  NEXT_PUBLIC_SITE_URL: base,
  NEXT_PUBLIC_NOINDEX: 'false',
  NEXT_PUBLIC_SHOW_PLACEHOLDER_BADGES: 'false',
  NEXT_PUBLIC_CLINICFLOW_API_URL: api.url,
  NEXT_PUBLIC_CLINICFLOW_CLINIC_SLUG: SLUG,
};
/** Runs a command without blocking this process (the mock API above must keep answering). */
const run = (cmd, args, extra = {}) =>
  new Promise((resolve) => spawn(cmd, args, { cwd: root, env, stdio: 'inherit', ...extra }).on('close', resolve));

if (!process.env.QA_NO_BUILD) {
  const code = await run('npm', ['run', 'build'], { shell: true });
  if (code) process.exit(code);
}
const server = spawn(process.execPath, [path.join(root, 'scripts/start.mjs')], { cwd: root, env: { ...env, PORT: String(PORT), NODE_ENV: 'production' }, stdio: ['ignore', 'ignore', 'inherit'] });
for (let i = 0; i < 60; i++) {
  await wait(500);
  if (await fetch(base).then((r) => r.ok).catch(() => false)) break;
}

const today = new Date().toISOString().slice(0, 10);
const suites = [
  ['seo', ['scripts/qa/seo-audit.mjs', base, `docs/seo-reports/${today}/seo-audit.json`]],
  ['a11y', ['scripts/qa/a11y.mjs', base]],
  ['responsive', ['scripts/qa/responsive.mjs', base]],
  ['e2e', ['scripts/qa/e2e-booking.mjs', base, api.url]],
  ['lighthouse', ['scripts/qa/lighthouse.mjs', base, `docs/seo-reports/${today}`]],
];
const skip = (process.env.QA_SKIP ?? '').split(',');
const summary = [];
for (const [name, args] of suites) {
  if (skip.includes(name)) continue;
  console.log(`\n══════ ${name} ══════`);
  summary.push([name, await run(process.execPath, args)]);
}
server.kill();
api.server.close();
console.log('\n══════ summary ══════');
for (const [name, code] of summary) console.log(`${code ? 'FAIL' : 'PASS'}  ${name}`);
process.exit(summary.some(([, c]) => c) ? 1 : 0);
