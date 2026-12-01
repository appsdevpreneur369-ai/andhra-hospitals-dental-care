# CLAUDE.md — Andhra Hospitals Dental Care website (AHDC)

Public website for **Andhra Hospitals Dental Care** (four MDS specialists, "Your smile, our priority"), on
ClinicFlow247 **Clinic Complete**. Project code **AHDC**, ClinicFlow slug `andhra-hospitals-dental-care`.
Repo: https://github.com/appsdevpreneur369-ai/andhra-hospitals-dental-care (**public**), branch `main`.

**Delivery model: website + core tenant** (as for the other clinic sites). This repo is the public site plus the
generated tenant file `tenant/andhra-dental.json`. Roles and workflows come from ClinicFlow core.
**Never fork core**; `D:\ClinicFlow`, `D:\AISHWARYA`, `D:\SPDC`, `D:\DR-SINDHU`, `D:\SMSDC` are **read-only** from here.

## Hard rules

- **Production only after the owner's explicit approval.** Staging first, always.
- **Ask first** before anything that changes shared ClinicFlow services (onboarding, CORS, env vars, demo data), and
  check no other session is deploying core (`gcloud builds list --ongoing`).
- **Never invent** address, phone, email, WhatsApp, registration numbers, experience, reviews, ratings, prices or
  patient counts. Missing = `status: placeholder` (Draft badge on staging, hidden or neutral on the live site).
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
| 12 | Push to GitHub | See "Quality results" |
| 13 | Deploy to staging, smoke test, report | See "Deployments" |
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

(filled after the final run)

## Deployments

Commands and real values: `docs/DEPLOYMENT.md` and `docs/DEPLOYMENT.local.md` (private).

| Date | Environment | Commit | Revision | Notes |
| --- | --- | --- | --- | --- |

## Core (ClinicFlow) behaviour this site relies on (read-only check, 1 Dec 2026)

- Clinic Complete = bundle `CLINIC_COMPLETE` (WEBSITE + BOOKING_REMINDERS + REVIEW_BOOSTER), assigned by a super admin
  with `PUT /clinics/{id}/entitlements`; the importer only sets the legacy `plan` field.
- New clinics start PENDING; a super admin sets ACTIVE. The dental suite is a per-clinic feature switch.
- The Review Booster sends nothing until `googleReviewLink` is set.
- Guest booking needs the site origin in the API's CORS list.
