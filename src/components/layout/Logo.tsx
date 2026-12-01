/* eslint-disable @next/next/no-img-element -- a small vector logo: next/image adds nothing for SVG */
import Link from 'next/link';
import { cn } from '@/lib/cn';

/** Logo mark (public/brand/logo.svg) + wordmark set like the signboard: crimson clinic name over teal "Dental Care". */
export function Logo({ name, secondary, onDark, className }: { name: string; secondary: string; onDark?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn('group inline-flex min-h-[48px] shrink-0 items-center gap-2.5 sm:gap-3', className)}>
      <span className={cn('flex shrink-0 items-center justify-center', onDark && 'rounded-2xl bg-surface p-1.5')}>
        <img src="/brand/logo.svg" alt="" width={40} height={50} className="h-[50px] w-10" />
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn('whitespace-nowrap font-heading text-[1.08rem] sm:text-[1.3rem]', onDark ? 'text-onDark' : 'text-cta')}>{name}</span>{' '}
        <span className={cn('mt-1 whitespace-nowrap font-body text-[0.68rem] font-extrabold uppercase tracking-[0.28em] sm:text-[0.74rem]', onDark ? 'text-gold' : 'text-primaryDeep')}>{secondary}</span>
      </span>
    </Link>
  );
}
