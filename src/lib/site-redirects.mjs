// Portal URLs + redirects. Plain JS so next.config.mjs (redirects) and the app (links) share one implementation.

/**
 * Base URL of the clinic's ClinicFlow247 pages (the shared portal; clinics are addressed by path).
 * @param {{ portalBaseUrl: string }} portal
 */
export function portalBase(portal) {
  // Per-deployment override (staging points at the staging ClinicFlow frontend); baked in at build time.
  const override = (process.env.NEXT_PUBLIC_PORTAL_BASE_URL || '').trim();
  if (override) return override.replace(/\/$/, '');
  return portal.portalBaseUrl.replace(/\/$/, '');
}

/**
 * @param {{ portalBaseUrl: string, clinicSlug: string, paths: Record<string, string> }} portal
 * @param {string} key one of portal.paths
 */
export function portalUrl(portal, key) {
  const p = portal.paths[key];
  if (!p) throw new Error(`Unknown portal path "${key}"`);
  return `${portalBase(portal)}${p.replace('{slug}', portal.clinicSlug)}`;
}

/**
 * Every redirect the site serves.
 * @param {{ portal: any, plan?: string, doctors: { slug: string, previousSlugs: string[] }[] }} input
 */
export function buildRedirects({ portal, doctors }) {
  const base = portalBase(portal);
  const url = (key) => portalUrl(portal, key);
  return [
    // Patient/staff sign-in lives on ClinicFlow247 (temporary redirects: the portal URL can change with the plan).
    { source: '/login', destination: url('login'), permanent: false },
    { source: '/sign-in', destination: url('login'), permanent: false },
    { source: '/register', destination: url('register'), permanent: false },
    { source: '/sign-up', destination: url('register'), permanent: false },
    { source: '/forgot-password', destination: url('forgotPassword'), permanent: false },
    { source: '/staff-login', destination: url('staffLogin'), permanent: false },
    // Old or shared ClinicFlow-style links (/clinic/<slug>/...) go to the portal unchanged.
    { source: '/clinic/:path*', destination: `${base}/clinic/:path*`, permanent: false },
    // URL aliases people guess or type.
    { source: '/services', destination: '/treatments', permanent: true },
    { source: '/services/:slug', destination: '/treatments/:slug', permanent: true },
    { source: '/blog', destination: '/patient-education', permanent: true },
    { source: '/appointment', destination: '/book', permanent: true },
    // One doctor, so there is no list page.
    ...(doctors.length === 1 ? [{ source: '/doctors', destination: `/doctors/${doctors[0].slug}`, permanent: false }] : []),
    // Renamed doctors keep their old URLs working.
    ...doctors.flatMap((d) => d.previousSlugs.map((old) => ({ source: `/doctors/${old}`, destination: `/doctors/${d.slug}`, permanent: true }))),
  ];
}
