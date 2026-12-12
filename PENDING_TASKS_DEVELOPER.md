# Pending tasks (yours): Andhra Hospitals Dental Care

Updated 11 Dec 2026. Tick items as you go. "One-edit swap" steps for every clinic detail: `docs/EDITING.md`.

## 1. Test staging and approve (or send changes)

Staging address: in `docs/DEPLOYMENT.local.md` (kept out of the public repo). All content is approved by the doctor (11 Dec);
search engines are blocked on purpose.

- [ ] **Phone (Android Chrome and, if possible, iPhone Safari):** home page, menu opens and closes, bottom bar
      "Book a visit" and Call work, nothing scrolls sideways.
- [ ] **Laptop:** all menu pages; header stays steady while scrolling.
- [ ] **Tooth chart** (home and `/tooth-chart`): tap several teeth; name and numbers are right; a concern opens booking.
- [ ] **Treatment tabs** on the home page; every treatment page.
- [ ] **Gallery:** filters and enlarged photos. Check every photo is one you are happy to publish.
- [ ] **Our Doctor:** Dr. Mounika's photo, name, qualification and title ("Clinic Owner & Lead Dentist") are right.
- [ ] **Call links** dial +91 88864 17272.
- [ ] **Booking:** until section 2 is done, staging shows "Online booking is not available right now" with a Call
      button. That is expected.
- [ ] **Patient sign in / Register** open the staging ClinicFlow portal (they work only after onboarding).
- [ ] Reply **"approved for production"**, or send the change list.

### After booking is connected (section 2)

- [ ] Book from the home popup with your own mobile (OTP `123456` on staging) → "Your appointment at Andhra Hospitals Dental Care is confirmed".
- [ ] The appointment appears in the clinic admin with the right doctor and the note (tooth number if used).
- [ ] Book the same time again → "that time was just taken".
- [ ] WhatsApp confirmation, reminder, thank-you and review request (needs WhatsApp switched on for staging, your call).
- [ ] Digital prescription for a test visit.

## 2. Your approvals needed (nothing below has been done)

- [ ] **Onboard the clinic on ClinicFlow staging** (`scripts/staging/setup-staging.py`). Needs your super admin login
      and `credentials/tenant-logins.local.json` with one real e-mail for the admin and each of the 4 doctors.
- [ ] **Add the staging site to the staging API's CORS list** (keeps every existing origin).
- [ ] **Google Places API key** for this site (paid SKU, about one call a day) once the Place ID is known.
- [ ] **Production deploy** and **domain mapping** (section 4).

## 3. Collect from the clinic

| Priority | Item | Why it matters |
| --- | --- | --- |
| **Blocker** | Full address with area, town and PIN | Local SEO, map, directions, structured data, page titles |
| **Blocker** | Google Maps share link and pin (or their Google Business Profile) | "Near me" searches, directions |
| High | Google review link (scan the QR on the reception desk) | The Review Booster sends nothing without it |
| High | WhatsApp number (is 8886417272 on WhatsApp?) | WhatsApp buttons and booking fallback |
| High | Original logo file (vector or large PNG) | The site uses a redraw from the banner photo |
| High | Each specialist's visiting days and hours, appointment length | Booking currently assumes all four, Mon–Sat, 20 minutes |
| High | Sunday: closed? After-hours emergency cover? | Shown as closed; only printed hours are promised |
| Low | Anything missing from the treatment list (e.g. gum treatment, fillings, X-ray) | Dentures, whitening and check-ups were approved on 11 Dec |
| Medium | Dr. Mounika's registration number and years of experience | Trust and Google's health-content standards |
| Medium | Clinic e-mail, Instagram/Facebook/YouTube links | Contact options and `sameAs` |
| Medium | A dentist reviews the 6 health guides and the treatment pages | Mark `reviewStatus: reviewed` |
| Medium | Clinic's lawyer reviews privacy, terms, disclaimer, cookies; name a grievance contact | Approved by the doctor on 11 Dec; a legal check is still advisable |
| Low | Higher-resolution photos, a team photo, a short clinic video | Sharper hero and gallery |
| Check | Relationship to "Andhra Hospitals": permission to use the name and logo on the web | Avoids a brand complaint later |

## 4. Production and domain (after your approval)

- [ ] Get the **domain name**, the registrar, and access (or someone to change nameservers/DNS).
- [ ] Ask whether the domain already has **e-mail**; if yes, copy the DNS records before any change.
- [ ] Choose the mapping option in `docs/DEPLOYMENT.md` (Cloudflare recommended).
- [ ] Onboard the clinic on ClinicFlow **production**, assign Clinic Complete, set `content/portal.json` to approved.
- [ ] `NEXT_PUBLIC_SITE_URL=https://<domain> npm run golive` shows no blockers.

## 5. Ranking on Google (after go-live; the site alone cannot do this)

- [ ] Create or claim the **Google Business Profile** (same name, address, phone and hours as the site); add the photos.
- [ ] **Google Search Console:** verify the domain (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`), submit `/sitemap.xml`,
      request indexing of the home page.
- [ ] Same name, address and phone on Justdial, Practo and social profiles.
- [ ] Switch on the Review Booster and reply to reviews.
- [ ] Run **PageSpeed Insights** on the live domain; check Core Web Vitals in Search Console after about 28 days of
      real visits (field data does not exist before that).
- [ ] Optional: analytics (needs a cookie notice and a privacy policy update), Telugu pages.

## 6. Account and business

- [ ] **The GitHub repository is public.** Make it private unless you want it public. Original photos, logins and
      deployment values are not in it.
- [ ] Confirm the **appointments-a-month band** (set to Small, up to 100) in `content/plan.json`.
- [ ] **Branded add-on** (₹500/month) not assumed: the footer shows "Powered by ClinicFlow247" and the patient portal
      carries ClinicFlow branding.
- [ ] **Own-domain billing:** the clinic bought its own domain; decide whether the ₹1,199/year own-domain add-on
      applies (it covers ClinicFlow-hosted pages; this website is its own deployment).
