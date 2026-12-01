import { describe, expect, it } from 'vitest';
import { formatSessions, hoursShort, hoursSummary, openStatus, openStatusText, sessionLabel, todayHoursText } from '@/lib/hours';
import { hasFeature, patientBenefits } from '@/lib/plan';
import { showsPoweredBy } from '@/lib/plan-matrix.mjs';
import { buildRedirects, portalUrl } from '@/lib/site-redirects.mjs';
import { content, readJson } from './fixtures';

describe('plan gating (Clinic Complete)', () => {
  it('the clinic is on Clinic Complete', () => {
    expect(readJson('plan.json').plan).toBe('clinic_complete');
  });
  it('Clinic Complete = website + booking with reminders + review booster', () => {
    for (const f of ['website', 'gallery', 'onlineBooking', 'whatsappReminders', 'smsReminders', 'emailReminders', 'digitalPrescriptions', 'reviewRequests', 'whatsappReceipt'] as const)
      expect(hasFeature('clinic_complete', f)).toBe(true);
    for (const f of ['noShowAlerts', 'whiteLabel'] as const) expect(hasFeature('clinic_complete', f)).toBe(false);
  });
  it('the site never lists a benefit the plan lacks', () => {
    expect(patientBenefits('site')).toEqual([]);
    expect(patientBenefits('site_reminders').join()).not.toMatch(/review/i);
    expect(patientBenefits('clinic_complete').join()).toMatch(/review us on Google/);
    expect(patientBenefits('clinic_complete').join()).not.toMatch(/waitlist|queue/i);
  });
  it('shows "Powered by ClinicFlow247" unless Branded or Enterprise', () => {
    expect(showsPoweredBy('clinic_complete', false)).toBe(true);
    expect(showsPoweredBy('clinic_complete', true)).toBe(false);
    expect(showsPoweredBy('enterprise', false)).toBe(false);
  });
});

describe('portal links + redirects', () => {
  const portal = content.portal;
  it('shared ClinicFlow portal with the clinic path', () => {
    expect(portalUrl(portal, 'login')).toBe('https://clinicflow247.com/clinic/andhra-hospitals-dental-care/login');
    expect(portalUrl(portal, 'register')).toBe('https://clinicflow247.com/clinic/andhra-hospitals-dental-care/register');
    expect(portalUrl(portal, 'staffLogin')).toBe('https://clinicflow247.com/login');
  });
  it('NEXT_PUBLIC_PORTAL_BASE_URL overrides the portal per deployment (staging)', () => {
    process.env.NEXT_PUBLIC_PORTAL_BASE_URL = 'https://staging.example.run.app/';
    try {
      expect(portalUrl(portal, 'login')).toBe('https://staging.example.run.app/clinic/andhra-hospitals-dental-care/login');
    } finally {
      delete process.env.NEXT_PUBLIC_PORTAL_BASE_URL;
    }
  });
  it('serves /login, /register, /clinic/:slug/* and alias redirects', () => {
    const r = buildRedirects({ portal, doctors: [] });
    const find = (s: string) => r.find((x) => x.source === s);
    expect(find('/login')?.destination).toBe('https://clinicflow247.com/clinic/andhra-hospitals-dental-care/login');
    expect(find('/clinic/:path*')?.destination).toBe('https://clinicflow247.com/clinic/:path*');
    expect(find('/services/:slug')?.destination).toBe('/treatments/:slug');
    expect(find('/login')?.permanent).toBe(false);
  });
  it('a renamed doctor keeps the old URL working', () => {
    const r = buildRedirects({ portal, doctors: [{ slug: 'dr-new', previousSlugs: ['dr-old'] }] });
    expect(r.find((x) => x.source === '/doctors/dr-old')).toMatchObject({ destination: '/doctors/dr-new', permanent: true });
  });
});

describe('hours (Asia/Kolkata)', () => {
  const days = content.clinic.hours.days;
  const at = (iso: string) => openStatus(days, 'Asia/Kolkata', new Date(iso));
  it('one formatter for all human-readable timings', () => {
    expect(formatSessions(days[0].sessions)).toBe('10:00 AM – 8:30 PM');
    expect(hoursShort(days)).toBe('Mon–Sat, 10:00 AM – 8:30 PM');
    expect(hoursSummary(days)).toBe('Monday–Saturday, 10:00 AM – 8:30 PM; Sunday closed');
    expect(sessionLabel({ opens: '14:00', closes: '16:00' })).toBe('Afternoon');
  });
  it('split sessions are labelled Morning / Evening', () => {
    const changed = days.map((d: { day: string }) => (d.day === 'sunday' ? { ...d, sessions: [] } : { ...d, sessions: [{ opens: '09:30', closes: '13:00' }, { opens: '18:00', closes: '20:30' }] }));
    expect(hoursShort(changed)).toBe('Mon–Sat, Morning 9:30 AM – 1:00 PM & Evening 6:00 PM – 8:30 PM');
  });
  it("today's hours: weekday vs Sunday", () => {
    expect(todayHoursText(days, 'Asia/Kolkata', new Date('2026-10-05T03:00:00Z'))).toBe('Open today 10:00 AM – 8:30 PM');
    expect(todayHoursText(days, 'Asia/Kolkata', new Date('2026-10-11T06:00:00Z'))).toBe('Closed today · Opens Monday 10:00 AM');
  });
  it('open / before opening / closing minute / Sunday closed', () => {
    expect(at('2026-10-05T05:00:00Z')).toEqual({ open: true, closesAt: '20:30' }); // Mon 10:30 IST
    expect(openStatusText(at('2026-10-05T03:00:00Z'))).toBe('Closed · opens today 10:00 AM'); // Mon 08:30 IST
    expect(at('2026-10-05T14:59:00Z').open).toBe(true); // Mon 20:29 IST
    expect(at('2026-10-05T15:00:00Z').open).toBe(false); // Mon 20:30 IST
    expect(openStatusText(at('2026-10-10T16:30:00Z'))).toBe('Closed · opens Monday 10:00 AM'); // Sat 22:00 → Mon
    expect(openStatusText(at('2026-10-11T09:00:00Z'))).toBe('Closed · opens tomorrow 10:00 AM'); // Sun 14:30
  });
});
