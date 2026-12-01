import Image from 'next/image';
import Link from 'next/link';
import { PageHeader } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { ToothChart } from '@/components/sections/ToothChart';
import { chartConcerns } from '@/lib/chart';
import { getImage, sitePages } from '@/lib/content';
import { faqJsonLd, webPageJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';
import { TEETH, TOOTH_TYPES, type ToothType } from '@/lib/teeth';

const p = sitePages.toothChart;
export const metadata = pageMetadata({ path: '/tooth-chart', title: p.title, description: p.description, og: 'tooth-chart' });

const QUESTIONS = [
  { q: 'How many teeth does an adult have?', a: 'A full adult set is 32 teeth: 8 incisors, 4 canines, 8 premolars and 12 molars, of which 4 are wisdom teeth. Many adults have fewer than 32 because wisdom teeth are missing or have been removed.' },
  { q: 'What is the difference between Universal and FDI tooth numbers?', a: 'The Universal system counts 1 to 32, starting at the upper right wisdom tooth and ending at the lower right one. The FDI system uses two digits: the first is the quarter of the mouth (1 to 4) and the second is the position counted from the middle (1 to 8).' },
  { q: 'Which numbers are the wisdom teeth?', a: 'In the Universal system they are 1, 16, 17 and 32. In the FDI system they are 18, 28, 38 and 48.' },
];

export default function ToothChartPage() {
  const wall = getImage('tooth-chart-wall');
  return (
    <>
      <JsonLd data={[webPageJsonLd('MedicalWebPage', '/tooth-chart', p.title, p.description), faqJsonLd(QUESTIONS)]} />
      <PageHeader title={p.h1!} intro={p.intro} image={wall} crumbs={[{ name: 'Tooth chart', path: '/tooth-chart' }]} />

      <section className="on-dark relative overflow-hidden bg-primaryDeep py-12 sm:py-16" aria-labelledby="chart">
        <div aria-hidden="true" className="bg-glow pointer-events-none absolute inset-0" />
        <div className="container-site relative">
          <h2 id="chart" className="mb-8 !text-onDark">
            Tap a tooth
          </h2>
          <ToothChart concerns={chartConcerns()} />
        </div>
      </section>

      <section className="section" aria-labelledby="types">
        <div className="container-site">
          <h2 id="types">The five kinds of teeth</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(Object.keys(TOOTH_TYPES) as ToothType[]).map((k) => (
              <li key={k} className="card p-5 shadow-soft">
                <h3>{TOOTH_TYPES[k].label}</h3>
                <p className="mt-2 text-[0.95rem] text-textSecondary">{TOOTH_TYPES[k].job}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section !pt-0" aria-labelledby="table">
        <div className="container-site grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0">
            <h2 id="table">Tooth numbering table</h2>
            {/* Focusable so keyboard users can scroll it on narrow screens. */}
            <div className="mt-6 overflow-x-auto rounded-brand border border-border bg-surface" tabIndex={0} role="region" aria-label="Table of all 32 teeth">
              <table className="w-full text-left text-[0.95rem]">
                <caption className="sr-only">The 32 adult teeth with Universal and FDI numbers</caption>
                <thead className="bg-sageSoft">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      Universal
                    </th>
                    <th scope="col" className="px-4 py-3">
                      FDI
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Tooth
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {TEETH.map((t) => (
                    <tr key={t.universal}>
                      <th scope="row" className="px-4 py-2.5 font-bold">
                        {t.universal}
                      </th>
                      <td className="px-4 py-2.5">{t.fdi}</td>
                      <td className="px-4 py-2.5">{t.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-[1.7rem]">Questions</h2>
            <dl className="mt-6 space-y-5">
              {QUESTIONS.map((f) => (
                <div key={f.q} className="card p-5">
                  <dt className="font-bold">{f.q}</dt>
                  <dd className="mt-2 text-textSecondary">{f.a}</dd>
                </div>
              ))}
            </dl>
            <figure className="mt-6">
              <Image src={wall.src} alt={wall.alt} width={wall.width} height={wall.height} sizes="(min-width:1024px) 460px, 100vw" className="h-auto w-full rounded-brand" />
              <figcaption className="mt-2 text-sm text-textSecondary">The chart on our waiting-room wall.</figcaption>
            </figure>
            <Link href="/treatments" className="btn-ghost mt-6">
              Explore treatments
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
