import { BookButton } from '../booking/BookButton';
import { Icon, WhatsAppIcon } from '../ui/Icon';

/** Floating bottom dock on phones: Book · Call · WhatsApp (or Directions). Placeholder numbers/addresses are omitted. */
export function MobileActionBar({ callHref, whatsappHref, directionsHref }: { callHref: string | null; whatsappHref: string | null; directionsHref: string | null }) {
  const round = 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full';
  return (
    <nav aria-label="Quick actions" className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.6rem)] z-40 md:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2 rounded-full border border-onDark/10 bg-navy p-1.5 shadow-lift">
        <BookButton className="btn-cta !min-h-[48px] flex-1 !px-4 text-[0.95rem] !shadow-none">
          <Icon name="calendar-check" className="h-4 w-4" /> Book a visit
        </BookButton>
        {callHref && (
          <a href={callHref} aria-label="Call the clinic" className={`${round} bg-onDark/10 text-onDark hover:bg-onDark/20`}>
            <Icon name="phone" className="h-5 w-5" />
          </a>
        )}
        {whatsappHref ? (
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp the clinic" className={`${round} bg-whatsapp text-onDark`}>
            <WhatsAppIcon className="h-5 w-5" />
          </a>
        ) : (
          directionsHref && (
            <a href={directionsHref} target="_blank" rel="noopener noreferrer" aria-label="Directions to the clinic" className={`${round} bg-onDark/10 text-onDark hover:bg-onDark/20`}>
              <Icon name="navigation" className="h-5 w-5" />
            </a>
          )
        )}
      </div>
    </nav>
  );
}
