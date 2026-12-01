// Plan gating for the website. content/plan.json → features. Pure (unit-tested).
import type { PlanName } from './content/schemas';
import { FEATURE_PLANS, planHas } from './plan-matrix.mjs';

export type PlanFeature = keyof typeof FEATURE_PLANS;

export const hasFeature = (plan: PlanName, feature: PlanFeature): boolean => planHas(plan, feature);

/** Patient-facing benefits of the clinic's plan, shown on About/Book. Never lists anything the plan lacks. */
const PATIENT_BENEFITS: { feature: PlanFeature; text: string }[] = [
  { feature: 'onlineBooking', text: 'Book online at any hour, even when the clinic is closed' },
  { feature: 'whatsappReminders', text: 'Booking confirmation and visit reminder on WhatsApp' },
  { feature: 'smsReminders', text: 'SMS as a back-up if WhatsApp cannot reach you' },
  { feature: 'emailReminders', text: 'Email updates when you share your email address' },
  { feature: 'digitalPrescriptions', text: 'Clear digital prescriptions in your patient account' },
  { feature: 'reviewRequests', text: 'A short thank-you after your visit, with an invitation to review us on Google' },
];

export function patientBenefits(plan: PlanName): string[] {
  return PATIENT_BENEFITS.filter((b) => hasFeature(plan, b.feature)).map((b) => b.text);
}
