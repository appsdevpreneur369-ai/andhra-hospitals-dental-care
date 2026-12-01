// schema.org JSON-LD builders. Placeholder data (address, phone, email, profiles) is never emitted.
import 'server-only';
import { getImage, siteClinic, siteDoctors, siteImages, siteSocial, categories } from './content';
import type { Category, Doctor } from './content/schemas';
import { channels, directionsHref, mapsApproximate } from './links';
import { groupDays, SCHEMA_DAY } from './hours';
import { absoluteUrl } from './site';
import { fill, hasAddress, streetLine } from './vars';

export const clinicLdId = () => `${absoluteUrl('/')}#clinic`;
export const websiteLdId = () => `${absoluteUrl('/')}#website`;
const org = () => ({ '@id': clinicLdId() });

const a = siteClinic.address;
const postalAddress = () => ({
  '@type': 'PostalAddress',
  streetAddress: [streetLine, a.landmark, a.locality !== a.city ? a.locality : ''].filter(Boolean).join(', '),
  addressLocality: a.city,
  addressRegion: a.region,
  postalCode: a.postalCode,
  addressCountry: a.country,
});

export function openingHoursSpecification() {
  return groupDays(siteClinic.hours.days)
    .filter((g) => g.sessions.length)
    .flatMap((g) => g.sessions.map((s) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: g.days.map((d) => SCHEMA_DAY[d]), opens: s.opens, closes: s.closes })));
}

/** Dentist (a LocalBusiness + MedicalOrganization) for the clinic. */
export function clinicJsonLd() {
  const sameAs = siteSocial.links.map((l) => l.url).filter(Boolean);
  const logo = siteImages.logo.mark;
  return {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    '@id': clinicLdId(),
    name: siteClinic.name.value,
    alternateName: siteClinic.shortName,
    slogan: siteClinic.tagline.value,
    description: siteClinic.description.value,
    url: absoluteUrl('/'),
    logo: { '@type': 'ImageObject', url: absoluteUrl(logo.src), width: logo.width, height: logo.height },
    image: ['clinic-front', 'reception-desk', 'treatment-room-wide'].map((id) => absoluteUrl(getImage(id).src)),
    ...(channels.call ? { telephone: channels.call.href.slice(4) } : {}),
    ...(channels.email ? { email: channels.email.display } : {}),
    ...(hasAddress ? { address: postalAddress() } : {}),
    ...(siteClinic.maps.geo ? { geo: { '@type': 'GeoCoordinates', latitude: siteClinic.maps.geo.lat, longitude: siteClinic.maps.geo.lng } } : {}),
    ...(directionsHref && !mapsApproximate ? { hasMap: directionsHref } : {}),
    openingHoursSpecification: openingHoursSpecification(),
    ...(siteClinic.areaServed.status === 'approved' ? { areaServed: siteClinic.areaServed.places.map((name) => ({ '@type': 'Place', name })) } : {}),
    medicalSpecialty: 'https://schema.org/Dentistry',
    isAcceptingNewPatients: true,
    currenciesAccepted: 'INR',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Dental treatments',
      itemListElement: categories
        .filter((c) => c.status === 'approved')
        .map((c) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: c.title, url: absoluteUrl(`/treatments/${c.slug}`) } })),
    },
    employee: siteDoctors.map((d) => ({ '@id': physicianLdId(d) })),
    potentialAction: { '@type': 'ReserveAction', target: absoluteUrl('/book'), name: 'Book an appointment' },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': websiteLdId(),
    url: absoluteUrl('/'),
    name: siteClinic.name.value,
    alternateName: siteClinic.shortName,
    inLanguage: 'en-IN',
    publisher: org(),
  };
}

export const physicianLdId = (d: Doctor) => `${absoluteUrl(`/doctors/${d.slug}`)}#physician`;

/** IndividualPhysician — schema.org's Physician type for one doctor — linked to the clinic by practicesAt. */
export function physicianJsonLd(d: Doctor) {
  return {
    '@context': 'https://schema.org',
    '@type': 'IndividualPhysician',
    '@id': physicianLdId(d),
    name: d.displayName,
    url: absoluteUrl(`/doctors/${d.slug}`),
    description: `${d.qualification}, ${d.specialty}. ${d.summary}`,
    ...(d.photo ? { image: absoluteUrl(getImage(d.photo).src) } : {}),
    medicalSpecialty: 'https://schema.org/Dentistry',
    knowsAbout: d.focus,
    hasCredential: { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: d.qualification },
    practicesAt: org(),
    ...(hasAddress ? { address: postalAddress() } : {}),
    ...(channels.call ? { telephone: channels.call.href.slice(4) } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: fill(f.q), acceptedAnswer: { '@type': 'Answer', text: fill(f.a) } })),
  };
}

/** A plain WebPage node (CollectionPage, AboutPage, ContactPage …) tied to the site and the clinic. */
export function webPageJsonLd(type: string, path: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name: fill(name),
    description: fill(description),
    inLanguage: 'en-IN',
    isPartOf: { '@id': websiteLdId() },
    about: org(),
  };
}

/** Treatment category page: MedicalWebPage about a set of MedicalProcedures. */
export function treatmentJsonLd(c: Category, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    '@id': `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name: c.title,
    description: fill(c.seo.description),
    inLanguage: 'en-IN',
    isPartOf: { '@id': websiteLdId() },
    publisher: org(),
    audience: { '@type': 'Patient' },
    about: c.subTreatments.map((s) => ({ '@type': 'MedicalProcedure', name: s.title, description: s.summary })),
  };
}

/** Patient-education article: MedicalWebPage + Article facets. */
export function articleJsonLd(input: { path: string; title: string; description: string; datePublished: string; image: string; wordCount: number }) {
  const img = getImage(input.image);
  return {
    '@context': 'https://schema.org',
    '@type': ['MedicalWebPage', 'Article'],
    '@id': `${absoluteUrl(input.path)}#article`,
    url: absoluteUrl(input.path),
    mainEntityOfPage: absoluteUrl(input.path),
    headline: input.title,
    name: input.title,
    description: input.description,
    inLanguage: 'en-IN',
    datePublished: input.datePublished,
    dateModified: input.datePublished,
    wordCount: input.wordCount,
    image: { '@type': 'ImageObject', url: absoluteUrl(img.src), width: img.width, height: img.height, caption: img.alt },
    author: org(),
    publisher: org(),
    isPartOf: { '@id': websiteLdId() },
    audience: { '@type': 'Patient' },
  };
}

export function galleryJsonLd(path: string, items: { src: string; width: number; height: number; caption: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    url: absoluteUrl(path),
    name: `${siteClinic.name.value}: clinic photos`,
    about: org(),
    image: items.map((i) => ({
      '@type': 'ImageObject',
      contentUrl: absoluteUrl(i.src),
      width: i.width,
      height: i.height,
      caption: i.caption,
      creditText: siteClinic.name.value,
      copyrightNotice: siteClinic.name.value,
    })),
  };
}
