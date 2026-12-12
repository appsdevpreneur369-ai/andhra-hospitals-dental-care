import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

export function SectionHead({ eyebrow, title, lead, center, id, onDark, className }: { eyebrow?: string; title: string; lead?: string; center?: boolean; id?: string; onDark?: boolean; className?: string }) {
  return (
    <div className={cn('mb-10 max-w-2xl sm:mb-12', center && 'mx-auto text-center', className)}>
      {eyebrow && <p className={cn('eyebrow mb-4', center && 'justify-center')}>{eyebrow}</p>}
      <h2 id={id} className={cn('text-balance', onDark && '!text-onDark')}>
        {title}
      </h2>
      {lead && <p className={cn('lead mt-4', onDark && '!text-onDarkMuted')}>{lead}</p>}
    </div>
  );
}

/** Section heading with a link on the right (wraps under it on phones). */
export function SectionHeadRow({ href, link, ...head }: { href: string; link: string; eyebrow?: string; title: string; lead?: string; id?: string }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 sm:mb-12">
      <SectionHead {...head} className="!mb-0" />
      <Link href={href} className="btn-ghost">
        {link} <Icon name="arrow-right" className="h-4 w-4" />
      </Link>
    </div>
  );
}

/** Accessible accordion on native <details>: keyboard and screen-reader friendly without JavaScript. */
export function Accordion({ items, name }: { items: { q: string; a: ReactNode }[]; name?: string }) {
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <details key={i} name={name} className="group rounded-brand border border-border bg-surface transition-shadow open:shadow-soft">
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-body text-[1.05rem] font-bold text-text marker:hidden hover:text-primaryDeep [&::-webkit-details-marker]:hidden">
            <span>{it.q}</span>
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tint text-primary transition-colors group-open:bg-primary group-open:text-onDark">
              <Icon name="chevron-down" className="h-4 w-4 transition-transform duration-300 group-open:rotate-180" />
            </span>
          </summary>
          <div className="px-5 pb-5 text-textSecondary">{it.a}</div>
        </details>
      ))}
    </div>
  );
}
