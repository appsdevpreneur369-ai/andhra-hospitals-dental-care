import { GoogleReviewsSection, GoogleG } from '@/components/sections/GoogleReviews';
import { siteClinic, sitePlan } from '@/lib/content';
import { contentReviews } from '@/lib/google-reviews';
import { hasFeature } from '@/lib/plan';
import { SHOW_BADGES } from '@/lib/site';

/**
 * Google reviews on the home page. Until the clinic's Google listing is connected nothing is shown to the public; local
 * and staging builds show a note saying where the section will appear.
 */
export function ReviewsBlock() {
  if (!hasFeature(sitePlan, 'reviewRequests')) return null;
  const initial = contentReviews();
  const review = siteClinic.googleReview;
  if (initial) return <GoogleReviewsSection initial={initial} clinicName={siteClinic.shortName} writeReviewUrl={review.status === 'approved' ? review.writeReviewUrl : undefined} />;
  if (!SHOW_BADGES) return null;
  return (
    <section className="section" aria-label="Google reviews (preview note)">
      <div className="container-site">
        <div className="flex flex-col items-center gap-4 rounded-brand border-2 border-dashed border-warning/40 bg-warningSoft p-8 text-center">
          <GoogleG className="h-10 w-10" />
          <p className="font-heading text-2xl">Google reviews will appear here</p>
          <p className="max-w-xl text-textSecondary">
            Staging note, never shown on the live site: this section switches on when the clinic&apos;s Google listing (Place ID) and review link are added.
          </p>
        </div>
      </div>
    </section>
  );
}
