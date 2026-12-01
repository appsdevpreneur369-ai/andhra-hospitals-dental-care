# Editing the website

All text, colours, hours, phone numbers and image paths live in `/content`; components hold none of them. A bad value
(an unknown doctor id, a time like `25:00`, a half-filled address) **fails the build and names the file and field**.

After any edit: `npm run check`. After changing colours, logo, titles, the address or a photo: also `npm run brand`
(icons and share images). After changing clinic, doctor, hours or treatment data: `npm run tenant`.

## Approved vs placeholder

Records carry `"status": "approved" | "placeholder"`. On local and staging builds
(`NEXT_PUBLIC_SHOW_PLACEHOLDER_BADGES=true`) placeholders show a **Draft** badge. A placeholder contact never becomes
a link and a placeholder address is never shown or guessed.

## One-edit swaps (things the clinic still has to send)

| What arrives | Edit | What switches on |
| --- | --- | --- |
| **Address** | `content/clinic.json` → `address`: `doorNumber`, `street`, `landmark`, `locality`, `city`, `postalCode`, then `status: approved` | Address in header, footer and contact page; "in <city>" in page titles and the home H1; `PostalAddress` structured data; map and Directions buttons. Then `npm run brand` (share images carry the town) and `npm run tenant`. |
| **Google Maps listing** | `clinic.json` → `maps.shareUrl` (Maps → Share → copy link), `maps.embedUrl`, `maps.geo` `{lat,lng}`, `status: approved` | Exact pin, `hasMap` and `GeoCoordinates`. |
| **WhatsApp number** | `clinic.json` → `whatsapp.e164` / `display`, `status: approved` | WhatsApp buttons everywhere and the WhatsApp booking fallback. |
| **Email** | `clinic.json` → `email` `{ "status": "approved", "value": "…" }` | Mail links and structured data. |
| **Google review link** | `clinic.json` → `googleReview.writeReviewUrl` = `https://search.google.com/local/writereview?placeid=<PLACE_ID>` or `https://g.page/r/<code>/review`, `status: approved` | "Write a review" button; the Review Booster link (`npm run tenant`, then onboarding or Clinic Admin → Settings). |
| **Google reviews on the site** | Add `clinic.json` → `google`: `{ "status": "approved", "rating": null, "reviewCount": <n>, "checkedOn": "YYYY-MM-DD", "url": "https://maps.google.com/?cid=…", "placeId": "…", "reviews": [] }` and set `GOOGLE_PLACES_API_KEY` on the Cloud Run service | Reviews section and hero badge, refreshed daily. Never copy review text into the repo. |
| **Social profiles** | `content/social.json` → each `url` | Footer icons and `sameAs`. |
| **Doctor registration number** | `content/doctors.json` → `registrationNumber` | Shown on the profile; sent to ClinicFlow. |
| **Doctor photo** | Add the original to `images/`, add an entry in `scripts/prepare-photos.mjs`, run `npm run photos`, add it to `content/images.json`, set the doctor's `photo` | Replaces the initials. Never stock photos of people. |
| **Doctor's visiting days** | `doctors.json` → `consultation` + `consultationStatus: approved`; set the same schedule in ClinicFlow | Profile shows days; booking offers the right dates. |
| **Original logo file** | Replace `public/brand/logo.svg` (or point `images.json` → `logo.source.src` at it), `npm run brand` | Header, footer, icons, share images. |

## Which file do I edit?

| I want to change… | File |
| --- | --- |
| Phone, address, hours | `content/clinic.json` |
| Plan, volume band, Branded add-on | `content/plan.json` (the site only promises what the plan includes) |
| Colours / fonts | `content/brand.json` (fonts registered in `src/lib/theme.ts`); then `npm run contrast` |
| Specialists | `content/doctors.json` |
| Treatment pages | `content/services.json` (visit counts say "usually"; never prices) |
| "What is bothering you?" chips | `content/routing.json` |
| Home / About / FAQs / Emergency | `home.json`, `about.json`, `faqs.json`, `emergency.json` |
| Health guides | `content/education/<slug>.md` (set `reviewStatus: reviewed` after the dentist checks it; `related` = treatment slug) |
| Legal pages | `content/legal/*.md` (`draft: false` after legal review) |
| Page titles / descriptions | `content/pages.json` — `{{inCity}}` fills in the town; tests keep titles ≤ 60 and descriptions ≤ 160 |
| Menus | `content/navigation.json` |
| Booking popup and messages | `content/booking.json`, see `docs/BOOKING.md` |
| Photos | originals in `images/` (git-ignored), crop and blur rules in `scripts/prepare-photos.mjs` |

`{{tokens}}` available in copy: `{{city}}`, `{{inCity}}`, `{{area}}`, `{{address}}`, `{{findUs}}`, `{{phone}}`,
`{{hoursSummary}}`, `{{hoursShort}}`, `{{doctorCount}}`, `{{doctorCountLower}}`, `{{categoryCount}}`.

## Copy rules

- Original text only: `npm run originality` fails on any 9-word run shared with the other clinic sites.
- No prices, patient counts, ratings, years of experience or awards unless the clinic supplies them.
- No "painless", "guaranteed" or "best" claims. Do not use gendered pronouns for a doctor.
