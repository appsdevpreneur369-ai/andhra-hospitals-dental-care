import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookButton } from '@/components/booking/BookButton';
import { ArticleCard } from '@/components/cards';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { Icon } from '@/components/ui/Icon';
import { DraftBadge, Monogram } from '@/components/ui/primitives';
import { articles, categories, getDoctor, siteDoctors } from '@/lib/content';
import { DAY_SHORT, formatSession } from '@/lib/hours';
import { physicianJsonLd } from '@/lib/jsonld';
import { channels } from '@/lib/links';
import { pageMetadata } from '@/lib/seo';
import { SHOW_BADGES } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => siteDoctors.map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }: PageProps<'/doctors/[slug]'>) {
  const d = getDoctor((await params).slug);
  if (!d) return {};
  return pageMetadata({
    path: `/doctors/${d.slug}`,
    title: `${d.displayName}, ${d.titleSpecialty}{{inCity}}`,
    description: `${d.displayName} (${d.qualification}), ${d.specialty.toLowerCase()} at Andhra Hospitals Dental Care{{inCity}}. ${d.focusLine}. Book online.`,
    og: `doctor-${d.slug}`,
  });
}

export default async function DoctorPage({ params }: PageProps<'/doctors/[slug]'>) {
  const d = getDoctor((await params).slug);
  if (!d) notFound();
  const index = siteDoctors.findIndex((x) => x.id === d.id);
  const treats = categories.filter((c) => c.doctors.includes(d.id));
  const guides = articles.filter((a) => a.meta.reviewedBy === d.id);
  const others = siteDoctors.filter((x) => x.id !== d.id);
  const byAppointment = d.consultationStatus !== 'approved';
  return (
    <>
      <JsonLd data={physicianJsonLd(d)} />
      <PageHeader
        title={d.displayName}
        crumbs={[{ name: 'Specialists', path: '/doctors' }, { name: d.displayName, path: `/doctors/${d.slug}` }]}
        badge={<DraftBadge status={d.status} />}
        aside={
          <div className="hidden justify-center lg:flex">
            <Monogram initials={d.initials} tone={index} size="lg" className="!h-72 !w-60 !text-7xl shadow-lift" />
          </div>
        }
      >
        <Monogram initials={d.initials} tone={index} className="mt-4 !flex lg:!hidden" />
        <p className="mt-4 font-heading text-[1.35rem] text-primaryDeep">
          {d.specialty} · {d.qualification}
        </p>
        <p className="lead mt-3 max-w-2xl">{d.focusLine}.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <BookButton className="btn-cta" prefill={{ doctor: d.slug }}>
            <Icon name="calendar-check" className="h-4 w-4" /> Book with {d.shortName}
          </BookButton>
          {channels.call && (
            <a href={channels.call.href} className="btn-ghost">
              <Icon name="phone" className="h-4 w-4" /> {channels.call.display}
            </a>
          )}
        </div>
      </PageHeader>

      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div className="min-w-0">
            <h2>About {d.shortName}</h2>
            <div className="prose-site mt-5">
              {d.bio.map((b) => (
                <p key={b.slice(0, 24)}>{b}</p>
              ))}
            </div>
            <h2 className="mt-10 text-[1.7rem]">Areas of focus</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {d.focus.map((f) => (
                <li key={f} className="flex items-center gap-3 rounded-brand bg-sageSoft px-4 py-3.5 font-semibold">
                  <Icon name="badge-check" className="h-5 w-5 shrink-0 text-primary" /> {f}
                </li>
              ))}
            </ul>
            {d.registrationNumber && <p className="mt-8 text-sm text-textSecondary">Dental Council registration no. {d.registrationNumber}</p>}
            {!d.registrationNumber && SHOW_BADGES && (
              <p className="mt-8 text-sm text-textSecondary">
                Dental Council registration number: to be published. <DraftBadge status="placeholder" />
              </p>
            )}
          </div>
          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <div className="card overflow-hidden shadow-soft">
              <h2 className="bg-primaryDeep px-6 py-4 text-xl !text-onDark">Consultation</h2>
              {byAppointment ? (
                <p className="px-6 py-5">
                  By appointment. Book online or call the clinic to confirm the next visit with {d.shortName}. <DraftBadge status={d.consultationStatus} />
                </p>
              ) : (
                <ul className="space-y-2 px-6 py-5 text-textSecondary">
                  {d.consultation.map((c, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span className="font-semibold text-text">
                        {DAY_SHORT[c.days[0]]}
                        {c.days.length > 1 && `–${DAY_SHORT[c.days[c.days.length - 1]]}`}
                      </span>
                      <span className="text-right">{formatSession(c)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {treats.length > 0 && (
              <div className="card p-6 shadow-soft">
                <h2 className="text-xl">Treatments</h2>
                <ul className="mt-2">
                  {treats.map((c) => (
                    <li key={c.slug} className="border-b border-border last:border-0">
                      <Link href={`/treatments/${c.slug}`} className="flex min-h-[48px] items-center gap-3 font-semibold hover:text-primary">
                        <Icon name={c.icon} className="h-5 w-5 shrink-0 text-primary" /> <span className="flex-1">{c.title}</span>
                        <Icon name="chevron-right" className="h-4 w-4 shrink-0 text-primary" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>

      {guides.length > 0 && (
        <section className="section !pt-0">
          <div className="container-site">
            <h2 className="mb-8 text-[1.8rem]">Guides in this field</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((a) => (
                <ArticleCard key={a.meta.slug} a={a.meta} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-border bg-surfaceAlt py-14">
        <div className="container-site">
          <h2 className="text-[1.8rem]">Other specialists at the clinic</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.id}>
                <Link href={`/doctors/${o.slug}`} className="card flex h-full items-center gap-4 p-4 hover:border-primary">
                  <Monogram initials={o.initials} tone={siteDoctors.indexOf(o)} size="sm" />
                  <span>
                    <span className="block font-heading text-lg">{o.displayName}</span>
                    <span className="block text-sm text-textSecondary">{o.specialty}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
