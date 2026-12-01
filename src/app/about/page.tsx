import Image from 'next/image';
import Link from 'next/link';
import { BookButton } from '@/components/booking/BookButton';
import { DoctorCard } from '@/components/cards';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { GoogleBadge } from '@/components/sections/GoogleReviews';
import { Icon } from '@/components/ui/Icon';
import { DraftBadge, SectionHead, SectionHeadRow } from '@/components/ui/primitives';
import { getImage, siteAbout, siteDoctors, sitePages, sitePlan } from '@/lib/content';
import { contentReviews } from '@/lib/google-reviews';
import { webPageJsonLd } from '@/lib/jsonld';
import { patientBenefits } from '@/lib/plan';
import { pageMetadata } from '@/lib/seo';
import { fill } from '@/lib/vars';

const p = sitePages.about;
export const metadata = pageMetadata({ path: '/about', title: p.title, description: p.description, og: 'about' });

export default function AboutPage() {
  const a = siteAbout;
  const story = getImage(a.story.image);
  const art = getImage('tooth-art');
  const google = contentReviews();
  return (
    <>
      <JsonLd data={webPageJsonLd('AboutPage', '/about', p.title, p.description)} />
      <PageHeader title={p.h1!} intro={p.intro} image={getImage(a.headerImage)} crumbs={[{ name: 'About', path: '/about' }]} badge={<DraftBadge status={a.status} />}>
        <div className="mt-7 flex flex-wrap gap-3">
          <BookButton className="btn-cta">
            <Icon name="calendar-check" className="h-4 w-4" /> Book appointment
          </BookButton>
          <Link href="/gallery" className="btn-ghost">
            See the clinic <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        </div>
      </PageHeader>

      <section className="section">
        <div className="container-site grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="eyebrow">Our approach</p>
            <h2 className="mt-4">{a.story.title}</h2>
            {a.story.paragraphs.map((t, i) => (
              <p key={t.slice(0, 20)} className={i === 0 ? 'mt-6 text-[1.2rem] font-semibold leading-relaxed text-text' : 'mt-4 text-textSecondary'}>
                {fill(t)}
              </p>
            ))}
          </div>
          <div className="relative mx-auto w-full max-w-[480px] pb-12 pr-10">
            <Image src={story.src} alt={story.alt} width={story.width} height={story.height} sizes="(min-width:1024px) 440px, 90vw" className="aspect-[4/5] w-full rounded-arch object-cover shadow-lift" style={{ objectPosition: story.objectPosition }} />
            <Image src={art.src} alt={art.alt} width={art.width} height={art.height} sizes="200px" className="absolute bottom-0 right-0 aspect-square w-[42%] rounded-brand border-[5px] border-surface object-cover shadow-lift" />
          </div>
        </div>
      </section>

      <section className="section bg-surfaceAlt" aria-labelledby="team">
        <div className="container-site">
          <SectionHeadRow eyebrow="Our team" title="The specialists you will meet" id="team" href="/doctors" link="Full profiles" />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {siteDoctors.map((d) => (
              <li key={d.id}>
                <DoctorCard d={d} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container-site">
          <SectionHead eyebrow="Our promise" title={a.values.title} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {a.values.items.map((v) => (
              <li key={v.title} className="reveal card p-6 shadow-soft">
                <span className="icon-tile">
                  <Icon name={v.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5">{v.title}</h3>
                <p className="mt-2 text-[0.96rem] text-textSecondary">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="on-dark relative overflow-hidden bg-navy py-14 text-onDark sm:py-20" aria-labelledby="first-visit">
        <div aria-hidden="true" className="bg-glow pointer-events-none absolute inset-0" />
        <div className="container-site relative">
          <SectionHead eyebrow={a.visit.eyebrow} title={a.visit.title} id="first-visit" onDark />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {a.visit.steps.map((s, i) => (
              <li key={s.title} className="rounded-brand border border-onDark/15 bg-onDark/5 p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold font-heading text-lg text-navy">{i + 1}</span>
                <h3 className="mt-4 !text-onDark">{s.title}</h3>
                <p className="mt-2 text-onDarkMuted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-sageSoft">
        <div className="container-site grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHead eyebrow="Online and on your phone" title={a.benefits.title} lead={a.benefits.lead} className="!mb-6" />
            {google && <GoogleBadge initial={google} className="w-fit border border-border" />}
          </div>
          <div>
            <ul className="grid gap-3">
              {patientBenefits(sitePlan).map((b) => (
                <li key={b} className="flex gap-3 rounded-brand bg-surface px-5 py-3.5 shadow-soft">
                  <Icon name="check" className="mt-1 h-5 w-5 shrink-0 text-primary" strokeWidth={2.8} /> {b}
                </li>
              ))}
            </ul>
            <BookButton className="btn-cta mt-8">
              <Icon name="calendar-check" className="h-4 w-4" /> Book an appointment
            </BookButton>
          </div>
        </div>
      </section>
    </>
  );
}
