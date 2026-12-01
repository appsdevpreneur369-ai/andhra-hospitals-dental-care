'use client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';

type Item = { src: string; width: number; height: number; alt: string; caption: string; category: string; objectPosition?: string };

/** Filterable masonry photo grid with a native <dialog> lightbox. All photos are in the server-rendered HTML. */
export function GalleryGrid({ items, categories }: { items: Item[]; categories: string[] }) {
  const [cat, setCat] = useState<string | null>(null);
  const [open, setOpen] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = cat ? items.filter((i) => i.category === cat) : items;
  const current = shown[Math.min(open, shown.length - 1)];
  const step = (d: number) => setOpen((o) => (o + d + shown.length) % shown.length);
  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter photos">
        {[null, ...categories].map((c) => (
          <button key={c ?? 'all'} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cn('chip', cat === c && '!border-primaryDeep !bg-primaryDeep !text-onDark')}>
            {c ?? 'All'}
          </button>
        ))}
      </div>
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {shown.map((i, n) => (
          <li key={i.src} className="mb-4 break-inside-avoid">
            <figure className="card group overflow-hidden shadow-soft">
              <button
                type="button"
                className="block w-full overflow-hidden"
                aria-label={`Enlarge photo: ${i.caption}`}
                onClick={() => {
                  setOpen(n);
                  dialog.current?.showModal();
                }}
              >
                <Image
                  src={i.src}
                  alt={i.alt}
                  width={i.width}
                  height={i.height}
                  sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw"
                  loading={n === 0 ? 'eager' : 'lazy'}
                  className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </button>
              <figcaption className="px-4 py-3 text-sm font-semibold text-text">{i.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="m-auto w-[min(96vw,1000px)] max-w-none rounded-brand bg-navy p-0 text-onDark backdrop:bg-navy/85"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
        aria-label={current?.caption ?? 'Photo'}
      >
        {current && (
          <figure>
            <Image src={current.src} alt={current.alt} width={current.width} height={current.height} sizes="96vw" className="max-h-[76dvh] w-full object-contain" />
            <figcaption className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <span className="font-semibold">{current.caption}</span>
              <span className="flex gap-2">
                <button type="button" className="btn-dark-ghost !min-h-[44px] !px-3" aria-label="Previous photo" onClick={() => step(-1)}>
                  <Icon name="chevron-left" className="h-5 w-5" />
                </button>
                <button type="button" className="btn-dark-ghost !min-h-[44px] !px-3" aria-label="Next photo" onClick={() => step(1)}>
                  <Icon name="chevron-right" className="h-5 w-5" />
                </button>
                <button type="button" className="btn-light !min-h-[44px] !px-3" aria-label="Close" onClick={() => dialog.current?.close()}>
                  <Icon name="x" className="h-5 w-5" />
                </button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
