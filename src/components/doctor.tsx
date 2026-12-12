import Image from 'next/image';
import Link from 'next/link';
import { getImage, headDoctor } from '@/lib/content';
import type { Doctor } from '@/lib/content/schemas';
import { cn } from '@/lib/cn';
import { BookButton } from './booking/BookButton';
import { Icon } from './ui/Icon';
import { Sunburst } from './ui/Sunburst';

/**
 * The doctor's portrait: a dental-arch frame with a gold rim, an offset outline, the logo's sunburst turning slowly
 * behind it and a floating credential badge. Used wherever the doctor is introduced.
 */
export function DoctorPortrait({ d = headDoctor, sizes = '(min-width:1024px) 480px, 92vw', eager, className }: { d?: Doctor; sizes?: string; eager?: boolean; className?: string }) {
  const photo = getImage(d.photo!);
  return (
    <div className={cn('relative isolate mx-auto w-full max-w-[480px]', className)}>
      <Sunburst filled points={36} inner={84} className="pointer-events-none absolute -right-3 -top-8 -z-10 h-36 w-36 animate-spin-slow text-gold sm:-right-10 sm:-top-10 sm:h-48 sm:w-48" />
      <div aria-hidden="true" className="arch-frame absolute inset-0 -z-10 -translate-x-2.5 translate-y-2.5 border-2 border-gold/70 sm:-translate-x-4 sm:translate-y-4" />
      <div className="arch-frame bg-gradient-to-br from-gold via-goldSoft to-gold p-[5px] shadow-photo">
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes={sizes}
          loading={eager ? 'eager' : 'lazy'}
          className="arch-frame h-auto w-full"
        />
      </div>
      <p className="absolute left-0 top-[16%] flex animate-float items-center gap-2 rounded-full bg-surface py-1.5 pl-1.5 pr-3.5 text-xs font-extrabold leading-tight text-primaryDeep shadow-lift sm:-left-6 sm:gap-2.5 sm:pr-4 sm:text-sm">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primaryDeep text-gold sm:h-9 sm:w-9">
          <Icon name="badge-check" className="h-4 w-4 sm:h-5 sm:w-5" />
        </span>
        {d.qualification}
      </p>
    </div>
  );
}

/** "Meet your doctor": the large introduction on the home and About pages. */
export function DoctorFeature({ eyebrow, lead, id, d = headDoctor }: { eyebrow: string; lead?: string; id: string; d?: Doctor }) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
      <div className="reveal px-2 pt-6 sm:px-6">
        <DoctorPortrait d={d} />
      </div>
      <div className="min-w-0">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="mt-4" style={{ fontSize: 'clamp(2rem, 4.4vw, 3.2rem)', lineHeight: 1.1 }}>
          {d.displayName}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          <li className="rounded-full bg-primaryDeep px-4 py-1.5 text-sm font-extrabold text-onDark">{d.role}</li>
          <li className="rounded-full bg-goldSoft px-4 py-1.5 text-sm font-extrabold text-text">{d.focusLine}</li>
        </ul>
        {lead && <p className="mt-6 border-l-4 border-gold pl-5 font-heading text-[1.3rem] leading-snug text-primaryDeep">{lead}</p>}
        <p className="lead mt-5">{d.bio[0]}</p>
        <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2" aria-label="Areas of focus">
          {d.focus.map((f) => (
            <li key={f} className="flex items-center gap-2.5 font-semibold">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tint text-primary">
                <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <BookButton className="btn-cta">
            <Icon name="calendar-check" className="h-4 w-4" /> Book appointment
          </BookButton>
          <Link href={`/doctors/${d.slug}`} className="btn-ghost">
            About {d.shortName} <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Compact doctor card with a round photo, for sidebars. The whole card links to the profile. */
export function DoctorMini({ d = headDoctor }: { d?: Doctor }) {
  const avatar = getImage('dr-mounika-avatar');
  return (
    <Link href={`/doctors/${d.slug}`} className="card group flex items-center gap-4 p-4 shadow-soft transition-colors hover:border-primary">
      <span className="shrink-0 rounded-full bg-gradient-to-br from-gold to-goldSoft p-[3px]">
        <Image src={avatar.src} alt={avatar.alt} width={avatar.width} height={avatar.height} sizes="80px" className="h-20 w-20 rounded-full border-2 border-surface object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-lg group-hover:text-primaryDeep">{d.displayName}</span>
        <span className="block text-sm font-bold text-primary">{d.role}</span>
        <span className="block text-sm text-textSecondary">
          {d.specialty} · {d.qualification}
        </span>
      </span>
      <Icon name="chevron-right" className="h-4 w-4 shrink-0 text-primary" />
    </Link>
  );
}
