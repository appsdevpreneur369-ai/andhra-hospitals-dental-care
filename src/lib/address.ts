// Everything that depends on the clinic's address, in one pure (unit-tested) place. While the address is a placeholder
// nothing is guessed: no address line, no map, no directions button, no PostalAddress in structured data, and page
// titles simply omit the town. Filling content/clinic.json switches all of it on.
import type { Clinic } from './content/schemas';

export function addressVars(clinic: Pick<Clinic, 'address' | 'name'>) {
  const a = clinic.address;
  const has = a.status === 'approved';
  const streetLine = has ? [a.doorNumber, a.street].filter(Boolean).join(', ') : '';
  const fullAddress = has
    ? [streetLine, a.landmark, a.locality, a.city !== a.locality ? a.city : '', `${a.region} ${a.postalCode}`].filter(Boolean).join(', ')
    : '';
  const city = has ? a.city : '';
  return {
    hasAddress: has,
    streetLine,
    fullAddress,
    city,
    tokens: {
      city,
      inCity: city ? ` in ${city}` : '',
      area: has ? a.locality : '',
      address: fullAddress,
      findUs: has
        ? `We are at ${fullAddress}. Tap 'Get directions' on the contact page, or look for our red and white signboard.`
        : `Look for the red and white '${clinic.name.value}' signboard. Call the clinic and the front desk will guide you to us.`,
      findUsShort: has ? `We are at ${fullAddress}.` : 'Call and the front desk will guide you to us.',
    },
  };
}

/** Maps links exist only for a confirmed listing: a share/embed URL, or a search built from a confirmed address. */
export function mapLinks(clinic: Pick<Clinic, 'address' | 'maps' | 'name'>) {
  const m = clinic.maps;
  const { hasAddress, fullAddress } = addressVars(clinic);
  const query = m.query || (hasAddress ? `${clinic.name.value}, ${fullAddress}` : '');
  const approved = m.status === 'approved';
  return {
    directionsHref: approved && m.shareUrl ? m.shareUrl : query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : null,
    embedSrc: approved && m.embedUrl ? m.embedUrl : query ? `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed` : null,
    approximate: !(approved && m.shareUrl),
  };
}
