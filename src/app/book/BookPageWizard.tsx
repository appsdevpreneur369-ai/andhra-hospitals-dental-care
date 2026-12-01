'use client';
import { useMemo, useSyncExternalStore } from 'react';
import { useBooking } from '@/components/booking/BookingProvider';
import { BookingWizard } from '@/components/booking/BookingWizard';
import { writePopupState } from '@/lib/booking/storage';

const noop = () => () => {};

/**
 * /book: the wizard inline. Deep links (?problem= / ?treatment= / ?doctor=) are read in the browser rather than with
 * useSearchParams, so the page stays fully static and the first step is in the HTML (no layout shift).
 */
export function BookPageWizard() {
  const { config } = useBooking();
  const search = useSyncExternalStore(noop, () => window.location.search, () => '');
  const prefill = useMemo(() => {
    const sp = new URLSearchParams(search);
    return { problem: sp.get('problem') ?? undefined, treatment: sp.get('treatment') ?? undefined, doctor: sp.get('doctor') ?? undefined };
  }, [search]);
  return <BookingWizard key={search} config={config} prefill={prefill} onBooked={() => writePopupState('booked')} headingLevel="h2" />;
}
