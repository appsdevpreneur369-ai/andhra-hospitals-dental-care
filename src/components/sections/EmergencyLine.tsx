import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { DraftBadge } from '@/components/ui/primitives';
import { siteEmergency } from '@/lib/content';
import { channels } from '@/lib/links';
import { cn } from '@/lib/cn';

/** Urgent-help band (content/emergency.json → availability). Calls the approved clinic number; renders nothing without one. */
export function EmergencyLine({ className, showGuideLink = true }: { className?: string; showGuideLink?: boolean }) {
  const a = siteEmergency.availability;
  if (!channels.call) return null;
  return (
    <aside aria-labelledby="urgent-help" className={cn('relative overflow-hidden rounded-brand border border-cta/20 bg-ctaSoft p-6 sm:p-8', className)}>
      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cta text-onDark">
            <Icon name="siren" className="h-7 w-7" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cta">
              {a.label} <DraftBadge status={a.status} className="ml-1" />
            </p>
            <h2 id="urgent-help" className="mt-1 text-[1.45rem] sm:text-[1.75rem]">
              {a.title}
            </h2>
            <p className="mt-2 max-w-2xl text-textSecondary">{a.text}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3 md:flex-col">
          <a href={channels.call.href} className="btn-cta">
            <Icon name="phone" className="h-4 w-4" /> {channels.call.display}
          </a>
          {showGuideLink && (
            <Link href="/emergency" className="btn-ghost">
              First-aid steps <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
