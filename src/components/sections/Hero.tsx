import Image from 'next/image';
import Link from 'next/link';
import { BookButton } from '@/components/booking/BookButton';
import { GoogleBadge } from '@/components/sections/GoogleReviews';
import { NextSlotChip } from '@/components/sections/NextSlotChip';
import { Icon } from '@/components/ui/Icon';
import { OpenStatus } from '@/components/ui/OpenStatus';
import { DraftBadge } from '@/components/ui/primitives';
import { SmileStroke, Sunburst } from '@/components/ui/Sunburst';
import { getImage, siteClinic, siteDoctors, siteHome } from '@/lib/content';
import type { GoogleReviews } from '@/lib/google-reviews-types';
import { channels } from '@/lib/links';
import { fill } from '@/lib/vars';

/**
 * Home hero: the clinic itself, full width, under a deep-teal veil. Promise and actions on the left, a glass card with the
 * four specialists and live status on the right. The photo is the largest paint, so it is the only eager, high-priority image.
 */
export function Hero({ google }: { google: GoogleReviews | null }) {
  const h = siteHome.hero;
  const photo = getImage(h.images.main);
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy text-onDark">
      <div className="absolute inset-x-0 top-0 -z-20 h-[340px] sm:h-[430px] lg:h-full">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: photo.objectPosition }}
        />
        <div aria-hidden="true" className="hero-veil-mobile absolute inset-0 lg:hidden" />
        <div aria-hidden="true" className="hero-veil absolute inset-0 hidden lg:block" />
      </div>
      <Sunburst className="pointer-events-none absolute -bottom-40 -left-40 -z-10 h-[30rem] w-[30rem] animate-spin-slow text-gold/10" />
      <div className="container-site grid items-center gap-10 pb-32 pt-52 sm:pt-64 lg:min-h-[680px] lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:pb-36 lg:pt-24">
        <div className="min-w-0">
          <p className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-gold/50 bg-onDark/10 py-1.5 pl-2 pr-4 text-[0.86rem] font-bold text-onDark backdrop-blur">
            <Sunburst filled points={16} inner={72} className="h-6 w-6 text-gold" /> {h.badge}
          </p>
          {/* One H1: the clinic name and town for search, then the promise. */}
          <h1 className="mt-5 animate-fade-up !text-onDark [animation-delay:60ms]" style={{ fontSize: 'clamp(2.1rem, 6.2vw, 4.6rem)', lineHeight: 1.04 }}>
            <span className="mb-4 block font-body text-[0.9rem] font-extrabold uppercase leading-snug tracking-[0.14em] text-gold sm:text-base">
              {fill(`${siteClinic.name.value}{{inCity}}`)}
            </span>
            <span className="block">{h.titleLine1}</span>
            <span className="relative inline-block bg-gradient-to-r from-gold to-onDark bg-clip-text text-transparent">
              {h.titleLine2}
              <SmileStroke className="absolute -bottom-3 left-0 h-4 w-full text-gold sm:-bottom-4 sm:h-5" />
            </span>
          </h1>
          <p className="mt-9 max-w-xl animate-fade-up text-[1.08rem] leading-relaxed text-onDarkMuted [animation-delay:120ms] sm:text-[1.18rem]">{fill(h.lead)}</p>
          <div className="mt-8 flex animate-fade-up flex-wrap gap-3 [animation-delay:180ms]">
            <BookButton className="btn-cta !min-h-[54px] !px-7 !text-[1.04rem]">
              <Icon name="calendar-check" className="h-5 w-5" /> {h.primaryCta}
            </BookButton>
            {channels.call && (
              <a href={channels.call.href} className="btn-dark-ghost !min-h-[54px]">
                <Icon name="phone" className="h-5 w-5" /> {channels.call.display}
              </a>
            )}
          </div>
          <ul className="mt-8 flex animate-fade-up flex-wrap gap-2.5 [animation-delay:240ms]">
            {h.checks.map((c) => (
              <li key={c} className="glass-dark inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold text-onDark">
                <Icon name="badge-check" className="h-4 w-4 text-gold" /> {c}
              </li>
            ))}
            <li className="flex items-center">
              <DraftBadge status={siteClinic.address.status} onDark />
            </li>
          </ul>
        </div>

        <div className="relative w-full max-w-[460px] animate-fade-up [animation-delay:200ms] lg:ml-auto">
          <div className="glass-card rounded-[1.75rem] p-5 shadow-photo sm:p-6">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-gold">
              <Icon name="users" className="h-4 w-4" /> {siteDoctors.length} MDS specialists, one roof
            </p>
            <ul className="mt-4 divide-y divide-onDark/10">
              {siteDoctors.map((d) => (
                <li key={d.id}>
                  <Link href={`/doctors/${d.slug}`} className="group flex min-h-[56px] items-center gap-3 py-2.5">
                    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-onDark/15 font-heading text-sm font-bold text-onDark">
                      {d.initials}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-heading text-[0.98rem] font-semibold text-onDark">{d.displayName}</span>
                      <span className="block truncate text-sm text-onDarkMuted">{d.specialty}</span>
                    </span>
                    <Icon name="arrow-right" className="h-4 w-4 shrink-0 text-gold transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex min-h-[48px] items-center rounded-xl bg-onDark/10 px-4 text-[0.92rem]">
              <OpenStatus hours={siteClinic.hours.days} timeZone={siteClinic.timezone} />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {google && <GoogleBadge initial={google} />}
            <NextSlotChip />
          </div>
        </div>
      </div>
    </section>
  );
}
