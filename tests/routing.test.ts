import { describe, expect, it } from 'vitest';
import { doctorsForOption, findOption, resolvePrefill } from '@/lib/booking/treatments';
import { content, treatmentGroups } from './fixtures';

const groups = treatmentGroups();
const opt = (id: string) => findOption(groups, id)!.doctors;

describe('treatment → doctor routing', () => {
  it('every concern books with the main doctor', () => {
    for (const g of groups) for (const o of g.options) expect(o.doctors).toEqual(['dr-k-mounika']);
    expect(opt('general')).toEqual(['dr-k-mounika']);
  });

  it('there is one group per treatment page, each with options and a doctor', () => {
    expect(groups.filter((g) => g.id.startsWith('category:'))).toHaveLength(content.services.categories.length);
    for (const g of groups) {
      expect(g.options.length).toBeGreaterThan(0);
      for (const o of g.options) expect(o.doctors.length).toBeGreaterThan(0);
    }
  });

  it('every concern chip links to an existing treatment page', () => {
    const cats = new Set(content.services.categories.map((c: { slug: string }) => c.slug));
    for (const p of content.routing.problems) expect(cats.has(p.category)).toBe(true);
  });

  it('deep links pre-fill the wizard', () => {
    expect(resolvePrefill(groups, { problem: 'toothache' }).treatmentId).toBe('problem:toothache');
    expect(resolvePrefill(groups, { treatment: 'root-canal-treatment' }).treatmentId).toBe('treatment:root-canal-treatment/root-canal');
    expect(resolvePrefill(groups, { treatment: 'tooth-extraction/wisdom-tooth' }).treatmentId).toBe('treatment:tooth-extraction/wisdom-tooth');
    const doc = resolvePrefill(groups, { doctor: 'dr-k-mounika' });
    expect(findOption(groups, doc.treatmentId)!.doctors).toEqual(['dr-k-mounika']);
    expect(resolvePrefill(groups, { problem: 'nope' }).treatmentId).toBeNull();
  });

  it('a preferred doctor narrows an option only when they treat it', () => {
    const o = { id: 'x', label: 'x', doctors: ['dr-a', 'dr-b'] };
    expect(doctorsForOption(o, 'dr-b')).toEqual(['dr-b']);
    expect(doctorsForOption(o, 'dr-c')).toEqual(o.doctors);
  });
});
