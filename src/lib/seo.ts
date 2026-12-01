import 'server-only';
import type { Metadata } from 'next';
import { siteClinic } from './content';
import { clip, DESCRIPTION_MAX, fitTitle } from './seo-title';
import { absoluteUrl } from './site';
import { fill } from './vars';

export const OG_SIZE = { width: 1200, height: 630 };
/** Share images are made per page by `npm run brand` (public/images/og/<key>.jpg). */
export const ogImage = (key: string) => (key === 'home' ? '/images/og.jpg' : `/images/og/${key}.jpg`);

export function pageMetadata({
  path,
  title,
  description,
  absoluteTitle,
  og = 'home',
  type = 'website',
}: {
  path: string;
  title: string;
  description: string;
  absoluteTitle?: boolean;
  og?: string;
  type?: 'website' | 'article';
}): Metadata {
  const full = fitTitle(fill(title), siteClinic.shortName, absoluteTitle);
  const desc = clip(fill(description), DESCRIPTION_MAX);
  const image = { url: absoluteUrl(ogImage(og)), ...OG_SIZE, alt: full };
  return {
    title: { absolute: full },
    description: desc,
    alternates: { canonical: absoluteUrl(path), languages: { 'en-IN': absoluteUrl(path), 'x-default': absoluteUrl(path) } },
    openGraph: { type, url: absoluteUrl(path), siteName: siteClinic.name.value, title: full, description: desc, locale: 'en_IN', images: [image] },
    twitter: { card: 'summary_large_image', title: full, description: desc, images: [image] },
  };
}
