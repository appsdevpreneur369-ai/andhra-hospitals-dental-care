import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookButton } from '@/components/booking/BookButton';
import { ArticleCard, DoctorMini, TreatmentCard } from '@/components/cards';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { Icon } from '@/components/ui/Icon';
import { Accordion, DraftBadge } from '@/components/ui/primitives';
import { articles, categories, getCategory, getDoctorById, getImage, siteServices } from '@/lib/content';
import { faqJsonLd, treatmentJsonLd } from '@/lib/jsonld';
import { channels } from '@/lib/links';
import { pageMetadata } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => categories.map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: PageProps<'/treatments/[category]'>) {
  const c = getCategory((await params).category);
  if (!c) return {};
  return pageMetadata({ path: `/treatments/${c.slug}`, title: c.seo.title, description: c.seo.description, og: `treatment-${c.slug}` });
}

export default async function CategoryPage({ params }: PageProps<'/treatments/[category]'>) {
  const c = getCategory((await params).category);
  if (!c) notFound();
  const path = `/treatments/${c.slug}`;
  const doctors = c.doctors.map(getDoctorById).filter((d): d is NonNullable<typeof d> => !!d);
  const idx = categories.findIndex((x) => x.slug === c.slug);
  const others = [1, 2, 3].map((n) => categories[(idx + n) % categories.length]);
  const guides = articles.filter((a) => a.meta.related === c.slug);
  return (
    <>
      <JsonLd data={[treatmentJsonLd(c, path), ...(c.faqs.length ? [faqJsonLd(c.faqs)] : [])]} />
      <PageHeader title={c.title} intro={c.short} image={getImage(c.image)} crumbs={[{ name: 'Treatments', path: '/treatments' }, { name: c.shortTitle, path }]} badge={<DraftBadge status={c.status} />}>
        <p className="mt-3 flex items-center gap-2 font-heading text-lg text-cta">
          <Icon name={c.icon} className="h-6 w-6 shrink-0" /> {c.tagline}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <BookButton className="btn-cta" prefill={{ treatment: c.slug }}>
            <Icon name="calendar-check" className="h-4 w-4" /> Book a consultation
          </BookButton>
          {channels.call && (
            <a href={channels.call.href} className="btn-ghost">
              <Icon name="phone" className="h-4 w-4" /> Ask a question
            </a>
          )}
        </div>
      </PageHeader>

      <section className="section">
        <div className="container-site grid gap-14 lg:grid-cols-[1.55fr_1fr]">
          <div className="min-w-0">
            <div className="prose-site">
              {c.intro.map((t, i) => (
                <p key={t.slice(0, 24)} className={i === 0 ? 'text-[1.2rem] font-semibold leading-relaxed text-text' : 'text-lg'}>
                  {t}
                </p>
              ))}
            </div>

            <h2 className="mt-12">How it usually goes</h2>
            <ol className="relative mt-8 space-y-8 border-l-2 border-sage pl-9">
              {c.steps.map((s, i) => (
                <li key={s.title} className="reveal relative">
                  <span className="absolute -left-[3.6rem] flex h-11 w-11 items-center justify-center rounded-full border-4 border-background bg-gold font-heading text-navy">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p className="mt-1 text-textSecondary">{s.text}</p>
                </li>
              ))}
            </ol>

            <h2 className="mt-14">What is included</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {c.subTreatments.map((s) => (
                <li key={s.slug} className="reveal card flex flex-col p-5 shadow-soft">
                  <h3 className="text-[1.15rem]">{s.title}</h3>
                  <p className="mt-1.5 flex-1 text-[0.95rem] text-textSecondary">{s.summary}</p>
                  <p className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-tint px-3 py-1 text-sm font-semibold text-primaryDeep">
                    <Icon name="clock" className="h-4 w-4 shrink-0" /> {s.visits}
                  </p>
                </li>
              ))}
            </ul>

            {c.faqs.length > 0 && (
              <>
                <h2 className="mb-6 mt-14">Common questions</h2>
                <Accordion items={c.faqs.map((f) => ({ q: f.q, a: f.a }))} />
              </>
            )}
            <p className="mt-8 text-sm text-textSecondary">
              General information, not a diagnosis. See our{' '}
              <Link href="/disclaimer" className="inline-flex min-h-[24px] items-center font-semibold text-primary underline">
                medical disclaimer
              </Link>
              .
            </p>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-[1.5rem]">Who treats you</h2>
            {doctors.map((d) => (
              <DoctorMini key={d.id} d={d} />
            ))}
            <div className="on-dark relative overflow-hidden rounded-brand bg-navy p-7 text-onDark">
              <div aria-hidden="true" className="bg-glow pointer-events-none absolute inset-0" />
              <h2 className="relative text-2xl !text-onDark">About the fee</h2>
              <p className="relative mt-2 text-onDarkMuted">{siteServices.priceNote}</p>
              <BookButton className="btn-cta relative mt-6 w-full" prefill={{ treatment: c.slug }}>
                Book a consultation
              </BookButton>
            </div>
          </aside>
        </div>
      </section>

      {guides.length > 0 && (
        <section className="section !pt-0">
          <div className="container-site">
            <h2 className="mb-8 text-[1.8rem]">Read next</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((a) => (
                <ArticleCard key={a.meta.slug} a={a.meta} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-border bg-surfaceAlt py-16">
        <div className="container-site">
          <h2 className="text-[1.8rem]">Other treatments</h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <TreatmentCard c={o} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
