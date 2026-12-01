// Shared helpers for the browser QA scripts.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const readContent = (f) => JSON.parse(fs.readFileSync(path.join(root, 'content', f), 'utf8'));
export const launch = () => puppeteer.launch({ executablePath: CHROME, headless: true });
export const POPUP_KEY = 'ahdc.bookingPopup';
/** Keeps the auto-popup out of layout and accessibility runs. */
export const quietPopup = (page) =>
  page.evaluateOnNewDocument((k) => {
    try {
      sessionStorage.setItem(k, 'closed');
    } catch {
      /* blank documents have no storage */
    }
  }, POPUP_KEY);

/** Every page path in the running site's sitemap. */
export async function sitePaths(base) {
  const xml = await (await fetch(`${base}/sitemap.xml`)).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

export function outDir(rel) {
  const dir = path.resolve(root, rel);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

/** Collects pass/fail checks, prints them and sets the exit code. */
export function checker() {
  const results = [];
  return {
    results,
    check(name, pass, detail = '') {
      results.push({ name, pass: !!pass, detail });
      console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  → ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`}`);
    },
    finish(label, file) {
      const failed = results.filter((r) => !r.pass).length;
      console.log(`\n${label}: ${results.length - failed}/${results.length} passed`);
      if (file) fs.writeFileSync(file, JSON.stringify({ date: new Date().toISOString(), results }, null, 2));
      process.exitCode = failed ? 1 : 0;
    },
  };
}

/** Scrolls the whole page so lazy images load and reveal animations finish. */
export async function settle(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
    document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible'));
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); }))));
  });
  await wait(700);
}
