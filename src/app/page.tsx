import Link from 'next/link';
import { BookButton } from '@/components/booking/BookButton';
import { ArticleCard, DoctorCard, specialistNames, TreatmentCard } from '@/components/cards';
import { AfterVisit } from '@/components/sections/AfterVisit';
import { ClinicTour } from '@/components/sections/ClinicTour';
import { EmergencyLine } from '@/components/sections/EmergencyLine';
import { Hero } from '@/components/sections/Hero';
import { Journeys } from '@/components/sections/Journeys';
import { ReviewsBlock } from '@/components/sections/ReviewsBlock';
import { ToothChart } from '@/components/sections/ToothChart';
import { VisitCard } from '@/components/sections/VisitCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { Icon, WhatsAppIcon } from '@/components/ui/Icon';
import { Accordion, SectionHead, SectionHeadRow } from '@/components/ui/primitives';
import { Sunburst } from '@/components/ui/Sunburst';
import { chartConcerns } from '@/lib/chart';
import { articles, categories, getCategory, getImage, siteDoctors, siteFaqs, siteGallery, siteHome, sitePages, sitePlan } from '@/lib/content';
import { contentReviews } from '@/lib/google-reviews';
import { webPageJsonLd } from '@/lib/jsonld';
import { channels, directionsHref, generalWhatsappHref } from '@/lib/links';
import { hasFeature } from '@/lib/plan';
import { pageMetadata } from '@/lib/seo';
import { fill } from '@/lib/vars';

const p = sitePages.home;
export const metadata = pageMetadata({ path: '/', title: p.title, description: p.description, absoluteTitle: true });

const TOUR = ['reception-desk', 'waiting-lounge', 'treatment-chair', 'tooth-chart-wall', 'consultation-desk', 'treatment-room-wide', 'waiting-library', 'clinic-front'];

export default function HomePage() {
  const h = siteHome;
  const homeFaqs = siteFaqs.items.filter((f) => f.home);
  const tour = TOUR.map((id) => {
    const img = getImage(id);
    const caption = siteGallery.items.find((g) => g.image === id)?.caption ?? img.alt;
    return { src: img.src, alt: img.alt, width: img.width, height: img.height, caption, objectPosition: img.objectPosition };
  });
  const journeys = h.journeys.tabs.map((slug) => {
    const c = getCategory(slug)!;
    return { slug, title: c.shortTitle, icon: c.icon, tagline: c.tagline, who: `With ${specialistNames(c)}`, steps: c.steps };
  });
  const [big1, big2, ...rest] = categories;

  const quick = [
    { icon: 'calendar-check', label: 'Book a visit', sub: 'Pick a day and time', book: true as const },
    channels.call && { icon: 'phone', label: 'Call the clinic', sub: channels.call.display, href: channels.call.href },
    generalWhatsappHref
      ? { icon: 'whatsapp', label: 'WhatsApp', sub: 'Quick questions', href: generalWhatsappHref, external: true }
      : { icon: 'tooth', label: 'Find your tooth', sub: 'Interactive chart', href: '/tooth-chart' },
    directionsHref
      ? { icon: 'navigation', label: 'Directions', sub: 'Open in Maps', href: directionsHref, external: true }
      : { icon: 'siren', label: 'In pain today?', sub: 'First-aid steps', href: '/emergency' },
  ].filter(Boolean) as { icon: string; label: string; sub: string; href?: string; external?: boolean; book?: true }[];

  return (
    <>
      <JsonLd data={webPageJsonLd('WebPage', '/', p.title, p.description)} />
      <Hero google={contentReviews()} />

      {/* ---------- Quick actions (overlap the hero) ---------- */}
      <section aria-label="Quick actions" className="container-site relative z-10 -mt-12">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {quick.map((q) => {
            const inner = (
              <>
                <span className="icon-tile transition-colors group-hover:bg-cta group-hover:text-onDark">{q.icon === 'whatsapp' ? <WhatsAppIcon className="h-6 w-6" /> : <Icon name={q.icon} className="h-6 w-6" />}</span>
                <span className="min-w-0 text-left">
                  <span className="block font-heading text-[1.05rem] leading-tight text-text">{q.label}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-textSecondary">{q.sub}</span>
                </span>
              </>
            );
            const cls = 'group card flex h-full w-full flex-col items-start gap-3 p-4 shadow-lift transition-all duration-200 hover:-translate-y-1 hover:border-primary sm:flex-row sm:items-center';
            return (
              <li key={q.label}>
                {q.book ? (
                  <BookButton className={cls}>{inner}</BookButton>
                ) : q.external || q.href!.startsWith('tel:') ? (
                  <a href={q.href} className={cls} {...(q.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {inner}
                  </a>
                ) : (
                  <Link href={q.href!} className={cls}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* ---------- Concerns ---------- */}
      <section className="section" aria-labelledby="concerns">
        <div className="container-site">
          <SectionHead eyebrow={h.concerns.eyebrow} title={h.concerns.title} lead={h.concerns.lead} id="concerns" center />
          <ul className="mx-auto grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {chartConcerns().map((c, i) => (
              <li key={c.id} className="reveal" style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
                <BookButton prefill={{ problem: c.id }} className="group card flex h-full min-h-[76px] w-full items-center gap-4 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-cta hover:shadow-soft">
                  <span className="icon-tile transition-colors group-hover:bg-ctaSoft group-hover:text-cta">
                    <Icon name={c.icon} className="h-6 w-6" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-bold leading-snug">{c.label}</span>
                    <span className="block text-sm text-textSecondary">{c.who}</span>
                  </span>
                  <Icon name="arrow-right" className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
                </BookButton>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Specialists ---------- */}
      <section className="section scroll-mt-20 bg-surfaceAlt" id="specialists" aria-labelledby="specialists-title">
        <div className="container-site">
          <SectionHeadRow eyebrow={h.specialists.eyebrow} title={fill(h.specialists.title)} lead={h.specialists.lead} id="specialists-title" href="/doctors" link="All specialists" />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {siteDoctors.map((d) => (
              <li key={d.id}>
                <DoctorCard d={d} />
              </li>
            ))}
          </ul>
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-brand border border-border bg-border lg:grid-cols-4">
            {h.stats.items.map((s) => (
              <div key={s.label} className="flex flex-col bg-surface p-5 sm:p-6">
                <dt className="order-2 mt-2 flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.08em] text-primary">
                  <Icon name={s.icon} className="h-4 w-4 shrink-0" /> {s.label}
                </dt>
                <dd className="order-1 font-heading text-[2rem] leading-none text-primaryDeep sm:text-[2.6rem]">{fill(s.value)}</dd>
                <dd className="order-3 mt-1.5 text-sm text-textSecondary">{s.sub}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- Treatments ---------- */}
      <section className="section defer-render" aria-labelledby="treatments">
        <div className="container-site">
          <SectionHeadRow eyebrow={h.treatments.eyebrow} title={h.treatments.title} lead={h.treatments.lead} id="treatments" href="/treatments" link={`All ${categories.length} treatments`} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[big1, big2].map((c) => (
              <li key={c.slug} className="lg:col-span-2">
                <TreatmentCard c={c} />
              </li>
            ))}
            {rest.slice(0, 4).map((c) => (
              <li key={c.slug}>
                <TreatmentCard c={c} />
              </li>
            ))}
          </ul>
          <ul className="mt-5 flex flex-wrap gap-2">
            {rest.slice(4).map((c) => (
              <li key={c.slug}>
                <Link href={`/treatments/${c.slug}`} className="chip">
                  <Icon name={c.icon} className="h-5 w-5 text-primary" /> {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Tooth chart (signature) ---------- */}
      <section className="on-dark defer-render relative overflow-hidden bg-primaryDeep py-14 sm:py-20" aria-labelledby="tooth-chart">
        <div aria-hidden="true" className="bg-glow pointer-events-none absolute inset-0" />
        <Sunburst className="pointer-events-none absolute -left-40 bottom-[-10rem] h-[30rem] w-[30rem] text-gold/20" />
        <div className="container-site relative">
          <SectionHead eyebrow={h.toothChart.eyebrow} title={h.toothChart.title} lead={h.toothChart.lead} id="tooth-chart" onDark />
          <ToothChart concerns={chartConcerns()} />
          <Link href="/tooth-chart" className="btn-dark-ghost mt-8">
            {h.toothChart.linkLabel} <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ---------- Journeys ---------- */}
      <section className="section defer-render bg-surfaceAlt" aria-labelledby="journeys">
        <div className="container-site">
          <SectionHead eyebrow={h.journeys.eyebrow} title={h.journeys.title} lead={h.journeys.lead} id="journeys" />
          <Journeys items={journeys} />
        </div>
      </section>

      {/* ---------- Why ---------- */}
      <section className="section defer-render" aria-labelledby="why">
        <div className="container-site">
          <SectionHead eyebrow={h.why.eyebrow} title={h.why.title} id="why" />
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {h.why.points.map((w) => (
              <li key={w.title} className="reveal flex gap-4">
                <span className="relative flex h-14 w-14 shrink-0 items-center justify-center text-gold">
                  <Sunburst filled points={20} inner={82} className="absolute inset-0 h-14 w-14 opacity-25" />
                  <Icon name={w.icon} className="relative h-6 w-6 text-primaryDeep" />
                </span>
                <div>
                  <h3>{w.title}</h3>
                  <p className="mt-1.5 text-textSecondary">{fill(w.text)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {hasFeature(sitePlan, 'whatsappReminders') && <AfterVisit />}

      <ReviewsBlock />

      {/* ---------- Clinic tour ---------- */}
      <section className="section defer-render" aria-labelledby="tour">
        <div className="container-site">
          <SectionHeadRow eyebrow={h.tour.eyebrow} title={h.tour.title} lead={h.tour.lead} id="tour" href="/gallery" link="Full gallery" />
          <ClinicTour photos={tour} />
        </div>
      </section>

      <section className="container-site">
        <EmergencyLine />
      </section>

      {/* ---------- Learn ---------- */}
      <section className="section defer-render" aria-labelledby="education">
        <div className="container-site">
          <SectionHeadRow eyebrow={h.education.eyebrow} title={h.education.title} lead={h.education.lead} id="education" href="/patient-education" link="All guides" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, 3).map((a) => (
              <ArticleCard key={a.meta.slug} a={a.meta} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FAQ + Visit ---------- */}
      <section className="section defer-render bg-surfaceAlt">
        <div className="container-site grid gap-14 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionHead eyebrow={h.faq.eyebrow} title={h.faq.title} id="faq" />
            <Accordion items={homeFaqs.map((f) => ({ q: fill(f.q), a: fill(f.a) }))} name="home-faq" />
            <Link href="/faqs" className="mt-4 inline-flex min-h-[44px] items-center gap-1 font-bold text-primary hover:underline">
              More questions <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </div>
          <div>
            <SectionHead eyebrow={h.visit.eyebrow} title={h.visit.title} lead={fill(h.visit.lead!)} />
            <VisitCard />
          </div>
        </div>
      </section>
    </>
  );
}
