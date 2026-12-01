// WCAG 2.x contrast check for every text/background pair the site uses. Run: npm run contrast
// Fails (exit 1) if any pair is below its minimum: 4.5:1 normal text, 3:1 large text / UI components.
import fs from 'node:fs';

const { colors: c } = JSON.parse(fs.readFileSync(new URL('../content/brand.json', import.meta.url), 'utf8'));

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
// Semi-transparent washes behind text, blended as the CSS draws them (worst case: full strength).
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
c.glowDark = mix(c.primary, c.primaryDeep, 0.45);
c.glowNavy = mix(c.primary, c.navy, 0.45);
c.heroSage = mix(c.sage, c.background, 0.75);

const N = 4.5;
const L = 3.0;
const pairs = [
  ['text', 'background', N, 'body text'],
  ['text', 'surfaceAlt', N, 'text on cream sections'],
  ['text', 'sageSoft', N, 'text on sage sections'],
  ['text', 'tint', N, 'text on teal tint'],
  ['text', 'warningSoft', N, 'hospital warning box'],
  ['textSecondary', 'background', N, 'muted text'],
  ['textSecondary', 'surface', N, 'muted text on cards'],
  ['textSecondary', 'surfaceAlt', N, 'muted text on cream'],
  ['textSecondary', 'sageSoft', N, 'muted text on sage'],
  ['textSecondary', 'tint', N, 'muted text on tint'],
  ['textSecondary', 'ctaSoft', N, 'urgent-help text'],
  ['textSecondary', 'warningSoft', N, 'staging note'],
  ['textSecondary', 'heroSage', N, 'hero lead over the sage wash'],
  ['textSecondary', 'goldSoft', N, 'hero lead over the gold wash'],
  ['primary', 'background', N, 'links, eyebrows'],
  ['primary', 'surface', N, 'links on cards'],
  ['primary', 'surfaceAlt', N, 'links on cream'],
  ['primary', 'sageSoft', N, 'links on sage'],
  ['primary', 'tint', N, 'icons on teal tint'],
  ['primary', 'heroSage', N, 'hero clinic name over the sage wash'],
  ['primaryDeep', 'tint', N, 'ghost button hover'],
  ['primaryDeep', 'surface', N, 'headline accents'],
  ['cta', 'background', N, 'crimson headline / logo name'],
  ['cta', 'surface', N, 'crimson text on cards'],
  ['cta', 'ctaSoft', N, 'urgent-help label'],
  ['cta', 'heroSage', L, 'large crimson headline over the sage wash'],
  ['onDark', 'cta', N, 'book buttons'],
  ['onDark', 'ctaHover', N, 'book button hover'],
  ['onDark', 'primary', N, 'teal buttons'],
  ['onDark', 'primaryHover', N, 'teal button hover'],
  ['onDark', 'primaryDeep', N, 'top bar, tooth chart band'],
  ['onDark', 'whatsapp', N, 'WhatsApp button'],
  ['onDark', 'navy', N, 'footer, dark panels'],
  ['onDarkMuted', 'navy', N, 'footer text'],
  ['onDarkMuted', 'primaryDeep', N, 'top bar / dark band text'],
  ['onDarkMuted', 'glowDark', N, 'tooth chart band under the glow'],
  ['onDarkMuted', 'glowNavy', N, 'dark panels under the glow'],
  ['gold', 'navy', N, 'gold headings on footer'],
  ['gold', 'primaryDeep', N, 'gold accents on dark teal'],
  ['gold', 'glowDark', L, 'large gold accents under the glow'],
  ['navy', 'gold', N, 'numbers on gold discs'],
  ['warning', 'warningSoft', N, 'Draft badge'],
  ['warning', 'surface', N, 'closed-now'],
  ['warning', 'tint', N, 'closed-now on tint'],
  ['warning', 'sageSoft', N, 'closed-now on timings header'],
  ['warning', 'goldSoft', N, 'monogram initials on gold'],
  ['success', 'surface', N, 'open now'],
  ['success', 'sageSoft', N, 'open now on timings header'],
  ['success', 'tint', N, 'open now on tint'],
];

let fail = 0;
for (const [fg, bg, min, where] of pairs) {
  if (!c[fg] || !c[bg]) throw new Error(`unknown colour ${fg} or ${bg}`);
  const r = ratio(c[fg], c[bg]);
  const ok = r >= min;
  if (!ok) fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  (min ${min})  ${fg} ${c[fg]} on ${bg} ${c[bg]}  — ${where}`);
}
console.log(fail ? `\n${fail} pair(s) below WCAG AA` : '\nAll text pairs meet WCAG AA.');
process.exitCode = fail ? 1 : 0;
