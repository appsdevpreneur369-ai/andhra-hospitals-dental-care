import type { MetadataRoute } from 'next';
import { siteBrand, siteClinic } from '@/lib/content';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: siteClinic.name.value,
    short_name: 'Andhra Dental',
    description: siteClinic.description.value,
    lang: 'en-IN',
    start_url: '/',
    display: 'standalone',
    background_color: siteBrand.colors.background,
    theme_color: siteBrand.colors.primaryDeep,
    // Made by `npm run brand` (scripts/generate-brand-assets.mjs) from public/brand/logo.svg.
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Book appointment', url: '/book' },
      { name: 'Contact & timings', url: '/contact' },
    ],
  };
}
