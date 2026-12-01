'use client';
import Link from 'next/link';
import { useRef, useState, type KeyboardEvent } from 'react';
import { BookButton } from '@/components/booking/BookButton';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';

export type Journey = { slug: string; title: string; icon: string; tagline: string; who: string; steps: { title: string; text: string }[] };

/** Tabbed treatment paths (ARIA tabs). Every panel is in the HTML, so search engines and no-JS visitors get them all. */
export function Journeys({ items }: { items: Journey[] }) {
  const [on, setOn] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  function onKey(e: KeyboardEvent) {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (on + d + items.length) % items.length;
    setOn(n);
    tabs.current[n]?.focus();
  }
  return (
    <div>
      <div role="tablist" aria-label="Choose a treatment" className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap">
        {items.map((j, i) => (
          <button
            key={j.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${j.slug}`}
            aria-selected={on === i}
            aria-controls={`panel-${j.slug}`}
            tabIndex={on === i ? 0 : -1}
            onClick={() => setOn(i)}
            onKeyDown={onKey}
            className={cn('chip justify-center !px-3 text-center lg:!px-5', on === i && '!border-primaryDeep !bg-primaryDeep !text-onDark')}
          >
            <Icon name={j.icon} className="h-5 w-5 shrink-0" /> {j.title}
          </button>
        ))}
      </div>
      {items.map((j, i) => (
        <div key={j.slug} role="tabpanel" id={`panel-${j.slug}`} aria-labelledby={`tab-${j.slug}`} hidden={on !== i} className="mt-6 animate-fade-up rounded-brand border border-border bg-surface p-5 shadow-soft sm:p-8">
          <p className="font-heading text-xl text-primaryDeep sm:text-2xl">{j.tagline}</p>
          <p className="mt-1 text-sm font-semibold text-textSecondary">{j.who}</p>
          <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {j.steps.map((s, n) => (
              <li key={s.title} className="relative flex gap-4 lg:block">
                {n < j.steps.length - 1 && <span aria-hidden="true" className="absolute left-[3.25rem] right-0 top-5 hidden border-t-2 border-dashed border-sage lg:block" />}
                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold font-heading text-lg text-navy ring-4 ring-goldSoft">{n + 1}</span>
                <div className="lg:mt-4 lg:pr-3">
                  <h3 className="text-[1.12rem]">{s.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] text-textSecondary">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <BookButton className="btn-cta" prefill={{ treatment: j.slug }}>
              <Icon name="calendar-check" className="h-4 w-4" /> Book this consultation
            </BookButton>
            <Link href={`/treatments/${j.slug}`} className="btn-ghost">
              Read about {j.title.toLowerCase()} <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
