import Image from 'next/image';
import { BookButton } from '@/components/booking/BookButton';
import { GoogleBadge } from '@/components/sections/GoogleReviews';
import { NextSlotChip } from '@/components/sections/NextSlotChip';
import { Icon } from '@/components/ui/Icon';
import { OpenStatus } from '@/components/ui/OpenStatus';
import { DraftBadge, Monogram } from '@/components/ui/primitives';
import { SmileStroke, Sunburst } from '@/components/ui/Sunburst';
import { getImage, siteClinic, siteDoctors, siteHome } from '@/lib/content';
import type { GoogleReviews } from '@/lib/google-reviews-types';
import { channels } from '@/lib/links';
import { fill } from '@/lib/vars';

/**
 * Home hero: the promise on the left, the clinic itself on the right in dental-arch frames with the logo's sunburst
 * turning slowly behind. The reception photo is the largest paint, so it is the only eagerly loaded, high-priority image.
 */
export function Hero({ google }: { google: GoogleReviews | null }) {
  const h = siteHome.hero;
  const main = getImage(h.images.main);
  const side = getImage(h.images.side);
  const small = getImage(h.images.small);
  return (
    <section className="bg-hero relative overflow-hidden">
      <div aria-hidden="true" className="bg-dots pointer-events-none absolute bottom-10 left-0 h-40 w-40 opacity-70" />
      <div className="container-site relative grid items-center gap-12 pb-24 pt-8 sm:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-28 lg:pt-14">
        <div className="min-w-0">
          <p className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-gold/50 bg-surface py-1.5 pl-2 pr-4 text-[0.86rem] font-bold text-primaryDeep shadow-soft">
            <Sunburst filled points={16} inner={72} className="h-6 w-6 text-gold" /> {h.badge}
          </p>
          {/* One H1: the clinic name and town for search, then the promise. */}
          <h1 className="mt-5" style={{ fontSize: 'clamp(2.7rem, 7.6vw, 5.4rem)', lineHeight: 1.02 }}>
            <span className="mb-3 block font-body text-[0.95rem] font-extrabold uppercase leading-snug tracking-[0.14em] text-primary sm:text-base">
              {fill(`${siteClinic.name.value}{{inCity}}`)}
            </span>
            <span className="block">{h.titleLine1}</span>
            <span className="relative inline-block text-cta">
              {h.titleLine2}
              <SmileStroke className="absolute -bottom-3 left-0 h-4 w-full text-gold sm:-bottom-4 sm:h-5" />
            </span>
          </h1>
          <p className="lead mt-9 max-w-xl animate-fade-up [animation-delay:120ms]">{fill(h.lead)}</p>
          <div className="mt-8 flex animate-fade-up flex-wrap gap-3 [animation-delay:180ms]">
            <BookButton className="btn-cta !min-h-[54px] !px-8 !text-[1.05rem]">
              <Icon name="calendar-check" className="h-5 w-5" /> {h.primaryCta}
            </BookButton>
            {channels.call && (
              <a href={channels.call.href} className="btn-ghost hidden !min-h-[54px] !text-[1.02rem] sm:inline-flex">
                <Icon name="phone" className="h-5 w-5" /> {channels.call.display}
              </a>
            )}
          </div>
          <ul className="mt-7 flex animate-fade-up flex-wrap gap-x-6 gap-y-2 [animation-delay:240ms]">
            {h.checks.map((c) => (
              <li key={c} className="flex items-center gap-2 text-[0.97rem] font-bold">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-onDark">
                  <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3.2} />
                </span>
                {c}
              </li>
            ))}
            <li className="flex items-center">
              <DraftBadge status={siteClinic.address.status} />
            </li>
          </ul>
          <div className="mt-7 flex min-h-[48px] flex-wrap items-center gap-3">
            <span className="inline-flex min-h-[48px] items-center rounded-full border border-border bg-surface px-4 text-[0.92rem] shadow-soft">
              <OpenStatus hours={siteClinic.hours.days} timeZone={siteClinic.timezone} />
            </span>
            <NextSlotChip className="border border-border shadow-soft" />
            {google && <GoogleBadge initial={google} className="border border-border !shadow-soft" />}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[500px] pb-6 pl-[8%] lg:mr-0">
          <Sunburst className="pointer-events-none absolute -right-[12%] -top-[9%] h-[78%] w-[78%] animate-spin-slow text-gold/70" />
          <div className="relative aspect-[4/5] w-full">
            <Image
              src={main.src}
              alt={main.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width:1024px) 460px, (min-width:640px) 500px, 92vw"
              className="rounded-arch border-[6px] border-surface object-cover shadow-lift"
              style={{ objectPosition: main.objectPosition }}
            />
          </div>
          <div className="absolute bottom-0 left-0 aspect-[3/4] w-[40%] animate-float">
            <Image src={side.src} alt={side.alt} fill sizes="(min-width:640px) 210px, 40vw" className="rounded-arch border-[5px] border-surface object-cover shadow-lift" style={{ objectPosition: side.objectPosition }} />
          </div>
          <div className="absolute -right-1 top-[44%] hidden aspect-square w-[34%] overflow-hidden rounded-full border-[5px] border-surface shadow-lift sm:block lg:-right-3">
            <Image src={small.src} alt={small.alt} fill sizes="180px" className="object-cover" style={{ objectPosition: small.objectPosition }} />
          </div>
          <a href="#specialists" className="absolute -bottom-2 right-0 flex items-center gap-3 rounded-full border border-border bg-surface py-2 pl-3 pr-5 shadow-lift transition-transform hover:-translate-y-0.5">
            <span className="flex -space-x-2" aria-hidden="true">
              {siteDoctors.map((d, i) => (
                <Monogram key={d.id} initials={d.initials} tone={i} size="sm" className="!h-10 !w-10 !rounded-full border-2 border-surface !font-body !text-xs !font-extrabold" />
              ))}
            </span>
            <span className="text-sm font-bold leading-tight">
              {siteDoctors.length} MDS specialists
              <span className="block text-xs font-semibold text-textSecondary">Meet the team</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
