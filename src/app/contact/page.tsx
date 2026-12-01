import { BookButton } from '@/components/booking/BookButton';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { VisitCard } from '@/components/sections/VisitCard';
import { Icon, WhatsAppIcon } from '@/components/ui/Icon';
import { DraftBadge } from '@/components/ui/primitives';
import { getImage, siteClinic, sitePages } from '@/lib/content';
import { webPageJsonLd } from '@/lib/jsonld';
import { channels, directionsHref, generalWhatsappHref, mapsApproximate } from '@/lib/links';
import { pageMetadata } from '@/lib/seo';
import { SHOW_BADGES } from '@/lib/site';

const p = sitePages.contact;
export const metadata = pageMetadata({ path: '/contact', title: p.title, description: p.description, og: 'contact' });

export default function ContactPage() {
  const c = siteClinic;
  return (
    <>
      <JsonLd data={webPageJsonLd('ContactPage', '/contact', p.title, p.description)} />
      <PageHeader title={p.h1!} intro={p.intro} image={getImage('clinic-front')} crumbs={[{ name: 'Contact', path: '/contact' }]}>
        <div className="mt-7 flex flex-wrap gap-3">
          {channels.call && (
            <a href={channels.call.href} className="btn-cta">
              <Icon name="phone" className="h-4 w-4" /> Call {channels.call.display}
            </a>
          )}
          {directionsHref && (
            <a href={directionsHref} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <Icon name="navigation" className="h-4 w-4" /> Get directions
            </a>
          )}
        </div>
      </PageHeader>
      <section className="section">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-6">
            <div className="card p-6 shadow-soft sm:p-8">
              <h2 className="text-[1.8rem]">Get in touch</h2>
              <ul className="mt-5 space-y-4">
                {channels.call && (
                  <li className="flex items-center gap-3">
                    <span className="icon-tile">
                      <Icon name="phone" />
                    </span>
                    <span>
                      <span className="block text-sm text-textSecondary">Phone</span>
                      <a href={channels.call.href} className="inline-flex min-h-[44px] items-center text-lg font-bold text-primary underline">
                        {channels.call.display}
                      </a>
                    </span>
                  </li>
                )}
                {channels.email && (
                  <li className="flex items-center gap-3">
                    <span className="icon-tile">
                      <Icon name="mail" />
                    </span>
                    <a href={channels.email.href} className="inline-flex min-h-[44px] items-center font-bold text-primary underline">
                      {channels.email.display}
                    </a>
                  </li>
                )}
                <li className="flex items-start gap-3">
                  <span className="icon-tile">
                    <Icon name="calendar-check" />
                  </span>
                  <span>
                    <span className="block text-sm text-textSecondary">Online</span>
                    <span className="block">Book any time, even when the clinic is closed.</span>
                  </span>
                </li>
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <BookButton className="btn-cta">
                  <Icon name="calendar-check" className="h-4 w-4" /> Book online
                </BookButton>
                {generalWhatsappHref && (
                  <a href={generalWhatsappHref} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                    <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                  </a>
                )}
              </div>
              {SHOW_BADGES && c.email.status === 'placeholder' && (
                <p className="mt-4 text-sm text-textSecondary">
                  <DraftBadge status="placeholder" /> Clinic email and WhatsApp to be confirmed.
                </p>
              )}
            </div>

            <div className="on-dark rounded-brand bg-navy p-6 text-onDark sm:p-8">
              <h2 className="text-2xl !text-onDark">Finding us</h2>
              <ol className="mt-5 space-y-4">
                {c.maps.wayfinding.map((w, i) => (
                  <li key={w.text} className="flex gap-3 text-onDarkMuted">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-navy">{i + 1}</span>
                    {w.text}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="sr-only">Timings and map</h2>
            <VisitCard />
            {directionsHref && mapsApproximate && (
              <p className="flex gap-2 text-sm text-textSecondary">
                <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" /> The map shows the area; the clinic&apos;s exact pin will be added soon. <DraftBadge status={c.maps.status} />
              </p>
            )}
            <p className="text-sm text-textSecondary">Festival days may differ. Please call ahead on a holiday.</p>
          </div>
        </div>
      </section>
    </>
  );
}
