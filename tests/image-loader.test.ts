import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import imageLoader from '@/lib/image-loader';
import { IMAGE_WIDTHS } from '@/lib/image-widths.mjs';
import { readJson } from './fixtures';

describe('image loader (pre-generated variants, no runtime resizing)', () => {
  it('maps a photo and requested width to the next variant up', () => {
    expect(imageLoader({ src: '/images/photos/hero.jpg', width: 600 })).toBe('/images/opt/hero-640.webp');
    expect(imageLoader({ src: '/images/photos/hero.jpg', width: 3840 })).toBe('/images/opt/hero-1920.webp');
  });
  it('passes other URLs through unchanged', () => {
    expect(imageLoader({ src: '/images/og.jpg', width: 640 })).toBe('/images/og.jpg');
    expect(imageLoader({ src: '/brand/logo.svg', width: 64 })).toBe('/brand/logo.svg');
  });
  // Needs `npm run images` first (it runs automatically before dev and build).
  it('every photo in images.json has every variant on disk', () => {
    const root = path.join(__dirname, '..');
    if (!fs.existsSync(path.join(root, 'public/images/opt'))) return;
    const srcs = Object.values<{ src: string }>(readJson('images.json').images).map((i) => i.src).filter((s) => s.startsWith('/images/photos/'));
    for (const s of srcs) for (const w of IMAGE_WIDTHS) expect(fs.existsSync(path.join(root, 'public', imageLoader({ src: s, width: w })))).toBe(true);
  });
  it('every page has its share image (npm run brand)', () => {
    const og = path.join(__dirname, '..', 'public/images/og');
    const wanted = [
      ...['about', 'doctors', 'treatments', 'tooth-chart', 'gallery', 'education', 'faqs', 'book', 'contact', 'emergency'],
      ...readJson('services.json').categories.map((c: { slug: string }) => `treatment-${c.slug}`),
      ...readJson('doctors.json').doctors.map((d: { slug: string }) => `doctor-${d.slug}`),
      ...fs.readdirSync(path.join(__dirname, '..', 'content/education')).map((f) => `guide-${f.replace(/\.md$/, '')}`),
    ];
    for (const key of wanted) expect([key, fs.existsSync(path.join(og, `${key}.jpg`))]).toEqual([key, true]);
  });
});
