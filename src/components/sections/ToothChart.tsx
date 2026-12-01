'use client';
import { useRef, useState, type KeyboardEvent } from 'react';
import { BookButton } from '@/components/booking/BookButton';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import { LOWER_ROW, TOOTH_TYPES, UPPER_ROW, type Tooth, type ToothType } from '@/lib/teeth';

export type ChartConcern = { id: string; label: string; icon: string; who: string };

/** Silhouettes as on the wall mural: crown towards the middle of the chart, roots outwards (drawn for the upper jaw). */
const SHAPE: Record<ToothType, { d: string; w: number }> = {
  incisor: { w: 70, d: 'M20 2c3 0 5 3 7 10 3 12 5 26 7 36 3 5 4 12 3 22 0 5-2 7-5 7H8c-3 0-5-2-5-7-1-10 0-17 3-22 2-10 4-24 7-36 2-7 4-10 7-10Z' },
  canine: { w: 74, d: 'M20 1c3 0 5 4 7 12 3 12 5 26 7 36 4 6 4 14 0 20-4 5-9 10-14 10S10 74 6 69c-4-6-4-14 0-20 2-10 4-24 7-36 2-8 4-12 7-12Z' },
  premolar: { w: 78, d: 'M20 6c3 0 5 3 7 11 2 10 4 22 7 31 4 7 4 16 1 23-2 5-6 8-9 8-3 0-4-3-6-3s-3 3-6 3c-3 0-7-3-9-8-3-7-3-16 1-23 3-9 5-21 7-31 2-8 4-11 7-11Z' },
  molar: { w: 100, d: 'M9 6c3 0 5 12 6 24 1-8 2-20 5-20s4 12 5 20c1-12 3-24 6-24 4 0 7 22 7 40 3 8 3 19-1 26-3 5-6 7-9 6-3 0-5-3-8-3s-5 3-8 3c-3 1-6-1-9-6-4-7-4-18-1-26 0-18 3-40 7-40Z' },
  wisdom: { w: 94, d: 'M10 18c3 0 5 8 6 16 1-6 2-12 4-12s3 6 4 12c1-8 3-16 6-16 4 0 6 16 6 28 3 7 3 17-1 24-3 5-6 7-9 6-3 0-4-3-6-3s-3 3-6 3c-3 1-6-1-9-6-4-7-4-17-1-24 0-12 2-28 6-28Z' },
};

function ToothShape({ tooth, selected }: { tooth: Tooth; selected: boolean }) {
  const s = SHAPE[tooth.type];
  return (
    <svg viewBox="0 0 40 82" className={cn('h-14 transition-transform sm:h-16 lg:h-[4.5rem]', tooth.jaw === 'lower' && 'rotate-180')} style={{ width: `${s.w}%`, maxWidth: 44 }} aria-hidden="true" focusable="false">
      <path d={s.d} className={cn('transition-colors', selected ? 'fill-gold' : 'fill-onDark/90 group-hover:fill-sage')} />
      <path d={tooth.type === 'incisor' || tooth.type === 'canine' ? 'M9 56q11 6 22 0' : 'M9 56q11 6 22 0M13 70q4-5 7 0t7 0'} fill="none" strokeWidth="1.4" strokeLinecap="round" className="stroke-primaryDeep/60" />
    </svg>
  );
}

/**
 * Interactive version of the numbered tooth chart on the clinic's waiting-room wall. 8 columns on phones (one quadrant
 * per row), 16 on wide screens. Arrow keys move between teeth. The panel names the tooth and offers booking with the
 * concern and the tooth already filled in.
 */
export function ToothChart({ concerns, compact }: { concerns: ChartConcern[]; compact?: boolean }) {
  const [selected, setSelected] = useState<Tooth | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const order = [...UPPER_ROW, ...LOWER_ROW];
  const info = selected ? TOOTH_TYPES[selected.type] : null;
  const choices = info ? info.concerns.map((id) => concerns.find((c) => c.id === id)).filter((c): c is ChartConcern => !!c) : [];

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const el = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-tooth]');
    if (!el) return;
    const cols = window.matchMedia('(min-width: 1024px)').matches ? 16 : 8;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (!step) return;
    const i = order.findIndex((t) => t.universal === Number(el.dataset.tooth));
    const next = order[i + step];
    if (!next) return;
    e.preventDefault();
    root.current?.querySelector<HTMLButtonElement>(`button[data-tooth="${next.universal}"]`)?.focus();
  }

  const row = (teeth: Tooth[], label: string) => (
    <ul aria-label={label} className="grid grid-cols-8 gap-x-0.5 gap-y-2 sm:gap-x-1 lg:grid-cols-[repeat(16,minmax(0,1fr))]">
      {teeth.map((t) => {
        const on = selected?.universal === t.universal;
        const number = <span className={cn('flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-bold', on ? 'bg-gold text-navy' : 'text-onDarkMuted group-hover:text-onDark')}>{t.universal}</span>;
        return (
          <li key={t.universal}>
            <button
              type="button"
              data-tooth={t.universal}
              aria-pressed={on}
              aria-label={`Tooth ${t.universal}: ${t.name}`}
              onClick={() => setSelected(t)}
              className={cn('group flex w-full flex-col items-center gap-1 rounded-xl py-1.5 transition-colors hover:bg-onDark/10', on && 'bg-onDark/15')}
            >
              {t.jaw === 'upper' ? (
                <>
                  {number}
                  <ToothShape tooth={t} selected={on} />
                </>
              ) : (
                <>
                  <ToothShape tooth={t} selected={on} />
                  {number}
                </>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className={cn('grid gap-6', !compact && 'xl:grid-cols-[1.7fr_1fr] xl:items-start')}>
      {/* Arrow-key help for the buttons inside. */}
      <div ref={root} onKeyDown={onKey} className="rounded-brand border border-onDark/15 bg-onDark/5 p-2 sm:p-4">
        <div className="mb-2 flex justify-between px-1 text-xs font-bold uppercase tracking-[0.14em] text-gold">
          <span>Your right</span>
          <span className="text-onDarkMuted">Upper jaw</span>
          <span>Your left</span>
        </div>
        {row(UPPER_ROW, 'Upper teeth')}
        <div className="my-3 border-t border-dashed border-onDark/25" aria-hidden="true" />
        {row(LOWER_ROW, 'Lower teeth')}
        <p className="mt-2 text-center text-xs font-bold uppercase tracking-[0.14em] text-onDarkMuted">Lower jaw</p>
      </div>

      <div aria-live="polite" className="rounded-brand bg-surface p-5 text-text shadow-lift sm:p-7" data-testid="tooth-panel">
        {selected && info ? (
          <>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Tooth {selected.universal} · FDI {selected.fdi} · {info.label}
            </p>
            <p className="mt-2 font-heading text-2xl leading-tight">{selected.name}</p>
            <p className="mt-3 text-textSecondary">{info.job}</p>
            <p className="mt-2 text-textSecondary">
              <span className="font-bold text-text">Common problems: </span>
              {info.common}
            </p>
            <p className="mt-5 text-sm font-bold">What is happening with it?</p>
            <ul className="mt-2 grid gap-2">
              {choices.map((c) => (
                <li key={c.id}>
                  <BookButton
                    prefill={{ problem: c.id, note: `tooth ${selected.universal}, FDI ${selected.fdi}` }}
                    className="group flex min-h-[52px] w-full items-center gap-3 rounded-2xl border border-border px-4 py-2 text-left transition-colors hover:border-primary hover:bg-tint"
                  >
                    <span className="flex-1">
                      <span className="block text-[0.96rem] font-bold">{c.label}</span>
                      <span className="block text-sm text-textSecondary">{c.who}</span>
                    </span>
                    <Icon name="arrow-right" className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                  </BookButton>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="py-4 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-tint text-primary">
              <Icon name="tooth" className="h-8 w-8" />
            </span>
            <p className="mt-4 font-heading text-2xl">Choose a tooth</p>
            <p className="mx-auto mt-2 max-w-xs text-textSecondary">Tap any tooth to see its name, what it does and which specialist looks after it.</p>
          </div>
        )}
        <p className="mt-4 border-t border-border pt-3 text-sm text-textSecondary">Pain can be felt in a different tooth from the one causing it. An examination confirms the source.</p>
      </div>
    </div>
  );
}
