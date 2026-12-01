/* eslint-disable @next/next/no-img-element -- a small vector logo */
import { Icon } from '@/components/ui/Icon';
import { SectionHead } from '@/components/ui/primitives';
import { siteClinic, siteHome } from '@/lib/content';

const TIMES = ['9:41 AM', '8:15 AM', '12:30 PM', '10:02 AM'];

/**
 * Phone mock-up of the WhatsApp messages a patient receives (booking confirmation and reminder, then the Review
 * Booster's thank-you and review invitation, all part of Clinic Complete). Always labelled as examples. Pure HTML/CSS.
 */
export function AfterVisit() {
  const a = siteHome.afterVisit;
  return (
    <section className="section overflow-hidden bg-sageSoft" aria-labelledby="after-visit">
      <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHead eyebrow={a.eyebrow} title={a.title} lead={a.lead} id="after-visit" />
          <ul className="-mt-3 grid gap-3 sm:grid-cols-2">
            {a.points.map((p) => (
              <li key={p} className="flex items-start gap-3 rounded-brand bg-surface p-4 font-semibold shadow-soft">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={3} /> {p}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-textSecondary">{a.note}</p>
        </div>

        <div className="relative mx-auto w-full max-w-[340px]">
          <figure className="overflow-hidden rounded-[2.4rem] border-[10px] border-navy bg-navy shadow-lift">
            <figcaption className="sr-only">Example WhatsApp conversation with the clinic</figcaption>
            <div className="flex items-center gap-3 bg-whatsapp px-4 py-3 text-onDark">
              <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-surface">
                <img src="/brand/logo.svg" alt="" width={24} height={30} loading="lazy" className="h-[30px] w-6" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[0.92rem] font-bold">{siteClinic.name.value}</span>
                <span className="block text-xs">Example messages</span>
              </span>
            </div>
            <ol className="space-y-3 bg-surfaceAlt px-3 py-4">
              {a.messages.map((m, i) => (
                <li key={m.when} className="reveal" style={{ transitionDelay: `${i * 140}ms` }}>
                  <p className="mb-1 text-center text-[0.7rem] font-bold uppercase tracking-wide text-textSecondary">{m.when}</p>
                  <div className="max-w-[92%] rounded-2xl rounded-tl-none bg-surface px-3 py-2 text-[0.87rem] leading-snug text-text shadow-soft">
                    {m.text}
                    <span className="mt-1 flex items-center justify-end gap-1 text-[0.66rem] text-textSecondary">
                      {TIMES[i % TIMES.length]}
                      <Icon name="check" className="h-3 w-3 text-primary" strokeWidth={3} />
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </figure>
        </div>
      </div>
    </section>
  );
}
