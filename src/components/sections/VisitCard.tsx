import Image from 'next/image';
import { MapFacade } from '@/components/contact/MapFacade';
import { Icon } from '@/components/ui/Icon';
import { OpenStatus } from '@/components/ui/OpenStatus';
import { DraftBadge } from '@/components/ui/primitives';
import { getImage, siteClinic } from '@/lib/content';
import { dayRangeShort, formatSessions, groupDays } from '@/lib/hours';
import { channels, directionsHref, mapEmbedSrc } from '@/lib/links';
import { fullAddress, hasAddress } from '@/lib/vars';

/** Timings, address and map in one card. Without a confirmed address the signboard photo helps people find the door. */
export function VisitCard() {
  const front = getImage('clinic-front');
  return (
    <div className="card overflow-hidden shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-sageSoft px-5 py-4">
        <h3 className="text-[1.2rem]">Clinic timings</h3>
        <OpenStatus hours={siteClinic.hours.days} timeZone={siteClinic.timezone} className="text-sm" />
      </div>
      <dl className="divide-y divide-border px-5">
        {groupDays(siteClinic.hours.days).map((g) => (
          <div key={g.days[0]} className="flex flex-wrap justify-between gap-2 py-3.5">
            <dt className="font-bold">{dayRangeShort(g.days)}</dt>
            <dd className="text-textSecondary">{g.sessions.length ? formatSessions(g.sessions) : 'Closed'}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-border p-4">
        {mapEmbedSrc ? (
          <MapFacade src={mapEmbedSrc} title={`Map: ${siteClinic.name.value}`} label="Show the map" />
        ) : (
          <figure>
            <Image src={front.src} alt={front.alt} width={front.width} height={front.height} sizes="(min-width:1024px) 560px, 100vw" className="aspect-[16/10] w-full rounded-2xl object-cover" style={{ objectPosition: front.objectPosition }} />
            <figcaption className="mt-2 text-center text-sm text-textSecondary">Look for this signboard.</figcaption>
          </figure>
        )}
      </div>
      <div className="border-t border-border bg-surfaceAlt px-5 py-5">
        <p className="flex gap-3">
          <Icon name="map-pin" className="mt-1 h-5 w-5 shrink-0 text-cta" />
          <span>
            {hasAddress ? fullAddress : 'Full address coming soon. Call us and we will guide you.'} <DraftBadge status={siteClinic.address.status} />
          </span>
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {channels.call && (
            <a href={channels.call.href} className="btn-primary">
              <Icon name="phone" className="h-4 w-4" /> {channels.call.display}
            </a>
          )}
          {directionsHref && (
            <a href={directionsHref} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <Icon name="navigation" className="h-4 w-4" /> Directions
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
