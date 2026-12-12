# Deployment

Google Cloud Run, same pattern as the other ClinicFlow247 clinic sites: Cloud Build makes the image, Artifact Registry
stores it, `gcloud run deploy` releases it. **This repository is public**, so project ids and URLs are not written
here; the real values are in `docs/DEPLOYMENT.local.md` (git-ignored) on the owner's machine.

**Rules:** staging first. **Production only after the account owner's explicit approval.** Never touch other services,
the ClinicFlow load balancer, certificates or DNS while deploying this site.

## Staging

| Item | Value |
| --- | --- |
| Service | `ahdc-frontend-staging`, 256 MiB, 1 CPU, min 0 / max 2 instances, public, port 3000 |
| Image | `<region>-docker.pkg.dev/<project>/<repository>/ahdc-frontend:<git sha>` |
| Indexing | Blocked three ways (`robots.txt`, meta robots, `X-Robots-Tag`) |
| Draft badges | None (removed 11 Dec 2026) |

```bash
npm run check && npm run qa                      # must pass
git push                                         # deploy what is committed
gcloud builds submit --project <project> --region asia-south1 --config cloudbuild.staging.yaml \
  --substitutions _TAG=$(git rev-parse --short HEAD),_SITE_URL=<staging site>,_API_URL=<staging api>/api/v1,_PORTAL_URL=<staging portal> .
gcloud run deploy ahdc-frontend-staging --project <project> --region asia-south1 \
  --image <image>:<git sha> --port 3000 --memory 256Mi --cpu 1 --min-instances 0 --max-instances 2 --allow-unauthenticated
node scripts/qa/smoke.mjs <staging site>         # post-deploy checks
```

**Rollback:** `gcloud run services update-traffic ahdc-frontend-staging --to-revisions <previous revision>=100 …`

## Connecting booking on staging (separate approval)

1. Onboard the clinic: `python scripts/staging/setup-staging.py --base-url … --importer … --admin-email …`
2. Add the site origin to the staging API's CORS list **keeping every existing origin**
   (`gcloud run services update <api service> --update-env-vars …`).
3. Test a booking on the staging site (OTP `123456` while SMS is in dry-run).

No rebuild is needed: the staging image already points at the staging API.

## Production (after approval)

1. `NEXT_PUBLIC_SITE_URL=https://<domain> npm run golive` must report no blockers.
2. Build with a production config (a copy of the staging YAML with `NEXT_PUBLIC_SITE_ENV=production`,
   `NEXT_PUBLIC_NOINDEX=false`, badges off, **no** OTP hint, production API and portal, the domain as
   `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`).
3. Deploy `ahdc-frontend` with min instances 1 (no cold starts for patients and Googlebot).
4. Map the domain (below), then `node scripts/qa/smoke.mjs https://<domain> --production`.

### Mapping the clinic's domain

Cloud Run's built-in domain mapping is not offered in `asia-south1`, and a `*.run.app` address only answers its own
name, so a plain CNAME does not work. Options:

| Option | Cost | Notes |
| --- | --- | --- |
| **Cloudflare + small Worker (recommended)** | Free plan | The pattern ClinicFlow already uses for own domains (`clinicflow-frontend/docs/CUSTOM_DOMAINS.md`). The clinic changes nameservers; a Worker forwards to the Cloud Run service; `www` redirects to the bare domain. |
| Global HTTPS load balancer + serverless NEG | Monthly fee | Google-managed certificate, A record at the registrar. Use a separate load balancer, not ClinicFlow's. |
| Firebase Hosting rewrite to Cloud Run | Free tier | A/TXT records at the registrar. |

**Before changing nameservers:** if the domain already has email (MX records), copy every existing DNS record first.

Needed from the clinic: the domain name, the registrar it was bought from, and either registrar access or someone who
can change nameservers / DNS records when asked.
