import { BookButton } from '@/components/booking/BookButton';
import { TreatmentCard } from '@/components/cards';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { Icon } from '@/components/ui/Icon';
import { categories, getImage, sitePages, siteRouting, siteServices } from '@/lib/content';
import { webPageJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';

const p = sitePages.treatments;
export const metadata = pageMetadata({ path: '/treatments', title: p.title, description: p.description, og: 'treatments' });

export default function TreatmentsPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd('CollectionPage', '/treatments', p.title, p.description)} />
      <PageHeader title={p.h1!} intro={p.intro} image={getImage('treatment-chair')} crumbs={[{ name: 'Treatments', path: '/treatments' }]}>
        <ul className="mt-7 flex flex-wrap gap-2" aria-label="Common reasons to visit">
          {siteRouting.problems.slice(0, 5).map((pr) => (
            <li key={pr.id}>
              <BookButton prefill={{ problem: pr.id }} className="chip text-left">
                <Icon name={pr.icon} className="h-4 w-4 shrink-0 text-primary" /> {pr.label}
              </BookButton>
            </li>
          ))}
        </ul>
      </PageHeader>
      <section className="section">
        <div className="container-site">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c.slug}>
                <TreatmentCard c={c} headingLevel="h2" />
              </li>
            ))}
          </ul>
          <p className="mt-10 flex max-w-2xl gap-3 rounded-brand bg-sageSoft px-5 py-4 text-text">
            <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-primary" /> {siteServices.priceNote}
          </p>
        </div>
      </section>
    </>
  );
}
