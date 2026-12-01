import fs from 'node:fs';
import { IMAGE_WIDTHS } from './src/lib/image-widths.mjs';
import { buildRedirects } from './src/lib/site-redirects.mjs';

const readJson = (f) => JSON.parse(fs.readFileSync(new URL(`./content/${f}`, import.meta.url), 'utf8'));
const env = process.env.NEXT_PUBLIC_SITE_ENV || 'development';
const noindex = env !== 'production' || process.env.NEXT_PUBLIC_NOINDEX === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Separate build folders for test variants (e.g. NEXT_DIST_DIR=.next-e2e); default .next.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  reactStrictMode: true,
  // Optional cap on static-generation workers for low-memory machines (e.g. NEXT_BUILD_CPUS=1 locally). Unset = Next default.
  ...(process.env.NEXT_BUILD_CPUS ? { experimental: { cpus: Number(process.env.NEXT_BUILD_CPUS) } } : {}),
  // No runtime image resizing: WebP variants are pre-generated at build (scripts/build-image-variants.mjs) and served
  // by a custom loader, so Cloud Run never spends CPU (or memory) on image optimisation.
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: IMAGE_WIDTHS.filter((w) => w >= 640),
    imageSizes: IMAGE_WIDTHS.filter((w) => w < 640),
  },
  async redirects() {
    return buildRedirects({ portal: readJson('portal.json'), plan: readJson('plan.json').plan, doctors: readJson('doctors.json').doctors });
  },
  async headers() {
    const security = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
      // Only what the site really loads: itself, the booking API (any https origin, set per deployment) and Google Maps
      // frames. 'unsafe-inline' is required by Next.js's inline bootstrap scripts on statically generated pages.
      {
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'",
          "base-uri 'self'",
          "object-src 'none'",
          "frame-ancestors 'self'",
          "form-action 'self'",
          "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''),
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "font-src 'self'",
          "connect-src 'self' https: http://localhost:* http://127.0.0.1:*" + (process.env.NODE_ENV === 'development' ? ' ws:' : ''),
          'frame-src https://www.google.com https://maps.google.com',
          "manifest-src 'self'",
        ].join('; '),
      },
    ];
    // Non-production must never be indexed (robots.txt and <meta robots> also say so).
    const robots = noindex ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : [];
    // Pre-generated image variants and brand assets are safe to cache for a long time.
    const longCache = [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }];
    return [
      { source: '/:path*', headers: [...security, ...robots] },
      { source: '/images/:path*', headers: longCache },
      { source: '/brand/:path*', headers: longCache },
      { source: '/icons/:path*', headers: longCache },
    ];
  },
};

export default nextConfig;
