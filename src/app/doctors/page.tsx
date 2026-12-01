import Link from 'next/link';
import { BookButton } from '@/components/booking/BookButton';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { Icon } from '@/components/ui/Icon';
import { DraftBadge, Monogram } from '@/components/ui/primitives';
import { categories, getImage, siteDoctors, sitePages } from '@/lib/content';
import { physicianJsonLd, webPageJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';

const p = sitePages.doctors;
export const metadata = pageMetadata({ path: '/doctors', title: p.title, description: p.description, og: 'doctors' });

export default function DoctorsPage() {
  return (
    <>
      <PageHeader title={p.h1!} intro={p.intro} image={getImage('team-board')} crumbs={[{ name: 'Specialists', path: '/doctors' }]} />
      <JsonLd data={[webPageJsonLd('CollectionPage', '/doctors', p.title, p.description), ...siteDoctors.map(physicianJsonLd)]} />
      <section className="section">
        <div className="container-site grid gap-6">
          {siteDoctors.map((d, i) => {
            const treats = categories.filter((c) => c.doctors.includes(d.id));
            return (
              <article key={d.id} className="reveal card grid gap-6 p-6 shadow-soft sm:p-8 md:grid-cols-[auto_1fr]">
                <div className="flex justify-center md:block">
                  <Monogram initials={d.initials} tone={i} size="lg" />
                </div>
                <div className="min-w-0">
                  <p className="eyebrow">{d.specialty}</p>
                  <h2 className="mt-2 text-[1.9rem]">
                    <Link href={`/doctors/${d.slug}`} className="inline-flex min-h-[44px] items-center hover:text-primary">
                      {d.displayName}
                    </Link>{' '}
                    <DraftBadge status={d.status} />
                  </h2>
                  <p className="font-semibold text-textSecondary">{d.qualification}</p>
                  <p className="mt-3 max-w-2xl">{d.summary}</p>
                  {treats.length > 0 && (
                    <ul className="mt-5 flex flex-wrap gap-2" aria-label={`Treatments by ${d.displayName}`}>
                      {treats.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/treatments/${c.slug}`} className="chip">
                            <Icon name={c.icon} className="h-4 w-4 text-primary" /> {c.shortTitle}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <BookButton className="btn-cta" prefill={{ doctor: d.slug }}>
                      <Icon name="calendar-check" className="h-4 w-4" /> Book with {d.shortName}
                    </BookButton>
                    <Link href={`/doctors/${d.slug}`} className="btn-ghost">
                      Full profile<span className="sr-only"> of {d.displayName}</span> <Icon name="arrow-right" className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
