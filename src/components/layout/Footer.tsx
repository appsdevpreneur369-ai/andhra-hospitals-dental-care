import Link from 'next/link';
import { siteBrand, siteClinic, siteHome, siteNav, sitePlanFile } from '@/lib/content';
import { hoursSummary } from '@/lib/hours';
import { channels, directionsHref, resolveHref } from '@/lib/links';
import { showsPoweredBy } from '@/lib/plan-matrix.mjs';
import { fullAddress, hasAddress } from '@/lib/vars';
import { BookButton } from '../booking/BookButton';
import { DraftBadge } from '../ui/primitives';
import { Icon } from '../ui/Icon';
import { Sunburst } from '../ui/Sunburst';
import { Logo } from './Logo';
import { SocialLinks } from './SocialLinks';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark defer-render relative overflow-hidden bg-navy pb-28 text-onDarkMuted md:pb-10">
      <Sunburst className="pointer-events-none absolute -right-32 -top-32 h-[26rem] w-[26rem] text-gold/15" />
      <div className="container-site relative">
        <div className="grid gap-8 border-b border-onDark/10 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="text-balance font-heading text-[1.7rem] leading-tight text-onDark sm:text-[2.4rem]">{siteHome.cta.title}</p>
            <p className="mt-3 max-w-xl text-lg">{siteHome.cta.lead}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <BookButton className="btn-cta">
              <Icon name="calendar-check" className="h-4 w-4" /> {siteHome.cta.button}
            </BookButton>
            {channels.call && (
              <a href={channels.call.href} className="btn-dark-ghost">
                <Icon name="phone" className="h-4 w-4" /> {channels.call.display}
              </a>
            )}
          </div>
        </div>
        <div className="grid gap-12 pt-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo name={siteBrand.wordmark.primary} secondary={siteBrand.wordmark.secondary} onDark />
            <p className="mt-5 max-w-sm">{siteClinic.description.value}</p>
            <address className="mt-6 space-y-3 not-italic">
              <p className="flex gap-3">
                <Icon name="map-pin" className="mt-1 h-5 w-5 shrink-0 text-gold" />
                <span>
                  {hasAddress ? fullAddress : 'Full address will be published shortly. Call us for directions.'} <DraftBadge status={siteClinic.address.status} onDark />
                  {directionsHref && (
                    <>
                      <br />
                      <a href={directionsHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-onDark underline">
                        Get directions <Icon name="arrow-up-right" className="h-4 w-4" />
                      </a>
                    </>
                  )}
                </span>
              </p>
              {channels.call && (
                <p className="flex items-center gap-3">
                  <Icon name="phone" className="h-5 w-5 shrink-0 text-gold" />
                  <a href={channels.call.href} className="inline-flex min-h-[44px] items-center font-semibold text-onDark hover:underline">
                    {channels.call.display}
                  </a>
                </p>
              )}
              {channels.email && (
                <p className="flex items-center gap-3">
                  <Icon name="mail" className="h-5 w-5 shrink-0 text-gold" />
                  <a href={channels.email.href} className="inline-flex min-h-[44px] items-center font-semibold text-onDark hover:underline">
                    {channels.email.display}
                  </a>
                </p>
              )}
              <p className="flex gap-3">
                <Icon name="clock" className="mt-1 h-5 w-5 shrink-0 text-gold" />
                <span>{hoursSummary(siteClinic.hours.days)}</span>
              </p>
            </address>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {siteNav.footer.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h2 className="font-body text-xs font-bold uppercase tracking-[0.2em] !text-gold">{g.title}</h2>
                <ul className="mt-3">
                  {g.links.map((l) => {
                    const r = resolveHref(l.href);
                    if (!r) return null;
                    const cls = 'inline-flex min-h-[44px] min-w-[44px] items-center py-1 leading-snug hover:text-onDark hover:underline';
                    return (
                      <li key={l.label}>
                        {r.external ? (
                          <a href={r.href} className={cls} rel="nofollow">
                            {l.label}
                          </a>
                        ) : (
                          <Link href={r.href} className={cls}>
                            {l.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-5 border-t border-onDark/10 pt-8 md:flex-row md:items-center md:justify-between">
          <SocialLinks />
          <p className="text-sm">
            © {year} {siteClinic.name.value}.{' '}
            {showsPoweredBy(sitePlanFile.plan, sitePlanFile.branded) && (
              <a href="https://clinicflow247.com" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-semibold text-onDark hover:underline">
                Powered by ClinicFlow247
              </a>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
