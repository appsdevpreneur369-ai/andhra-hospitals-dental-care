import { describe, expect, it } from 'vitest';
import { LOWER_ROW, TEETH, TOOTH_TYPES, UPPER_ROW } from '@/lib/teeth';
import { content } from './fixtures';

const at = (n: number) => TEETH[n - 1];

describe('tooth chart data', () => {
  it('has 32 teeth with unique Universal and FDI numbers', () => {
    expect(TEETH).toHaveLength(32);
    expect(new Set(TEETH.map((t) => t.universal)).size).toBe(32);
    expect(new Set(TEETH.map((t) => t.fdi)).size).toBe(32);
  });
  it('matches the standard Universal ↔ FDI correspondence', () => {
    const pairs: [number, number][] = [[1, 18], [8, 11], [9, 21], [16, 28], [17, 38], [24, 31], [25, 41], [32, 48]];
    for (const [u, f] of pairs) expect(at(u).fdi).toBe(f);
    expect(at(3).name).toBe('Upper right first molar');
    expect(at(8).name).toBe('Upper right central incisor');
    expect(at(22).name).toBe('Lower left canine');
    expect(at(30).name).toBe('Lower right first molar');
  });
  it('matches the wall chart: molars 1–3 (1 is the wisdom tooth), premolars 4–5, canine 6, incisors 7–10', () => {
    expect(UPPER_ROW.map((t) => t.universal)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(LOWER_ROW.map((t) => t.universal)).toEqual(Array.from({ length: 16 }, (_, i) => 32 - i));
    expect([1, 16, 17, 32].every((n) => at(n).type === 'wisdom')).toBe(true);
    expect([4, 5, 12, 13].every((n) => at(n).type === 'premolar')).toBe(true);
    expect([6, 11, 22, 27].every((n) => at(n).type === 'canine')).toBe(true);
    expect([7, 8, 9, 10].every((n) => at(n).type === 'incisor')).toBe(true);
    const count = (type: string) => TEETH.filter((t) => t.type === type).length;
    expect([count('incisor'), count('canine'), count('premolar'), count('molar') + count('wisdom')]).toEqual([8, 4, 8, 12]);
  });
  it('every concern a tooth offers exists in the booking routing', () => {
    const ids = new Set(content.routing.problems.map((p: { id: string }) => p.id));
    for (const t of Object.values(TOOTH_TYPES)) for (const c of t.concerns) expect(ids.has(c)).toBe(true);
  });
});
