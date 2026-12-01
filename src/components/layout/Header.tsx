'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { BookButton } from '../booking/BookButton';
import { Icon, WhatsAppIcon } from '../ui/Icon';

type Item = { label: string; href: string };

/**
 * Slim info bar (open-now status, timings or address, phone, sign-in) + a sticky header with a FIXED 76px height.
 * Scrolling only toggles a shadow, never the height or padding (a height change at the scroll threshold makes a sticky
 * header bounce). Below xl the navigation moves into a full-height sheet.
 */
export function Header({
  logo, items, signInHref, registerHref, callHref, callDisplay, whatsappHref, topLine, status,
}: {
  logo: ReactNode; items: Item[]; signInHref: string; registerHref: string; callHref: string | null; callDisplay: string | null; whatsappHref: string | null; topLine: string; status: ReactNode;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // The menu remembers the page it was opened on, so navigating closes it without an effect.
  const [menuOn, setMenuOn] = useState<string | null>(null);
  const menu = menuOn === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOn(null);
    const wide = window.matchMedia('(min-width: 1280px)');
    const onWide = () => wide.matches && setMenuOn(null);
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      document.documentElement.style.overflow = '';
    };
  }, [menu]);

  const active = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      <aside aria-label="Clinic contact and timings" className="on-dark hidden bg-primaryDeep text-[0.86rem] text-onDarkMuted md:block">
        <div className="container-site flex h-11 items-center justify-between gap-6">
          <div className="flex min-w-0 items-center gap-5">
            <span className="shrink-0 font-semibold text-onDark">{status}</span>
            <p className="hidden min-w-0 items-center gap-1.5 truncate lg:flex">
              <Icon name="clock" className="h-4 w-4 shrink-0 text-gold" /> <span className="truncate">{topLine}</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-5">
            {callHref && (
              <a href={callHref} className="inline-flex h-11 items-center gap-2 whitespace-nowrap font-semibold text-onDark hover:underline">
                <Icon name="phone" className="h-4 w-4 text-gold" /> {callDisplay}
              </a>
            )}
            {whatsappHref && (
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 whitespace-nowrap font-semibold text-onDark hover:underline">
                <WhatsAppIcon className="h-4 w-4 text-gold" /> WhatsApp
              </a>
            )}
            <a href={signInHref} className="inline-flex h-11 items-center gap-2 whitespace-nowrap font-semibold text-onDark hover:underline">
              <Icon name="log-in" className="h-4 w-4 text-gold" /> Patient sign in
            </a>
          </div>
        </div>
      </aside>
      <header className={cn('sticky top-0 z-50 border-b bg-background transition-shadow duration-200', scrolled || menu ? 'border-border shadow-soft' : 'border-transparent')}>
        <div className="container-site flex h-[76px] items-center justify-between gap-3">
          {logo}
          <nav aria-label="Main" className="hidden h-full xl:block">
            <ul className="flex h-full items-center">
              {items.map((it) => (
                <li key={it.href} className="h-full">
                  <Link href={it.href} aria-current={active(it.href) ? 'page' : undefined} className="nav-link">
                    {it.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            {callHref && (
              <a href={callHref} aria-label={`Call ${callDisplay}`} className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-primary hover:bg-tint xs:inline-flex md:hidden">
                <Icon name="phone" className="h-5 w-5" />
              </a>
            )}
            <BookButton className="btn-cta hidden whitespace-nowrap !min-h-[44px] !px-5 !text-[0.95rem] sm:inline-flex">
              <Icon name="calendar-check" className="h-4 w-4" /> Book appointment
            </BookButton>
            <button
              type="button"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primaryDeep text-onDark hover:bg-primary xl:hidden"
              aria-expanded={menu}
              aria-controls="mobile-menu"
              aria-label={menu ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOn(menu ? null : pathname)}
            >
              <Icon name={menu ? 'x' : 'menu'} className="h-5 w-5" />
            </button>
          </div>
        </div>
        <nav id="mobile-menu" aria-label="Mobile" hidden={!menu} className="absolute inset-x-0 top-full h-[calc(100dvh-77px)] overflow-y-auto overscroll-contain border-t border-border bg-background pb-24 xl:hidden">
          <ul className="container-site grid py-3 sm:max-w-xl">
            {items.map((it) => (
              <li key={it.href}>
                <Link href={it.href} aria-current={active(it.href) ? 'page' : undefined} className="mobile-nav-link" onClick={() => setMenuOn(null)}>
                  {it.label} <Icon name="chevron-right" className="h-5 w-5 text-primary" />
                </Link>
              </li>
            ))}
            <li className="mt-5">
              <BookButton className="btn-cta w-full">
                <Icon name="calendar-check" className="h-4 w-4" /> Book appointment
              </BookButton>
            </li>
            <li className="mt-2 grid grid-cols-2 gap-2">
              <a href={signInHref} className="btn-ghost !px-3">
                <Icon name="log-in" className="h-4 w-4" /> Sign in
              </a>
              <a href={registerHref} className="btn-ghost !px-3">
                <Icon name="user-plus" className="h-4 w-4" /> Register
              </a>
            </li>
            {callHref && (
              <li className="mt-2">
                <a href={callHref} className="btn-ghost w-full">
                  <Icon name="phone" className="h-4 w-4" /> Call {callDisplay}
                </a>
              </li>
            )}
            {whatsappHref && (
              <li className="mt-2">
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp the clinic
                </a>
              </li>
            )}
            <li className="mt-4 rounded-brand bg-tint p-4 text-sm">{status}</li>
          </ul>
        </nav>
      </header>
    </>
  );
}
