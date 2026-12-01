// Google reviews: live from the Google Places API (New) when configured, else the hand-checked values in
// content/clinic.json → google. Server-only: the API key never reaches the browser.
//   GOOGLE_PLACES_API_KEY  server env (Cloud Run env / secret), never NEXT_PUBLIC_*
//   placeId                content/clinic.json → google.placeId
// Pages stay static: the browser asks /api/google-reviews, so the Places call always runs while a request is open
// (Cloud Run gives CPU only then). Results are cached for a day; a failed call is not cached.
// Places API terms: show the reviewer's name and the relative time as Google gives them, and attribute Google.
import 'server-only';
import { unstable_cache } from 'next/cache';
import { siteClinic } from './content';
import type { GoogleReviews } from './google-reviews-types';

export type { GoogleReview, GoogleReviews } from './google-reviews-types';

type PlacesResponse = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: { rating?: number; relativePublishTimeDescription?: string; text?: { text?: string }; authorAttribution?: { displayName?: string; uri?: string } }[];
};

/** The hand-checked figures from content (null until the clinic's Google listing is connected). */
export function contentReviews(): GoogleReviews | null {
  const g = siteClinic.google;
  return g ? { rating: g.rating, count: g.reviewCount, url: g.url, reviews: g.reviews, live: false, checkedOn: g.checkedOn } : null;
}

export async function getGoogleReviews(): Promise<GoogleReviews | null> {
  const fallback = contentReviews();
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = siteClinic.google?.placeId;
  if (!fallback || !key || !placeId) return fallback;
  try {
    const live = await fetchPlace(placeId);
    return {
      rating: live.rating ?? fallback.rating,
      count: live.count ?? fallback.count,
      url: live.url ?? fallback.url,
      reviews: live.reviews.length ? live.reviews : fallback.reviews,
      live: true,
      checkedOn: live.checkedOn,
    };
  } catch (e) {
    console.warn(`[google-reviews] fallback: ${e instanceof Error ? e.message : String(e)}`);
    return fallback;
  }
}

/** One Places API call, cached for a day per place. Throws on any failure so a fallback is never cached. */
const fetchPlace = unstable_cache(
  async (placeId: string) => {
    // The key is read here, not passed in: unstable_cache derives its cache key from the arguments.
    const key = process.env.GOOGLE_PLACES_API_KEY ?? '';
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) throw new Error(`Places API HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
    const p = (await res.json()) as PlacesResponse;
    return {
      rating: p.rating ?? null,
      count: p.userRatingCount ?? null,
      url: p.googleMapsUri ?? null,
      reviews: (p.reviews ?? [])
        .filter((r) => r.text?.text && r.authorAttribution?.displayName && r.rating)
        .map((r) => ({ author: r.authorAttribution!.displayName!, rating: r.rating!, text: r.text!.text!, when: r.relativePublishTimeDescription ?? '', authorUrl: r.authorAttribution?.uri })),
      checkedOn: new Date().toISOString().slice(0, 10),
    };
  },
  ['google-places-reviews'],
  { revalidate: 86400 },
);
