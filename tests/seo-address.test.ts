import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { addressVars, mapLinks } from '@/lib/address';
import { fillTemplate } from '@/lib/contact';
import { clip, DESCRIPTION_MAX, fitTitle, TITLE_MAX } from '@/lib/seo-title';
import { contentDir, readJson } from './fixtures';

const clinic = readJson('clinic.json');
const confirmed = {
  ...clinic,
  address: { ...clinic.address, status: 'approved', doorNumber: '12-3-45', street: 'Test Road', locality: 'Test Nagar', city: 'Visakhapatnam', postalCode: '530001' },
};

describe('address switch (nothing guessed while unknown)', () => {
  it('placeholder: no address, no town in titles, no map or directions', () => {
    const v = addressVars(clinic);
    expect(v.hasAddress).toBe(false);
    expect(v.fullAddress).toBe('');
    expect(v.tokens.inCity).toBe('');
    expect(v.tokens.findUs).toMatch(/signboard/);
    expect(mapLinks(clinic)).toMatchObject({ directionsHref: null, embedSrc: null });
  });
  it('approved: full address, town in titles, maps from the address', () => {
    const v = addressVars(confirmed);
    expect(v.fullAddress).toBe('12-3-45, Test Road, Test Nagar, Visakhapatnam, Andhra Pradesh 530001');
    expect(v.tokens.inCity).toBe(' in Visakhapatnam');
    expect(mapLinks(confirmed).directionsHref).toContain('google.com/maps/search');
    expect(mapLinks(confirmed).approximate).toBe(true);
  });
});

describe('titles and descriptions (before and after the town is added)', () => {
  const pages = readJson('pages.json');
  const services = readJson('services.json').categories;
  const doctors = readJson('doctors.json').doctors;
  const articles = fs.readdirSync(path.join(contentDir, 'education')).map((f) => matter(fs.readFileSync(path.join(contentDir, 'education', f), 'utf8')).data);
  const entries: { id: string; title: string; description: string; absolute?: boolean }[] = [
    ...Object.entries(pages).filter(([k]) => !k.startsWith('_') && k !== 'notFound').map(([id, p]) => {
      const m = p as { title: string; description: string; absoluteTitle?: boolean };
      return { id, title: m.title, description: m.description, absolute: m.absoluteTitle };
    }),
    ...services.map((c: { slug: string; seo: { title: string; description: string } }) => ({ id: c.slug, ...c.seo })),
    ...doctors.map((d: { slug: string; displayName: string; titleSpecialty: string; specialty: string; qualification: string; focusLine: string }) => ({ id: d.slug, title: `${d.displayName}, ${d.titleSpecialty}{{inCity}}`, description: `${d.displayName} (${d.qualification}), ${d.specialty.toLowerCase()} at Andhra Hospitals Dental Care{{inCity}}. ${d.focusLine}. Book online.` })),
    ...articles.map((a) => ({ id: a.slug as string, title: a.title as string, description: a.description as string })),
  ];

  for (const [label, vars] of [['without a town', addressVars(clinic).tokens], ['with a long town name', addressVars(confirmed).tokens]] as const) {
    it(`every title fits ${TITLE_MAX} characters without being cut, ${label}`, () => {
      const titles = entries.map((e) => fitTitle(fillTemplate(e.title, vars), clinic.shortName, e.absolute));
      for (const t of titles) {
        expect(t.length).toBeLessThanOrEqual(TITLE_MAX);
        expect(t).not.toContain('…');
        expect(t.length).toBeGreaterThan(14);
      }
      expect(new Set(titles).size).toBe(titles.length);
    });
  }

  it('descriptions are unique, 70+ characters and still end cleanly when clipped', () => {
    const texts = entries.map((e) => clip(fillTemplate(e.description, addressVars(clinic).tokens), DESCRIPTION_MAX));
    for (const d of texts) {
      expect(d.length).toBeGreaterThanOrEqual(70);
      expect(d.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect(d).not.toMatch(/\{\{/);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('descriptions are not truncated before the town is added', () => {
    for (const e of entries) expect([e.id, fillTemplate(e.description, addressVars(clinic).tokens).length <= DESCRIPTION_MAX]).toEqual([e.id, true]);
  });

  it('the home title carries the town once it is known', () => {
    expect(fitTitle(fillTemplate(pages.home.title, addressVars(confirmed).tokens), clinic.shortName, true)).toContain('Visakhapatnam');
  });
});
