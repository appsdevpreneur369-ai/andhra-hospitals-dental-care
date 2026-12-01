export type GoogleReview = { author: string; rating: number; text: string; when: string; authorUrl?: string };
export type GoogleReviews = { rating: number | null; count: number; url: string; reviews: GoogleReview[]; live: boolean; checkedOn: string };
