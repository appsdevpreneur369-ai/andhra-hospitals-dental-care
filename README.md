# Andhra Hospitals Dental Care: website

Public website for Andhra Hospitals Dental Care (four MDS specialists under one roof), on ClinicFlow247
**Clinic Complete**: website, online booking with WhatsApp reminders and the Google Review Booster.

Next.js 16 (App Router), TypeScript, Tailwind. All content lives in `/content` (validated at build time), pages are
statically generated, booking talks to the ClinicFlow247 API with honest fallbacks.

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # lint, types, unit tests, contrast, originality, build
npm run qa           # browser suites: SEO, accessibility, responsive, booking, Lighthouse
npm run golive       # what still blocks production
```

| Read | For |
| --- | --- |
| `CLAUDE.md` | Project rules, facts and their sources, task log, deployments |
| `PENDING_TASKS_DEVELOPER.md` | What is waiting on you: testing, approvals, clinic details |
| `docs/EDITING.md` | Changing content and the one-edit swaps |
| `docs/BOOKING.md` | Booking flow and fallbacks |
| `docs/DEPLOYMENT.md` | Staging, production and domain mapping |

The browser suites need Google Chrome (set `CHROME_PATH` if it is not in the default Windows location). The original
clinic photos (`images/`) are deliberately not in this repository; the web-ready copies are in `public/images/photos`.
