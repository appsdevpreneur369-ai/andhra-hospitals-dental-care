import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ImageRef } from '@/lib/content/schemas';
import { cn } from '@/lib/cn';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import { JsonLd } from '../seo/JsonLd';
import { Icon } from '../ui/Icon';
import { Sunburst } from '../ui/Sunburst';

export type Crumb = { name: string; path: string };

/** Inner-page banner: breadcrumbs (+ BreadcrumbList JSON-LD), the page's single H1, intro and an optional photo (wide on phones, arch-framed on desktop). */
export function PageHeader({
  title, intro, crumbs, badge, children, image, aside,
}: { title: string; intro?: string; crumbs: Crumb[]; badge?: ReactNode; children?: ReactNode; image?: ImageRef; aside?: ReactNode }) {
  const all = [{ name: 'Home', path: '/' }, ...crumbs];
  const right = Boolean(image || aside);
  return (
    <section className="bg-hero relative overflow-hidden border-b border-border">
      <JsonLd data={breadcrumbJsonLd(all)} />
      <Sunburst className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 text-gold/30" />
      <div className={cn('container-site relative grid items-center gap-8 pb-10 pt-4 sm:pb-14 sm:pt-6 lg:gap-14', right && 'lg:grid-cols-[1.35fr_1fr]')}>
        <div className="min-w-0">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-textSecondary">
              {all.map((c, i) => (
                <li key={c.path} className="flex min-w-0 items-center gap-1">
                  {i > 0 && <Icon name="chevron-right" className="h-3.5 w-3.5 shrink-0" />}
                  {i < all.length - 1 ? (
                    <Link href={c.path} className="inline-flex min-h-[44px] min-w-[24px] items-center hover:text-primary hover:underline">
                      {c.name}
                    </Link>
                  ) : (
                    <span aria-current="page" className="inline-flex min-h-[44px] items-center font-semibold text-primaryDeep">
                      {c.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-2 max-w-3xl text-balance">
            {title} {badge}
          </h1>
          {intro && <p className="lead mt-5 max-w-2xl">{intro}</p>}
          {children}
        </div>
        {image && (
          <div className="relative w-full lg:mx-auto lg:max-w-[400px]">
            <div className="absolute -inset-3 hidden rounded-arch border-2 border-gold/50 lg:block" aria-hidden="true" />
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading="eager"
              sizes="(min-width:1024px) 400px, 100vw"
              className="relative aspect-[16/9] w-full rounded-brand object-cover shadow-lift sm:aspect-[2/1] lg:aspect-[5/6] lg:rounded-arch"
              style={{ objectPosition: image.objectPosition }}
            />
          </div>
        )}
        {aside}
      </div>
    </section>
  );
}
