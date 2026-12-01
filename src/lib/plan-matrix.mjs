// ClinicFlow247 plan → features, mirrored (read-only) from ClinicFlow's modular pricing, checked 1 Dec 2026:
// api plan/catalog/Bundle.java + ProductModule.java and frontend src/lib/pricing/planComparison.ts.
// Plain JS so next.config.mjs can import it too. Only features that change something on THIS website matter.
//   Site                 = website
//   Site + Reminders     = website + online booking with WhatsApp reminders
//   Clinic Complete      = website + online booking with WhatsApp reminders + Google Review Booster
//   Enterprise           = everything, white-label

/** @typedef {'site'|'site_reminders'|'clinic_complete'|'enterprise'} Plan */

/** @type {Record<string, Plan[]>} feature → plans that include it */
export const FEATURE_PLANS = {
  website: ['site', 'site_reminders', 'clinic_complete', 'enterprise'],
  gallery: ['site', 'site_reminders', 'clinic_complete', 'enterprise'],
  onlineBooking: ['site_reminders', 'clinic_complete', 'enterprise'],
  digitalPrescriptions: ['site_reminders', 'clinic_complete', 'enterprise'],
  emailReminders: ['site_reminders', 'clinic_complete', 'enterprise'],
  whatsappReminders: ['site_reminders', 'clinic_complete', 'enterprise'],
  smsReminders: ['site_reminders', 'clinic_complete', 'enterprise'],
  basicAnalytics: ['site_reminders', 'clinic_complete', 'enterprise'],
  reviewRequests: ['clinic_complete', 'enterprise'],
  whatsappReceipt: ['clinic_complete', 'enterprise'],
  // Enterprise only on the website's side (analytics in full also comes with the Busy band of Clinic Complete,
  // which changes nothing on the public site).
  noShowAlerts: ['enterprise'],
  whiteLabel: ['enterprise'],
};

/** @param {Plan} plan @param {string} feature */
export function planHas(plan, feature) {
  const plans = FEATURE_PLANS[feature];
  if (!plans) throw new Error(`Unknown plan feature "${feature}"`);
  return plans.includes(plan);
}

/** Whether the "Powered by ClinicFlow247" footer credit shows: always, except Enterprise or the Branded add-on. */
export const showsPoweredBy = (/** @type {Plan} */ plan, /** @type {boolean} */ branded) => !branded && !planHas(plan, 'whiteLabel');
