import Image from 'next/image';
import Link from 'next/link';
import { getImage } from '@/lib/content';
import type { Category } from '@/lib/content/schemas';
import { cn } from '@/lib/cn';
import { Icon } from './ui/Icon';

/** Treatment tile: dental icon, title and short text. The whole card is one link. */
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
        {c.title}
      </H>
      <p className="relative mt-2 flex-1 text-[0.97rem] text-textSecondary">{c.short}</p>
      <span className="relative mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
        <span className="font-semibold text-textSecondary">See how it works</span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tint text-primary transition-colors group-hover:bg-cta group-hover:text-onDark">
          <Icon name="arrow-right" className="h-4 w-4" />
        </span>
      </span>
    </Link>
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
