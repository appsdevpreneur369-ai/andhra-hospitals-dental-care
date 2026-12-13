# CLAUDE.md — Andhra Hospitals Dental Care website (AHDC)

Public website for **Andhra Hospitals Dental Care** (owner and lead dentist Dr. K. Mounika, "Your smile, our priority"), on
ClinicFlow247 **Clinic Complete**. Project code **AHDC**, ClinicFlow slug `andhra-hospitals-dental-care`.
Repo: https://github.com/appsdevpreneur369-ai/andhra-hospitals-dental-care (**public**), branch `main`.

**Delivery model: website + core tenant** (as for the other clinic sites). This repo is the public site plus the
generated tenant file `tenant/andhra-dental.json`. Roles and workflows come from ClinicFlow core.
**Never fork core**; `D:\ClinicFlow`, `D:\AISHWARYA`, `D:\SPDC`, `D:\DR-SINDHU`, `D:\SMSDC` are **read-only** from here.

## Owner decisions (11 Dec 2026)

- **Dr. K. Mounika is the main doctor and clinic owner.** She is the only doctor on the site: **never show consultants**
  (no names, specialities, team section or team-board photo). This replaces the four-specialist notes further down.
- All content is approved by the doctor: **no "Draft" labels**.
- Booking messages say "Your appointment at <clinic name> is confirmed" and **never name a doctor**. The website does
  this; ClinicFlow core's SMS, WhatsApp and e-mail still name the doctor (parked, needs a core change).

## Hard rules

- **Production only after the owner's explicit approval.** Staging first, always.
- **Ask first** before anything that changes shared ClinicFlow services (onboarding, CORS, env vars, demo data), and
  check no other session is deploying core (`gcloud builds list --ongoing`).
- **Never invent** address, phone, email, WhatsApp, registration numbers, experience, reviews, ratings, prices or
  patient counts. Missing = `status: placeholder` (hidden or neutral on the site).
- **No stock photos of people** as doctors or patients. Initials until real photos arrive.
- **The repo is public:** never commit `images/` (originals), `credentials/`, `*.local.*`, logins or personal e-mails.
- **The site only promises what the plan includes** (`src/lib/plan-matrix.mjs`).
- **Booking never fakes success.**
- Push only when `npm run check` and `npm run qa` pass.

## The request (owner, 1 Dec 2026)

1. A website for Andhra Dental, better than the Aishwarya Clinic site (`D:\AISHWARYA`), with all its features
   (Andhra Dental is on Clinic Complete).
2. Photos supplied in `images/`.
3. Record all tasks here, and the owner's pending items in `PENDING_TASKS_DEVELOPER.md`.
4. 100% SEO (Google's standards and score metrics) and 100% responsive.
5. Check in to the GitHub repo once everything passes.
6. Deploy to **staging** first and report; wait for approval before production. The clinic will share its domain.

## Task log

| # | Task | Status |
| --- | --- | --- |
| 1 | Study the Aishwarya codebase, ClinicFlow's Clinic Complete definition and all 35 photos | Done 1 Dec |
| 2 | Build on Next.js 16 / React 19 (newer than the reference site's base); `npm audit --omit=dev` clean | Done 1 Dec |
| 3 | Prepare photos for the web: crop, brighten, blur certificates, number plates, payment QR, political sticker | Done 1 Dec |
| 4 | Redraw the logo as SVG; icons, favicon, manifest and a share image per page | Done 1 Dec (replace with the original artwork when received) |
| 5 | Content: 4 specialists, 9 treatment pages, 6 health guides, FAQs, emergency, legal drafts | Done 1 Dec (clinical + legal review pending) |
| 6 | New design system and all pages | Done 1 Dec |
| 7 | New features: interactive 32-tooth chart, treatment journey tabs, concern picker, skip-doctor-step booking, tooth number carried into the booking | Done 1 Dec |
| 8 | Aishwarya features carried over: booking popup + fallbacks, next free slot, open-now status, Google reviews, WhatsApp message mock-up, clinic tour, gallery lightbox, emergency page, patient portal links, tenant file, staging setup script | Done 1 Dec |
| 9 | Clinic Complete plan gating, "Powered by ClinicFlow247" footer credit | Done 1 Dec |
| 10 | SEO: titles/descriptions, canonical, Open Graph, JSON-LD, sitemap with images, robots, breadcrumbs, internal links, security headers, address-aware local SEO | Done 1 Dec |
| 11 | Tests: unit, contrast, originality, SEO audit, accessibility, responsive, booking end-to-end, Lighthouse | See "Quality results" |
| 12 | Push to GitHub | Done 1 Dec (`main`) |
| 13 | Deploy to staging, smoke test, report | Done 1 Dec |
| 14 | Connect booking on staging (onboard clinic, CORS) | **Waiting for the owner's yes** |
| 15 | Production + domain mapping | **Waiting for approval and the domain** |

## Facts and their sources (photos supplied 1 Dec 2026)

- Signboard: name "Andhra Hospitals Dental Care"; Mon–Sat 10:00 AM–8:30 PM; phone 8886417272; Dr. K. Mounika, BDS, MDS,
  Root Canal Specialist.
- "Our Team" board: Dr. K. Mounika (Endodontist), Dr. P. Raja Satish (Oral & Maxillofacial Surgeon),
  Dr. K. Jyothsna (Orthodontist), Dr. N. Sushmitha (Prosthodontist), all MDS.
- Banner: braces, aligners, root canal, dental implants, extractions; "Your Smile Our Priority", "Complete dental care
  under one roof". Waiting-room leaflets: whitening, crowns & bridges and more.
- Waiting-room wall: tooth chart in Universal numbering (basis of the interactive chart).
- **Not visible anywhere (so not published):** address and town, WhatsApp, e-mail, Google listing, Instagram handle
  (QR codes in the photos are too small to decode), registration numbers, experience, visiting days, fees.
- Assumed and marked: Sunday closed (signboard says Mon–Sat); 20-minute slots; Dr. Mounika receives "not sure" bookings.
- Pages for dentures, whitening and check-ups are marked placeholder until the clinic confirms them.

## Stack and design

Next.js 16 App Router (static pages), React 19, TypeScript strict, Tailwind 3, next/font (**Fraunces** headings,
**Figtree** body), zod, vitest, lucide-react plus hand-drawn dental icons.

Palette from the clinic's own materials (`content/brand.json`): deep teal `#0D6663` (banner), crimson `#B4153F`
(signboard, booking buttons), marigold `#F2A63B` (logo sunburst), sage (reception wall), warm ivory. Signature shapes:
dental-arch photo frames, the logo sunburst, pill buttons. Header height is fixed (76 px); scrolling only adds a shadow.

Notable choices:
- Pages are static. Live Google reviews come from `/api/google-reviews` in the browser, so the Places API call runs
  while Cloud Run gives CPU (Aishwarya's finding: background refresh times out).
- Images are pre-generated WebP variants; no runtime resizing.
- One address switch: `clinic.json → address` approved turns on address, map, town in titles and `PostalAddress`.
- No `aggregateRating` structured data (Google disallows self-serving review markup).

## Commands

| Command | What |
| --- | --- |
| `npm run dev` / `npm run build && npm start` | Development / production |
| `npm run check` | lint + typecheck + unit tests + contrast + originality + build |
| `npm run qa` | Browser suites on a local production-like build with a mock booking API: SEO, accessibility, responsive, booking, Lighthouse. `QA_SKIP=lighthouse`, `QA_NO_BUILD=1` |
| `npm run golive` | Blockers and warnings before production |
| `npm run photos` / `npm run brand` | Web photos from `images/` / logo, icons, share images |
| `npm run tenant` | Regenerate the ClinicFlow tenant file |
| `node scripts/qa/smoke.mjs <url> [--production]` | Post-deploy checks (read-only) |

On this machine use `NEXT_BUILD_CPUS=2` for builds if memory is short. In Git Bash prefix scripts that take `/paths`
with `MSYS_NO_PATHCONV=1`.

## Quality results

Last complete passes (1 Dec 2026, local production-like build, mock booking API):

| Suite | Result |
| --- | --- |
| `npm run check` (lint, types, 71 unit tests, contrast, originality, build) | Pass on the final code |
| SEO audit (34 pages + site-wide) | 42/42 |
| Accessibility (axe, 85 checks, keyboard, reduced motion) | 85/85 |
| Responsive (35 pages x 9 widths, 320-1920 px) | 35/35 |
| Booking end to end (mock API) | 16/16 |
| Lighthouse | SEO 100, Accessibility 100, Best practices 100 on every page; desktop Performance 100; mobile Performance 85-96 |

**Not re-run after the last three small edits** (content-visibility on home sections, Lighthouse median-of-3,
notes shown on staging only) because the machine ran out of memory: re-run `npm run qa` in batches
(`QA_SKIP=...`). Mobile LCP in the lab is 2.8-3.8 s (simulated slow 4G, 4x CPU); with real browser throttling it was
1.8-2.0 s. Measure the live domain after go-live. Staging scores SEO 69 by design (noindex).
Tried and dropped: Next `inlineCss` (tripled HTML size, no gain).

## Deployments

Commands and real values: `docs/DEPLOYMENT.md` and `docs/DEPLOYMENT.local.md` (private).

| Date | Environment | Commit | Revision | Notes |
| --- | --- | --- | --- | --- |
| 2026-12-01 | Staging | `e23ec57` | `ahdc-frontend-staging-00001-fdj` | First deploy. Smoke test 11/11. Booking not connected yet (clinic not onboarded). First build failed because an ignore rule matched `public/images`; fixed. |
| 2026-12-11 | Staging | uncommitted (image tag `cb69346-doctor1`) | `ahdc-frontend-staging-00003-mf2` | Only Dr. Mounika (photo spotlight), consultants and team board removed, no Draft labels, confirmation names the clinic. Smoke 12/12; check, SEO, accessibility, responsive, booking pass; Lighthouse not re-run. |
| 2026-12-12 | **Production** | `5acf3a0` | `ahdc-frontend-00001-tn2` | Owner asked for production on andhrahospitalsdental.com. Firebase Hosting site `andhrahospitalsdental` rewrites to Cloud Run; Hostinger DNS A `@` 199.36.158.100 (was parking 2.57.91.91), TXT `hosting-site=`, CNAME `www`. HTTPS live on the domain 13 Dec, smoke 13/13; www and http redirect to the apex. Booking not connected: clinic not onboarded on production, CORS not yet added. |

## Core (ClinicFlow) behaviour this site relies on (read-only check, 1 Dec 2026)

- Clinic Complete = bundle `CLINIC_COMPLETE` (WEBSITE + BOOKING_REMINDERS + REVIEW_BOOSTER), assigned by a super admin
  with `PUT /clinics/{id}/entitlements`; the importer only sets the legacy `plan` field.
- New clinics start PENDING; a super admin sets ACTIVE. The dental suite is a per-clinic feature switch.
- The Review Booster sends nothing until `googleReviewLink` is set.
- Guest booking needs the site origin in the API's CORS list.
