import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookButton } from '@/components/booking/BookButton';
import { DoctorMini } from '@/components/cards';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { Icon } from '@/components/ui/Icon';
import { DraftBadge } from '@/components/ui/primitives';
import { articles, getArticle, getCategory, getDoctorById, getImage } from '@/lib/content';
import { articleJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';
import { SHOW_BADGES } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => articles.map((a) => ({ slug: a.meta.slug }));

export async function generateMetadata({ params }: PageProps<'/patient-education/[slug]'>) {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return pageMetadata({ path: `/patient-education/${a.meta.slug}`, title: a.meta.title, description: a.meta.description, type: 'article', og: `guide-${a.meta.slug}` });
}

export default async function ArticlePage({ params }: PageProps<'/patient-education/[slug]'>) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const m = a.meta;
  const path = `/patient-education/${m.slug}`;
  const img = getImage(m.image);
  const reviewer = getDoctorById(m.reviewedBy);
  const treatment = getCategory(m.related);
  const more = articles.filter((x) => x.meta.slug !== m.slug);
  return (
    <>
      <JsonLd data={articleJsonLd({ path, title: m.title, description: m.description, datePublished: m.datePublished, image: m.image, wordCount: a.words })} />
      <PageHeader title={m.title} intro={m.description} crumbs={[{ name: 'Health guides', path: '/patient-education' }, { name: m.category, path }]} badge={<DraftBadge status={m.status} />}>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-textSecondary">
          <span>{m.readingMinutes} min read</span>
          <time dateTime={m.datePublished}>{new Date(m.datePublished).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time>
          {reviewer && m.reviewStatus === 'reviewed' && <span>Reviewed by {reviewer.displayName}</span>}
          {reviewer && m.reviewStatus !== 'reviewed' && SHOW_BADGES && <span>Review by {reviewer.displayName} pending</span>}
        </p>
      </PageHeader>
      <article className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0">
            <Image src={img.src} alt={img.alt} width={img.width} height={img.height} loading="eager" sizes="(min-width:1024px) 672px, 100vw" className="mb-10 aspect-[16/9] w-full max-w-prose rounded-brand object-cover shadow-soft" style={{ objectPosition: img.objectPosition }} />
            <div className="prose-site" dangerouslySetInnerHTML={{ __html: a.html }} />
          </div>
          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            {reviewer && <DoctorMini d={reviewer} />}
            {treatment && (
              <Link href={`/treatments/${treatment.slug}`} className="card flex min-h-[72px] items-center gap-4 p-4 hover:border-primary">
                <span className="icon-tile">
                  <Icon name={treatment.icon} className="h-6 w-6" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm text-textSecondary">Related treatment</span>
                  <span className="block font-bold">{treatment.title}</span>
                </span>
                <Icon name="arrow-right" className="h-4 w-4 text-primary" />
              </Link>
            )}
            <div className="on-dark rounded-brand bg-navy p-6 text-onDark">
              <p className="font-heading text-xl text-onDark">Something bothering you?</p>
              <p className="mt-1 text-[0.95rem] text-onDarkMuted">An examination is the quickest way to know what is going on.</p>
              <BookButton className="btn-cta mt-5 w-full" prefill={treatment ? { treatment: treatment.slug } : undefined}>
                Book a check-up
              </BookButton>
            </div>
          </aside>
        </div>
      </article>
      <section className="border-t border-border bg-surfaceAlt py-14">
        <div className="container-site">
          <h2 className="text-2xl">More guides</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((x) => (
              <li key={x.meta.slug}>
                <Link href={`/patient-education/${x.meta.slug}`} className="card flex min-h-[64px] items-center justify-between gap-3 px-4 py-3 font-semibold text-primaryDeep hover:border-primary">
                  {x.meta.title} <Icon name="chevron-right" className="h-4 w-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
