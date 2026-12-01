# Booking

Every **Book** button (header, hero, concern tiles, tooth chart, specialist cards, treatment pages, the phone dock)
opens the same popup. `/book` shows the same wizard inline and accepts deep links: `/book?problem=toothache`,
`/book?treatment=root-canal-treatment`, `/book?doctor=dr-k-jyothsna`.

**Flow:** concern → (doctor) → day → time → your details → SMS code (OTP) → confirmation.

- The **doctor step only appears when there is a real choice** (for example "missing tooth": prosthodontist or oral
  surgeon). When one specialist covers the concern, the day step opens directly and names that specialist.
- From the **tooth chart** the booking note carries the tooth, e.g. `Website booking — Toothache or pain with hot and
  cold (tooth 3, FDI 16)`.

**Auto popup** (`booking.json → popup`): once per browsing session after 25 s, desktop only, never on `/book`,
`/contact`, `/tooth-chart`, legal pages or `/emergency`, never again after it is closed or used.

## Modes and automatic fallback

The site checks health on opening and falls back in this order. It **never shows a success the API did not return**.

| Mode | What happens | Needs |
| --- | --- | --- |
| `clinicflow` | Live slots, SMS code, a real appointment (`POST /appointments/guest-book`) and the status the API returned. | API URL + clinic slug, clinic ACTIVE, doctors matched, this site's origin in the API's CORS list |
| `enquiry` | Sends a lead (`POST /clinics/public/{slug}/leads`), worded as "not a confirmed appointment yet". | API reachable |
| `whatsapp` | Opens a pre-filled `wa.me` message. | An **approved** WhatsApp number |
| *(unavailable)* | "Online booking is not available right now … Nothing has been sent" + Call. | — |

**Today:** the clinic is not onboarded on ClinicFlow247 and the WhatsApp number is unconfirmed, so a deployed site
shows the last row (Call). See `PENDING_TASKS_DEVELOPER.md`.

## What Clinic Complete sends (ClinicFlow, not this repo)

Booking confirmation and visit reminder on WhatsApp (SMS fallback), then the Review Booster's three steps after the
visit: thank-you, Google review request, one reminder. The review request needs the clinic's Google review link.
750 messages a month in the Small band.

## Build-time settings

```
NEXT_PUBLIC_CLINICFLOW_API_URL=<api>/api/v1
NEXT_PUBLIC_CLINICFLOW_CLINIC_SLUG=andhra-hospitals-dental-care
NEXT_PUBLIC_BOOKING_OTP_HINT=123456          # local/staging only, while SMS is in dry-run
NEXT_PUBLIC_PORTAL_BASE_URL=<portal origin>
```

## Architecture

- `src/lib/booking/services.ts`: `ClinicFlow…`, `Enquiry…`, `WhatsApp…BookingService` + `resolveBookingService`.
- `src/lib/booking/api.ts`: response schemas and error mapping (rate limit, slot taken, bad code, email in use).
- `src/app/api/clinicflow/[...path]`: same-origin, allow-listed, read-only GET proxy. POSTs go straight from the
  visitor's browser because ClinicFlow rate-limits guest booking per IP.
- The chosen slot is re-checked uncached just before booking.

## Testing

- `npm test`: fallback order, health checks with a stubbed network, honest failures, popup rules, validation, routing.
- `npm run qa` (suite `e2e`): real browser against a local build and `scripts/qa/mock-api.mjs`, a stand-in that
  follows the same request shapes. **It does not prove the real API accepts a booking**; that is the staging test in
  `PENDING_TASKS_DEVELOPER.md`, after onboarding.
