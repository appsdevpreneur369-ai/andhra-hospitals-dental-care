import { ArticleCard } from '@/components/cards';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { articles, getImage, sitePages } from '@/lib/content';
import { webPageJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';

const p = sitePages.education;
export const metadata = pageMetadata({ path: '/patient-education', title: p.title, description: p.description, og: 'education' });

export default function EducationPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd('CollectionPage', '/patient-education', p.title, p.description)} />
      <PageHeader title={p.h1!} intro={p.intro} image={getImage('waiting-library')} crumbs={[{ name: 'Health guides', path: '/patient-education' }]} />
      <section className="section">
        <div className="container-site">
          <h2 className="sr-only">Guides</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <li key={a.meta.slug}>
                <ArticleCard a={a.meta} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
