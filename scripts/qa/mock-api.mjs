// TEST-ONLY stand-in for the ClinicFlow247 public API, following the request and response shapes the website uses
// (src/lib/booking/api.ts). It lets booking be tested end to end on this machine without touching staging.
// It is NOT proof that the real API accepts a booking: that needs the clinic onboarded on staging.
// Usage: node scripts/qa/mock-api.mjs [port]     OTP is always 123456; an email starting "taken@" is already registered.
import http from 'node:http';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { readContent } from './lib.mjs';

export const SLUG = 'andhra-hospitals-dental-care';
const CLINIC = '11111111-1111-4111-8111-111111111111';
const BRANCH = '22222222-2222-4222-8222-222222222222';

export function startMockApi(port = 8089) {
  const content = readContent('doctors.json');
  const doctors = content.doctors.map((d, i) => ({ id: `33333333-3333-4333-8333-33333333333${i}`, firstName: d.firstName, lastName: d.lastName, isActive: true }));
  const booked = new Set();
  const log = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (status, body) => {
      res.writeHead(status, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': req.headers.origin ?? '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      });
      res.end(body === undefined ? '' : JSON.stringify(body));
    };
    const fail = (status, code) => send(status, { success: false, error: { code, message: code } });
    if (req.method === 'OPTIONS') return send(204);
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      const body = raw ? JSON.parse(raw) : null;
      const p = url.pathname.replace(/^\/api\/v1\//, '');
      if (p === '__log') return send(200, log);
      if (req.method === 'POST') log.push({ path: p, body });
      const slots = (doctorId, date) => {
        const out = [];
        for (let m = 600; m < 1230; m += content.consultSlotMinutes) {
          const hhmm = (x) => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}:00`;
          out.push({ startTime: hhmm(m), endTime: hhmm(m + content.consultSlotMinutes), available: !booked.has(`${doctorId}|${date}|${hhmm(m)}`) && new Date(`${date}T00:00:00Z`).getUTCDay() !== 0 });
        }
        return out;
      };
      let m;
      if (p === `clinics/public/${SLUG}`) return send(200, { success: true, data: { id: CLINIC, slug: SLUG, name: 'Andhra Hospitals Dental Care' } });
      if (p === `clinics/public/${SLUG}/branches`) return send(200, [{ id: BRANCH, name: 'Main branch', city: null }]);
      if (p === `clinics/${CLINIC}/doctors`) return send(200, doctors);
      if ((m = p.match(/^clinics\/[^/]+\/doctors\/([^/]+)\/slots\/next-available$/))) {
        const d = new Date(Date.now() + 86400000);
        while (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1);
        const date = d.toISOString().slice(0, 10);
        return send(200, { date, startTime: '10:20:00', endTime: '10:40:00' });
      }
      if ((m = p.match(/^clinics\/[^/]+\/doctors\/([^/]+)\/slots$/))) return send(200, slots(m[1], url.searchParams.get('date')));
      if (p === 'auth/otp/send' || p === 'auth/otp/resend') return send(200, { success: true, data: {} });
      if (p === `clinics/public/${SLUG}/leads` && req.method === 'POST') return send(201, { id: crypto.randomUUID() });
      if (p === 'appointments/guest-book' && req.method === 'POST') {
        if (body.otp !== '123456') return fail(400, 'OTP_INVALID');
        if (body.email?.startsWith('taken@')) return fail(409, 'GUEST_EMAIL_HAS_ACCOUNT');
        const key = `${body.doctorId}|${body.date}|${body.startTime}`;
        if (booked.has(key)) return fail(409, 'APPOINTMENT_SLOT_NOT_AVAILABLE');
        booked.add(key);
        return send(201, { id: crypto.randomUUID(), appointmentDate: body.date, startTime: body.startTime, status: 'CONFIRMED' });
      }
      return fail(404, 'NOT_FOUND');
    });
  });
  return new Promise((resolve) => server.listen(port, () => resolve({ server, log, doctors, url: `http://localhost:${port}/api/v1` })));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await startMockApi(Number(process.argv[2] ?? 8089));
  console.log(`mock ClinicFlow API on ${url}`);
}
