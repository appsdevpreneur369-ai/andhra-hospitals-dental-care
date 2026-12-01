# Andhra Hospitals Dental Care public website: multi-stage, Node 22 alpine, Next.js standalone output, non-root, port 3000.

# ── Stage 1: Dependencies ────────────────────────────────────────────────────
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# npm install (not ci): the lockfile is written by a newer local npm. Browser test tools need no browser download.
RUN npm install --no-audit --no-fund

# ── Stage 2: Build ───────────────────────────────────────────────────────────
FROM node:22-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Public, build-time settings (inlined into the client bundle). No secrets here.
ARG NEXT_PUBLIC_SITE_ENV=production
ARG NEXT_PUBLIC_SITE_URL=
ARG NEXT_PUBLIC_SHOW_PLACEHOLDER_BADGES=false
ARG NEXT_PUBLIC_NOINDEX=false
# ClinicFlow247 API for the booking popup. Empty = content/booking.json (empty today → no live booking).
ARG NEXT_PUBLIC_CLINICFLOW_API_URL=
ARG NEXT_PUBLIC_CLINICFLOW_CLINIC_SLUG=
ARG NEXT_PUBLIC_CLINICFLOW_CLINIC_ID=
# Staging only: shows "use code …" on the OTP step while SMS is in dry-run. Never set for production.
ARG NEXT_PUBLIC_BOOKING_OTP_HINT=
# ClinicFlow247 portal (sign-in/register links + redirects). Empty = content/portal.json (production portal).
ARG NEXT_PUBLIC_PORTAL_BASE_URL=
# Google Search Console ownership tag (production only).
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=
ENV NEXT_PUBLIC_SITE_ENV=$NEXT_PUBLIC_SITE_ENV
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SHOW_PLACEHOLDER_BADGES=$NEXT_PUBLIC_SHOW_PLACEHOLDER_BADGES
ENV NEXT_PUBLIC_NOINDEX=$NEXT_PUBLIC_NOINDEX
ENV NEXT_PUBLIC_CLINICFLOW_API_URL=$NEXT_PUBLIC_CLINICFLOW_API_URL
ENV NEXT_PUBLIC_CLINICFLOW_CLINIC_SLUG=$NEXT_PUBLIC_CLINICFLOW_CLINIC_SLUG
ENV NEXT_PUBLIC_CLINICFLOW_CLINIC_ID=$NEXT_PUBLIC_CLINICFLOW_CLINIC_ID
ENV NEXT_PUBLIC_BOOKING_OTP_HINT=$NEXT_PUBLIC_BOOKING_OTP_HINT
ENV NEXT_PUBLIC_PORTAL_BASE_URL=$NEXT_PUBLIC_PORTAL_BASE_URL
ENV NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=$NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
ENV NEXT_TELEMETRY_DISABLED=1

# `prebuild` generates the WebP image variants (scripts/build-image-variants.mjs), then `next build`.
RUN npm run build

# ── Stage 3: Runtime ─────────────────────────────────────────────────────────
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV NEXT_TELEMETRY_DISABLED=1

# Non-root user
RUN addgroup -S ahdc && adduser -S ahdc -G ahdc

# Standalone server + static assets + public files (incl. generated image variants) + content (Markdown loader).
COPY --from=builder --chown=ahdc:ahdc /app/.next/standalone ./
COPY --from=builder --chown=ahdc:ahdc /app/.next/static ./.next/static
COPY --from=builder --chown=ahdc:ahdc /app/public ./public
COPY --from=builder --chown=ahdc:ahdc /app/content ./content

USER ahdc

EXPOSE 3000

CMD ["node", "server.js"]
