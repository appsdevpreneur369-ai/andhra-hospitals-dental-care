import { NextResponse } from 'next/server';
import { getGoogleReviews } from '@/lib/google-reviews';

export const dynamic = 'force-dynamic';

/** The clinic's public Google rating and latest reviews (null until the listing is connected). */
export async function GET() {
  const data = await getGoogleReviews();
  return NextResponse.json({ data }, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
