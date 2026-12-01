import Image from 'next/image';
import Link from 'next/link';
import { getDoctorById, getImage, siteDoctors } from '@/lib/content';
import type { Category, Doctor } from '@/lib/content/schemas';
import { cn } from '@/lib/cn';
import { BookButton } from './booking/BookButton';
import { Icon } from './ui/Icon';
import { DraftBadge, Monogram } from './ui/primitives';

const toneOf = (d: Doctor) => siteDoctors.findIndex((x) => x.id === d.id);
export const specialistNames = (c: Category) => c.doctors.map((id) => getDoctorById(id)?.shortName).filter(Boolean).join(' & ');

/** Treatment tile: dental icon, title, short text and who treats you. The whole card is one link. */
export function TreatmentCard({ c, headingLevel: H = 'h3', className }: { c: Category; headingLevel?: 'h2' | 'h3'; className?: string }) {
  return (
    <Link href={`/treatments/${c.slug}`} className={cn('reveal group card relative flex h-full flex-col overflow-hidden p-6 transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-lift', className)}>
      <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 text-sage/60 transition-colors group-hover:text-sage">
        <Icon name={c.icon} className="h-32 w-32" strokeWidth={0.9} />
      </span>
      <span className="icon-tile relative !h-14 !w-14 transition-colors group-hover:bg-primaryDeep group-hover:text-onDark">
        <Icon name={c.icon} className="h-7 w-7" />
      </span>
      <H className="relative mt-5 text-[1.3rem] group-hover:text-primaryDeep">
        {c.title} <DraftBadge status={c.status} />
      </H>
      <p className="relative mt-2 flex-1 text-[0.97rem] text-textSecondary">{c.short}</p>
      <span className="relative mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
        <span className="font-semibold text-textSecondary">{specialistNames(c)}</span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tint text-primary transition-colors group-hover:bg-cta group-hover:text-onDark">
          <Icon name="arrow-right" className="h-4 w-4" />
        </span>
      </span>
    </Link>
  );
}

/** Specialist card: monogram (or their own photo), specialty, focus and booking. */
export function DoctorCard({ d, headingLevel: H = 'h3', className }: { d: Doctor; headingLevel?: 'h2' | 'h3'; className?: string }) {
  const photo = d.photo ? getImage(d.photo) : null;
  return (
    <article className={cn('reveal card group flex h-full flex-col p-5 text-center transition-shadow hover:shadow-lift sm:p-6', className)}>
      <div className="flex justify-center">
        {photo ? (
          <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="144px" className="h-44 w-36 rounded-arch object-cover" style={{ objectPosition: photo.objectPosition ?? '50% 25%' }} />
        ) : (
          <span className="relative">
            <Monogram initials={d.initials} tone={toneOf(d)} className="!h-32 !w-28 !text-4xl" />
            <span className="absolute -bottom-3 left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border-4 border-surface bg-primaryDeep text-onDark">
              <Icon name={d.icon} className="h-5 w-5" />
            </span>
          </span>
        )}
      </div>
      <H className="mt-7 text-[1.3rem]">
        <Link href={`/doctors/${d.slug}`} className="inline-flex min-h-[44px] items-center justify-center hover:text-primary">
          {d.displayName}
        </Link>{' '}
        <DraftBadge status={d.status} />
      </H>
      <p className="font-bold text-primary">{d.specialty}</p>
      <p className="text-sm text-textSecondary">{d.qualification}</p>
      <p className="mt-3 flex-1 text-[0.95rem] text-textSecondary">{d.focusLine}</p>
      <div className="mt-5 grid gap-2">
        <BookButton className="btn-cta w-full !min-h-[46px] !px-3" prefill={{ doctor: d.slug }} ariaLabel={`Book with ${d.displayName}`}>
          <Icon name="calendar-check" className="h-4 w-4" /> Book
        </BookButton>
        <Link href={`/doctors/${d.slug}`} className="btn-ghost w-full !min-h-[46px] !px-3" aria-label={`Profile of ${d.displayName}`}>
          Profile <Icon name="arrow-right" className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

export function ArticleCard({ a, headingLevel: H = 'h3' }: { a: { slug: string; title: string; description: string; image: string; category: string; readingMinutes: number }; headingLevel?: 'h2' | 'h3' }) {
  const img = getImage(a.image);
  return (
    <article className="reveal group card h-full overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-lift">
      <Link href={`/patient-education/${a.slug}`} className="flex h-full flex-col">
        <span className="block overflow-hidden">
          <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw" className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: img.objectPosition }} />
        </span>
        <span className="flex flex-1 flex-col p-5">
          <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-primary">
            {a.category} · {a.readingMinutes} min read
          </span>
          <H className="mt-2 text-[1.2rem] group-hover:text-primaryDeep">{a.title}</H>
          <span className="mt-2 line-clamp-3 flex-1 text-[0.95rem] text-textSecondary">{a.description}</span>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
            Read the guide <Icon name="arrow-right" className="h-4 w-4" />
          </span>
        </span>
      </Link>
    </article>
  );
}

/** Compact doctor row for sidebars ("Who treats you"). */
export function DoctorMini({ d }: { d: Doctor }) {
  return (
    <div className="card flex items-center gap-4 p-4">
      <Monogram initials={d.initials} tone={toneOf(d)} size="sm" />
      <div className="min-w-0">
        <Link href={`/doctors/${d.slug}`} className="inline-flex min-h-[44px] items-center font-heading text-lg hover:text-primary hover:underline">
          {d.displayName}
        </Link>
        <p className="-mt-1.5 text-sm text-textSecondary">
          {d.specialty} · {d.qualification}
        </p>
      </div>
    </div>
  );
}
