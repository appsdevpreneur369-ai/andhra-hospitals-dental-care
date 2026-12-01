// Go-live gate: what must be true before this site may be deployed to PRODUCTION. Run: npm run golive
//   NEXT_PUBLIC_SITE_URL=https://<domain> npm run golive
// Exit code 1 while any BLOCKER remains. Warnings do not fail, but each one costs patients or search ranking.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, 'content', f), 'utf8'));
const clinic = read('clinic.json');
const doctors = read('doctors.json').doctors;
const social = read('social.json');
const portal = read('portal.json');
const url = process.env.NEXT_PUBLIC_SITE_URL || '';

const blockers = [];
const warnings = [];
const need = (ok, list, msg) => !ok && list.push(msg);

need(clinic.address.status === 'approved', blockers, 'Clinic address (content/clinic.json → address) — local search, map and structured data depend on it.');
need(clinic.maps.status === 'approved' && clinic.maps.shareUrl && clinic.maps.geo, blockers, 'Google Maps listing link and pin (clinic.json → maps).');
need(clinic.phone.status === 'approved', blockers, 'Phone number.');
need(/^https:\/\/(?!.*(run\.app|localhost|example))[a-z0-9.-]+\.[a-z]{2,}$/i.test(url), blockers, 'NEXT_PUBLIC_SITE_URL must be the clinic’s own https domain.');
const legal = fs.readdirSync(path.join(root, 'content/legal')).filter((f) => /^draft: true$/m.test(fs.readFileSync(path.join(root, 'content/legal', f), 'utf8')));
need(!legal.length, blockers, `Legal pages still draft: ${legal.join(', ')}.`);
need(portal.status === 'approved', blockers, 'Clinic onboarded on ClinicFlow247 production and portal links checked (content/portal.json status).');

need(clinic.whatsapp.status === 'approved', warnings, 'WhatsApp number not confirmed: no WhatsApp buttons or WhatsApp booking fallback.');
need(clinic.email.status === 'approved', warnings, 'Clinic email not confirmed.');
need(clinic.googleReview.status === 'approved', warnings, 'Google review link missing: the Review Booster cannot ask for reviews.');
need(!!clinic.google, warnings, 'Google listing (Place ID) not connected: no reviews on the site.');
need(social.links.some((l) => l.url), warnings, 'No social profile links.');
need(doctors.every((d) => d.registrationNumber), warnings, 'Dental Council registration numbers missing.');
need(doctors.every((d) => d.photo), warnings, 'Doctor photos missing (initials shown).');
need(doctors.every((d) => d.consultationStatus === 'approved'), warnings, 'Specialists’ visiting days not confirmed (site says "by appointment"; booking uses clinic hours).');
const articles = fs.readdirSync(path.join(root, 'content/education')).filter((f) => /reviewStatus: pending/.test(fs.readFileSync(path.join(root, 'content/education', f), 'utf8')));
need(!articles.length, warnings, `${articles.length} health guides not yet reviewed by a dentist.`);

console.log(`BLOCKERS (${blockers.length})`);
for (const b of blockers) console.log(`  ✗ ${b}`);
console.log(`WARNINGS (${warnings.length})`);
for (const w of warnings) console.log(`  ! ${w}`);
console.log(blockers.length ? '\nNOT ready for production.' : '\nNo blockers: ready for the account owner’s approval.');
process.exitCode = blockers.length ? 1 : 0;
