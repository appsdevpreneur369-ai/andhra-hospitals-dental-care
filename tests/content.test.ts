import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { checkReferences, ContentError, FILES, parseAll, parseFile, type RawContent } from '@/lib/content/load';
import { ArticleFrontmatter, ClinicSchema, DoctorSchema, LegalFrontmatter } from '@/lib/content/schemas';
import { contentDir as dir, readJson as read } from './fixtures';

const raw = () => Object.fromEntries(Object.keys(FILES).map((f) => [f, read(f)])) as RawContent;
const allText = () => [
  ...Object.keys(FILES).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')),
  ...['education', 'legal'].flatMap((s) => fs.readdirSync(path.join(dir, s)).map((f) => fs.readFileSync(path.join(dir, s, f), 'utf8'))),
];
/** Visible copy only (drops the _note fields that document sources). */
const copy = () => allText().join('\n').replace(/"_note[^"]*":\s*"(?:[^"\\]|\\.)*",?/g, '');

describe('content schema', () => {
  it('every content file parses and all cross-references resolve', () => {
    expect(() => parseAll(raw())).not.toThrow();
  });

  it('a bad field fails with the file and field named', () => {
    const r = raw();
    (r['clinic.json'] as { hours: { days: { sessions: { opens: string }[] }[] } }).hours.days[0].sessions[0].opens = '25:00';
    expect(() => parseAll(r)).toThrowError(/content\/clinic\.json: hours\.days\.0\.sessions\.0\.opens/);
  });

  it('an unknown doctor id in services.json is caught', () => {
    const r = raw();
    (r['services.json'] as { categories: { doctors: string[] }[] }).categories[0].doctors = ['dr-nobody'];
    expect(() => parseAll(r)).toThrowError(ContentError);
  });

  it('an approved phone must be a real +91 mobile; placeholders may be anything', () => {
    const c = parseAll(raw());
    const bad = structuredClone(c);
    bad['clinic.json'].phone = { status: 'approved', display: '+91 XXXXX XXXXX', e164: '+91XXXXXXXXXX' };
    expect(checkReferences(bad).join()).toMatch(/approved phone/);
    const ok = structuredClone(c);
    ok['clinic.json'].phone = { status: 'placeholder', display: '+91 XXXXX XXXXX', e164: '+91XXXXXXXXXX' };
    expect(checkReferences(ok)).toEqual([]);
  });

  it('an address can only be approved when street, locality, city and PIN are filled', () => {
    const clinic = read('clinic.json');
    expect(ClinicSchema.safeParse({ ...clinic, address: { ...clinic.address, status: 'approved' } }).success).toBe(false);
    const full = { ...clinic.address, status: 'approved', street: 'Main Road', locality: 'Test Nagar', city: 'Testpur', postalCode: '520001' };
    expect(ClinicSchema.safeParse({ ...clinic, address: full }).success).toBe(true);
    expect(() => parseFile('clinic.json', ClinicSchema, { ...clinic, address: { ...full, postalCode: '5200' } })).toThrow(/postalCode/);
  });

  it('every image in the catalogue exists on disk with the recorded size', async () => {
    const sharp = (await import('sharp')).default;
    const imgs = read('images.json').images as Record<string, { src: string; width: number; height: number; alt: string }>;
    for (const img of Object.values(imgs)) {
      const meta = await sharp(path.join(dir, '..', 'public', img.src)).metadata();
      expect([img.src, meta.width, meta.height]).toEqual([img.src, img.width, img.height]);
      expect(img.alt.length).toBeGreaterThan(15);
    }
  });

  it('articles and legal pages have valid frontmatter, slug = file name, and real text', () => {
    for (const [sub, schema] of [['education', ArticleFrontmatter], ['legal', LegalFrontmatter]] as const) {
      const files = fs.readdirSync(path.join(dir, sub)).filter((f) => f.endsWith('.md'));
      expect(files.length).toBeGreaterThan(0);
      for (const f of files) {
        const { data, content } = matter(fs.readFileSync(path.join(dir, sub, f), 'utf8'));
        const meta = parseFile(`${sub}/${f}`, schema, data);
        expect(`${meta.slug}.md`).toBe(f);
        expect(content.split(/\s+/).length).toBeGreaterThan(120);
      }
    }
  });

  it('has the four legal pages; privacy mentions the DPDP Act 2023', () => {
    for (const l of ['privacy', 'terms', 'disclaimer', 'cookies']) expect(fs.existsSync(path.join(dir, 'legal', `${l}.md`))).toBe(true);
    expect(fs.readFileSync(path.join(dir, 'legal', 'privacy.md'), 'utf8')).toMatch(/Digital Personal Data Protection Act, 2023/);
  });

  it('every specialist has at least one treatment page and one guide', () => {
    const c = parseAll(raw());
    const guides = fs.readdirSync(path.join(dir, 'education')).map((f) => matter(fs.readFileSync(path.join(dir, 'education', f), 'utf8')).data.reviewedBy);
    for (const d of c['doctors.json'].doctors) {
      expect(c['services.json'].categories.some((cat) => cat.doctors.includes(d.id))).toBe(true);
      expect(guides).toContain(d.id);
    }
  });
});

describe('facts and what is never invented', () => {
  it('name, phone and hours are as printed on the signboard', () => {
    const c = read('clinic.json');
    expect(c.name.value).toBe('Andhra Hospitals Dental Care');
    expect(c.phone.e164).toBe('+918886417272');
    const open = c.hours.days.filter((d: { sessions: unknown[] }) => d.sessions.length);
    expect(open).toHaveLength(6);
    for (const d of open) expect(d.sessions).toEqual([{ opens: '10:00', closes: '20:30' }]);
    expect(c.hours.days.find((d: { day: string }) => d.day === 'sunday').sessions).toEqual([]);
  });

  it('only the main doctor is shown: Dr. K. Mounika, clinic owner', () => {
    const docs = read('doctors.json').doctors;
    expect(docs.map((d: { displayName: string; specialty: string; role: string }) => `${d.displayName} | ${d.specialty} | ${d.role}`)).toEqual([
      'Dr. K. Mounika | Endodontist | Clinic Owner & Lead Dentist',
    ]);
  });

  it('no visible copy names a consultant, and no draft wording is left', () => {
    expect(copy()).not.toMatch(/raja satish|jyothsna|sushmitha|orthodontist|prosthodontist|maxillofacial|consultants?\b|team board/i);
    expect(copy()).not.toMatch(/draft text|draft: true/i);
  });

  it('unknown facts stay empty: registration number, experience, reviews', () => {
    for (const d of read('doctors.json').doctors) {
      expect(d.registrationNumber).toBe('');
      expect(d.experienceYears).toBeNull();
      expect(DoctorSchema.safeParse({ ...d, registrationNumber: 'PENDING-VERIFICATION' }).success).toBe(false);
    }
    expect(read('clinic.json').google).toBeUndefined();
  });

  it('booking messages name the clinic, never a doctor', () => {
    const booking = read('booking.json');
    expect(`${booking.whatsappMessage} ${booking.enquiryMessage}`).not.toMatch(/doctor|Dr\./i);
    for (const m of read('home.json').afterVisit.messages) expect(m.text).not.toMatch(/Dr\.|Mounika/);
  });

  it('never publishes prices, never calls a doctor he or she', () => {
    const text = copy();
    expect(text).not.toMatch(/₹\s?\d|Rs\.?\s?\d/);
    expect(text).not.toMatch(/\bDr\.[^.\n]{0,120}\b(he|she|his|her)\b/i);
    for (const d of read('doctors.json').doctors) expect(`${d.summary} ${d.bio.join(' ')}`).not.toMatch(/\b(he|she|his|her|him)\b/i);
  });

  it('no absolute medical claims', () => {
    expect(copy().replace(/No result is guaranteed/g, '')).not.toMatch(/\b(painless|pain-free|guaranteed|100% (safe|success)|best (dentist|dental clinic))\b/i);
  });

  it('no content mentions another ClinicFlow247 clinic (tenant isolation)', () => {
    for (const text of allText()) expect(text.toLowerCase()).not.toMatch(/aishwarya|sindhu|suhasini|drsdc|smsdc|ashramam|parvathi|ramakanth|spdc|tadepal|perreddy/);
  });

  it('review link: the schema only accepts a real Google write-review URL', () => {
    const clinic = read('clinic.json');
    const withLink = (url: string) => ({ ...clinic, googleReview: { status: 'approved', writeReviewUrl: url } });
    expect(ClinicSchema.safeParse(withLink('https://www.google.com/search?q=x')).success).toBe(false);
    expect(ClinicSchema.safeParse(withLink('https://search.google.com/local/writereview?placeid=ChIJabc123')).success).toBe(true);
    expect(ClinicSchema.safeParse(withLink('https://g.page/r/CabcXYZ/review')).success).toBe(true);
  });

  it('structured data never carries a self-declared star rating, and no server secret is public', () => {
    const src = (f: string) => fs.readFileSync(path.join(__dirname, '..', 'src', 'lib', f), 'utf8');
    expect(src('jsonld.ts')).not.toMatch(/aggregateRating/);
    expect(src('google-reviews.ts')).not.toMatch(/process\.env\.NEXT_PUBLIC/);
  });
});
