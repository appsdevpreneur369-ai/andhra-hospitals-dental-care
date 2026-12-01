import { describe, expect, it } from 'vitest';
import { doctorsForOption, findOption, resolvePrefill } from '@/lib/booking/treatments';
import { content, treatmentGroups } from './fixtures';

const groups = treatmentGroups();
const opt = (id: string) => findOption(groups, id)!.doctors;

describe('treatment → specialist routing', () => {
  it('each concern books with the right specialist', () => {
    expect(opt('general')).toEqual(['dr-k-mounika']);
    expect(opt('problem:toothache')).toEqual(['dr-k-mounika']);
    expect(opt('problem:crooked-teeth')).toEqual(['dr-k-jyothsna']);
    expect(opt('problem:invisible-straightening')).toEqual(['dr-k-jyothsna']);
    expect(opt('problem:wisdom-tooth')).toEqual(['dr-p-raja-satish']);
    expect(opt('problem:loose-denture')).toEqual(['dr-n-sushmitha']);
    expect(opt('problem:missing-teeth')).toEqual(['dr-n-sushmitha', 'dr-p-raja-satish']);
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
    const doc = resolvePrefill(groups, { doctor: 'dr-k-jyothsna' });
    expect(findOption(groups, doc.treatmentId)!.doctors).toEqual(['dr-k-jyothsna']);
    expect(resolvePrefill(groups, { problem: 'nope' }).treatmentId).toBeNull();
  });

  it('a preferred doctor narrows an option only when they treat it', () => {
    const o = findOption(groups, 'problem:missing-teeth');
    expect(doctorsForOption(o, 'dr-p-raja-satish')).toEqual(['dr-p-raja-satish']);
    expect(doctorsForOption(o, 'dr-k-jyothsna')).toEqual(o!.doctors);
  });
});
