import { BookButton } from '@/components/booking/BookButton';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { Icon } from '@/components/ui/Icon';
import { DraftBadge } from '@/components/ui/primitives';
import { getImage, siteGallery, sitePages } from '@/lib/content';
import { galleryJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';
import { GalleryGrid } from './GalleryGrid';

const p = sitePages.gallery;
export const metadata = pageMetadata({ path: '/gallery', title: p.title, description: p.description, og: 'gallery' });

export default function GalleryPage() {
  const items = siteGallery.items.map((g) => ({ ...getImage(g.image), caption: g.caption, category: g.category }));
  // ImageGallery JSON-LD credits the clinic, so it only lists the clinic's OWN photos (stock images carry a credit).
  const own = items.filter((i) => !i.credit);
  return (
    <>
      {own.length > 0 && <JsonLd data={galleryJsonLd('/gallery', own)} />}
      <PageHeader title={p.h1!} intro={p.intro} crumbs={[{ name: 'Gallery', path: '/gallery' }]} badge={<DraftBadge status={siteGallery.status} />}>
        <BookButton className="btn-cta mt-6">
          <Icon name="calendar-check" className="h-4 w-4" /> Book a visit
        </BookButton>
      </PageHeader>
      <section className="section">
        <div className="container-site">
          <h2 className="sr-only">Photos</h2>
          <GalleryGrid items={items} categories={siteGallery.categories} />
        </div>
      </section>
    </>
  );
}
