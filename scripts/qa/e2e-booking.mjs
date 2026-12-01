// TEST-ONLY end-to-end booking on a LOCAL build against the mock ClinicFlow API (scripts/qa/mock-api.mjs).
// Usage: node scripts/qa/e2e-booking.mjs http://localhost:3301 [http://localhost:8089/api/v1]
// Needs the site built with NEXT_PUBLIC_CLINICFLOW_API_URL=<api> and NEXT_PUBLIC_CLINICFLOW_CLINIC_SLUG. Never production.
import { checker, launch, outDir, quietPopup, readContent, wait } from './lib.mjs';

const [base = 'http://localhost:3301', api = 'http://localhost:8089/api/v1'] = process.argv.slice(2);
if (!/localhost|127\.0\.0\.1/.test(base) || !/localhost|127\.0\.0\.1/.test(api)) throw new Error('This script books test appointments: local targets only.');
const out = outDir('qa/e2e');
const t = checker();
const browser = await launch();
const popup = readContent('booking.json').popup;
const phoneApproved = readContent('clinic.json').phone.status === 'approved';
const whatsappApproved = readContent('clinic.json').whatsapp.status === 'approved';
const log = async () => (await fetch(`${api}/__log`)).json();
let seq = 10;
const scopeSel = (scope) => (scope === 'main' ? 'main' : '[role=dialog]');
const click = async (page, text, scope) => (await page.waitForSelector(`${scopeSel(scope)} ::-p-text(${text})`, { timeout: 20000 })).click();
const shot = (page, name) => page.screenshot({ path: `${out}/${name}.png` });
const text = (page, sel) => page.$eval(sel, (e) => e.innerText);

/** Day → time → details (→ OTP). Returns { heading } on success or { error }. */
async function walk(page, name, { email = `e2e-${name}@example.com`, otp = '123456', expectOtp = true, scope } = {}) {
  const S = scopeSel(scope);
  try {
    await (await page.waitForSelector(`${S} [role=listbox] [role=option]:nth-child(2)`, { timeout: 20000 })).click();
    await page.waitForSelector(`${S} [role=radiogroup][aria-label=Time] [role=radio]`, { timeout: 20000 });
    const slots = await page.$$(`${S} [role=radiogroup][aria-label=Time] [role=radio]`);
    await slots[seq % slots.length].click();
    await click(page, 'Continue', scope);
    await page.waitForSelector('#bk-name');
    await wait(400);
    await page.type('#bk-name', 'Test Patient');
    await page.type('#bk-phone', `90000114${seq++}`);
    await page.type('#bk-email', email);
    await page.click(`${S} input[type=checkbox]`);
    await shot(page, `${name}-details`);
    await page.click(`${S} button[type=submit]`);
    if (expectOtp) {
      await page.waitForSelector('#bk-otp', { timeout: 20000 });
      await wait(400);
      await page.type('#bk-otp', otp);
      await page.click(`${S} button[type=submit]`);
    }
    const res = await page.waitForFunction(
      (sel) => {
        const d = document.querySelector(sel);
        const h = [...(d?.querySelectorAll('h2,h3') ?? [])].map((x) => x.textContent).join(' ');
        const alert = d?.querySelector('[role=alert]')?.textContent ?? '';
        return /confirmed|Request sent|has been received|on WhatsApp/i.test(h) ? { heading: h } : alert ? { error: alert } : false;
      },
      { timeout: 30000 },
      S,
    );
    const r = await res.jsonValue();
    await shot(page, `${name}-result`);
    return r;
  } catch (e) {
    await shot(page, `${name}-FAILED`);
    return { error: String(e).slice(0, 300) };
  }
}
const fresh = async (viewport = { width: 1280, height: 900 }, quiet = true) => {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport(viewport);
  if (quiet) await quietPopup(page);
  return { ctx, page };
};

// 1) Desktop: the popup opens by itself, once, and a live booking is confirmed.
{
  const { ctx, page } = await fresh(undefined, false);
  const t0 = Date.now();
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.waitForSelector('[role=dialog]', { timeout: (popup.delaySeconds + 15) * 1000 });
  const after = (Date.now() - t0) / 1000;
  t.check(`popup auto-opens after about ${popup.delaySeconds} s (not on load)`, after >= popup.delaySeconds - 1, `${after}s`);
  await wait(2000);
  await click(page, 'Toothache or pain with hot and cold');
  const r = await walk(page, '1-live');
  t.check('live booking (concern → day → slot → details → OTP) is confirmed', /confirmed/i.test(r.heading ?? ''), r);
  const sent = (await log()).filter((x) => x.path === 'appointments/guest-book').at(-1)?.body;
  t.check('the booking carries the right concern', sent?.notes === 'Website booking — Toothache or pain with hot and cold', sent?.notes);
  await page.keyboard.press('Escape');
  await page.goto(`${base}/about`, { waitUntil: 'load' });
  await wait((popup.delaySeconds + 2) * 1000);
  t.check('popup does not open a second time in the session', !(await page.$('[role=dialog]')));
  await ctx.close();
}

// 2) Tooth chart: the tooth travels with the booking, to the right specialist.
{
  const { ctx, page } = await fresh();
  await page.goto(`${base}/tooth-chart`, { waitUntil: 'load' });
  await wait(1500);
  await page.click('button[data-tooth="32"]');
  await click2(page, '[data-testid=tooth-panel] button', 'Pain behind my last tooth');
  await page.waitForSelector('[role=dialog]');
  await wait(2500);
  const head = await text(page, '[role=dialog]');
  t.check('tooth chart opens booking with the concern filled in (single surgeon → no doctor step)', /Pick a day/i.test(head) && !/Choose your doctor/i.test(head), head.slice(0, 200));
  const r = await walk(page, '2-tooth');
  const sent = (await log()).filter((x) => x.path === 'appointments/guest-book').at(-1)?.body;
  const { doctors } = { doctors: readContent('doctors.json').doctors };
  const satish = doctors.findIndex((d) => d.id === 'rajasatish');
  t.check('wisdom-tooth booking reaches the oral surgeon and names the tooth', /confirmed/i.test(r.heading ?? '') && sent?.doctorId?.endsWith(String(satish)) && /tooth 32, FDI 48/.test(sent?.notes ?? ''), sent);
  await ctx.close();
}
async function click2(page, sel, label) {
  const handle = await page.waitForFunction((s, l) => [...document.querySelectorAll(s)].find((b) => b.textContent.includes(l)), { timeout: 15000 }, sel, label);
  await handle.click();
}

// 3) Errors are told honestly.
{
  const { ctx, page } = await fresh();
  await page.goto(`${base}/book?problem=toothache`, { waitUntil: 'load' });
  await wait(3000);
  const wrong = await walk(page, '3-wrong-otp', { otp: '999999', scope: 'main' });
  t.check('wrong OTP → "not correct or has expired", nothing confirmed', /not correct|expired/i.test(wrong.error ?? ''), wrong);
  await page.goto(`${base}/book?problem=check-up`, { waitUntil: 'load' });
  await wait(3000);
  const taken = await walk(page, '3-email-taken', { email: 'taken@example.com', scope: 'main' });
  t.check('email on another account → offers sign-in or booking without email', /already has a patient account/i.test(taken.error ?? ''), taken);
  if (await page.$('[data-testid=email-conflict-no-email]')) {
    await page.click('[data-testid=email-conflict-no-email]');
    await page.waitForSelector('main ::-p-text(Your appointment is confirmed)', { timeout: 20000 }).catch(() => null);
    t.check('"Book without email" completes the booking', /confirmed/i.test(await text(page, 'main')));
  } else t.check('"Book without email" completes the booking', false, 'button not shown');
  await ctx.close();
}

// 4) Routing: one specialist skips the doctor step, two specialists ask.
{
  const { ctx, page } = await fresh();
  await page.goto(`${base}/book?problem=crooked-teeth`, { waitUntil: 'load' });
  await page.waitForSelector('main ::-p-text(Pick a day)', { timeout: 20000 }).catch(() => null);
  let body = await text(page, 'main');
  t.check('braces concern goes straight to the day with Dr. K. Jyothsna', /Pick a day/i.test(body) && !/Choose your doctor/i.test(body));
  await page.goto(`${base}/book?problem=missing-teeth`, { waitUntil: 'load' });
  await wait(3000);
  body = await text(page, 'main');
  t.check('missing tooth offers the prosthodontist or the surgeon', body.includes('Dr. N. Sushmitha') && body.includes('Dr. P. Raja Satish'), body.slice(0, 300));
  await page.goto(`${base}/doctors/dr-k-jyothsna`, { waitUntil: 'load' });
  await wait(1000);
  await click(page, 'Book with Dr. Jyothsna', 'main');
  await page.waitForSelector('[role=dialog]');
  await wait(2500);
  body = await text(page, '[role=dialog]');
  t.check('doctor page books with that specialist, skipping the doctor step', /With Dr\. K\. Jyothsna/.test(body) && !/Choose your doctor/i.test(body), body.slice(0, 250));
  await ctx.close();
}

// 5) Home shows the next free slot from the booking system.
{
  const { ctx, page } = await fresh();
  await page.goto(`${base}/`, { waitUntil: 'load' });
  const chip = await page.waitForSelector('::-p-text(Next free slot)', { timeout: 20000 }).catch(() => null);
  t.check('"Next free slot" appears when live booking is available', !!chip);
  await ctx.close();
}

// 6) Phone: no auto-popup; the dock opens booking. Doctor list down → an enquiry, clearly not a booking.
{
  const { ctx, page } = await fresh({ width: 390, height: 844, isMobile: true, hasTouch: true }, false);
  await page.setRequestInterception(true);
  page.on('request', (rq) => (/\/api\/clinicflow\/clinics\/[0-9a-f-]{36}\/doctors$/.test(rq.url()) ? rq.respond({ status: 503, contentType: 'application/json', body: '{"success":false,"error":{"code":"DOWN"}}' }) : rq.continue()));
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await wait((popup.delaySeconds + 2) * 1000);
  t.check('no auto-popup on phones', !(await page.$('[role=dialog]')));
  await page.click('nav[aria-label="Quick actions"] button[aria-haspopup=dialog]');
  await page.waitForSelector('[role=dialog]');
  await wait(2500);
  await click(page, 'Routine check-up or cleaning');
  const r = await walkEnquiry(page, '6-enquiry');
  t.check('doctor list down → a request is sent, worded as not yet confirmed', /Request sent|received/i.test(r.heading ?? ''), r);
  await ctx.close();
}
/** Enquiry mode asks for a preferred day/time instead of live slots. */
async function walkEnquiry(page, name) {
  try {
    await (await page.waitForSelector('[role=dialog] [role=listbox] [role=option]:nth-child(2)', { timeout: 20000 })).click();
    await page.waitForSelector('[role=dialog] [role=radiogroup] [role=radio]', { timeout: 20000 });
    await page.click('[role=dialog] [role=radiogroup] [role=radio]');
    await click(page, 'Continue');
    await page.waitForSelector('#bk-name');
    await wait(400);
    await page.type('#bk-name', 'Test Patient');
    await page.type('#bk-phone', `90000114${seq++}`);
    await page.type('#bk-email', `e2e-${name}@example.com`);
    await page.click('[role=dialog] input[type=checkbox]');
    await page.click('[role=dialog] button[type=submit]');
    await page.waitForSelector('[role=dialog] ::-p-text(Request sent)', { timeout: 20000 });
    await shot(page, `${name}-result`);
    return { heading: await text(page, '[role=dialog]') };
  } catch (e) {
    await shot(page, `${name}-FAILED`);
    return { error: String(e).slice(0, 300) };
  }
}

// 7) Booking system unreachable: never a fake success.
{
  const { ctx, page } = await fresh();
  await page.setRequestInterception(true);
  const apiHost = new URL(api).host;
  page.on('request', (rq) => (/\/api\/clinicflow\//.test(rq.url()) || new URL(rq.url()).host === apiHost ? rq.abort() : rq.continue()));
  await page.goto(`${base}/book?problem=toothache`, { waitUntil: 'load' });
  await wait(4000);
  const body = await text(page, 'main');
  if (whatsappApproved) t.check('API down → WhatsApp hand-off, never "confirmed"', /WhatsApp/i.test(body) && !/is confirmed/i.test(body), body.slice(0, 300));
  else {
    const call = phoneApproved && !!(await page.$('main a[href^="tel:"]'));
    t.check('API down (WhatsApp unconfirmed) → "not available" with a Call link, nothing sent', /not available/i.test(body) && call && !/is confirmed|Request sent/i.test(body), body.slice(0, 300));
  }
  await shot(page, '7-api-down');
  await ctx.close();
}

await browser.close();
t.finish('booking end-to-end (mock API)', `${out}/results.json`);
