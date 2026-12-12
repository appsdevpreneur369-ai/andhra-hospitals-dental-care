import { DoctorMini } from '@/components/doctor';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { Icon } from '@/components/ui/Icon';
import { OpenStatus } from '@/components/ui/OpenStatus';
import { siteClinic, sitePages, sitePlan } from '@/lib/content';
import { webPageJsonLd } from '@/lib/jsonld';
import { channels, portal } from '@/lib/links';
import { patientBenefits } from '@/lib/plan';
import { pageMetadata } from '@/lib/seo';
import { BookPageWizard } from './BookPageWizard';

const p = sitePages.book;
export const metadata = pageMetadata({ path: '/book', title: p.title, description: p.description, og: 'book' });

export default function BookPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd('WebPage', '/book', p.title, p.description)} />
      <PageHeader title={p.h1!} intro={p.intro} crumbs={[{ name: 'Book', path: '/book' }]} />
      <section className="section !pt-10">
        <div className="container-site grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div className="card min-h-[560px] min-w-0 p-5 shadow-lift sm:p-8">
            <BookPageWizard />
          </div>
          <aside className="space-y-5">
            <DoctorMini />
            <div className="card p-6 shadow-soft">
              <h2 className="text-xl">Clinic hours</h2>
              <OpenStatus hours={siteClinic.hours.days} timeZone={siteClinic.timezone} className="mt-2" />
              {channels.call && (
                <p className="mt-4 text-[0.95rem] text-textSecondary">
                  Prefer to talk?{' '}
                  <a href={channels.call.href} className="inline-flex min-h-[44px] items-center font-semibold text-primary underline">
                    Call {channels.call.display}
                  </a>
                </p>
              )}
            </div>
            <div className="card p-6 shadow-soft">
              <h2 className="text-xl">After you book</h2>
              <ul className="mt-3 space-y-2 text-[0.95rem]">
                {patientBenefits(sitePlan).map((b) => (
                  <li key={b} className="flex gap-2.5">
                    <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-primary" strokeWidth={2.8} /> {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-6 shadow-soft">
              <h2 className="text-xl">Already a patient?</h2>
              <p className="mt-1 text-[0.95rem] text-textSecondary">See or manage your appointments on the clinic&apos;s ClinicFlow247 page.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={portal('login')} className="btn-ghost !min-h-[44px] !px-4 text-sm" rel="nofollow">
                  <Icon name="log-in" className="h-4 w-4" /> Sign in
                </a>
                <a href={portal('register')} className="btn-ghost !min-h-[44px] !px-4 text-sm" rel="nofollow">
                  <Icon name="user-plus" className="h-4 w-4" /> Register
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
