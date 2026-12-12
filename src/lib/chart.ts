import 'server-only';
import { getCategory, siteRouting } from './content';
import type { ChartConcern } from '@/components/sections/ToothChart';

/** The booking concerns as the tooth chart shows them: label + the treatment that usually helps. */
export const chartConcerns = (): ChartConcern[] =>
  siteRouting.problems.map((p) => ({
    id: p.id,
    label: p.label,
    icon: p.icon,
    who: getCategory(p.category)?.title ?? '',
  }));
