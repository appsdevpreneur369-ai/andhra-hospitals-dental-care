import 'server-only';
import { getDoctorById, siteRouting } from './content';
import type { ChartConcern } from '@/components/sections/ToothChart';

/** The booking concerns as the tooth chart shows them: label + which specialist looks after it. */
export const chartConcerns = (): ChartConcern[] =>
  siteRouting.problems.map((p) => ({
    id: p.id,
    label: p.label,
    icon: p.icon,
    who: p.doctors.map((id) => getDoctorById(id)).filter((d) => !!d).map((d) => `${d.shortName}, ${d.specialty.toLowerCase()}`).join(' or '),
  }));
