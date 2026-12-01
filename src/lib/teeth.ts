// The 32 adult teeth, numbered as on the clinic's waiting-room wall chart (Universal numbering, 1 = the patient's upper
// right third molar) with the FDI number Indian dentists also use. Pure data (unit-tested).

export type ToothType = 'incisor' | 'canine' | 'premolar' | 'molar' | 'wisdom';
export type Tooth = { universal: number; fdi: number; type: ToothType; jaw: 'upper' | 'lower'; side: 'right' | 'left'; name: string };

/** Positions 1–8 counted from the middle of the mouth outwards. */
const POSITION: { type: ToothType; name: string }[] = [
  { type: 'incisor', name: 'central incisor' },
  { type: 'incisor', name: 'lateral incisor' },
  { type: 'canine', name: 'canine' },
  { type: 'premolar', name: 'first premolar' },
  { type: 'premolar', name: 'second premolar' },
  { type: 'molar', name: 'first molar' },
  { type: 'molar', name: 'second molar' },
  { type: 'wisdom', name: 'third molar (wisdom tooth)' },
];

function make(universal: number): Tooth {
  const upper = universal <= 16;
  // Universal runs 1→16 across the upper jaw from the patient's right, then 17→32 across the lower jaw from the left.
  const right = universal <= 8 || universal >= 25;
  const fromMiddle = universal <= 8 ? 9 - universal : universal <= 16 ? universal - 8 : universal <= 24 ? 25 - universal : universal - 24;
  const quadrant = upper ? (right ? 1 : 2) : right ? 4 : 3;
  const p = POSITION[fromMiddle - 1];
  const jaw = upper ? 'upper' : 'lower';
  const side = right ? 'right' : 'left';
  return { universal, fdi: quadrant * 10 + fromMiddle, type: p.type, jaw, side, name: `${upper ? 'Upper' : 'Lower'} ${side} ${p.name}` };
}

export const TEETH: Tooth[] = Array.from({ length: 32 }, (_, i) => make(i + 1));
/** Display order as on the wall: the upper jaw 1→16, then the lower jaw 32→17 (viewer's left = patient's right). */
export const UPPER_ROW = TEETH.slice(0, 16);
export const LOWER_ROW = TEETH.slice(16).reverse();

export const TOOTH_TYPES: Record<ToothType, { label: string; job: string; common: string; concerns: string[] }> = {
  incisor: {
    label: 'Incisor',
    job: 'The flat front teeth that bite and cut food and shape your smile and speech.',
    common: 'Chips from knocks, stains, crowding or gaps.',
    concerns: ['broken-tooth', 'crooked-teeth', 'invisible-straightening', 'stained-teeth', 'missing-teeth'],
  },
  canine: {
    label: 'Canine',
    job: 'The pointed corner teeth with the longest roots, used to grip and tear food.',
    common: 'Standing out of line, wear and sensitivity near the gum.',
    concerns: ['crooked-teeth', 'invisible-straightening', 'toothache', 'broken-tooth', 'missing-teeth'],
  },
  premolar: {
    label: 'Premolar',
    job: 'Two-cusped teeth between the canines and molars that crush food.',
    common: 'Decay between teeth, cracked fillings and crowding.',
    concerns: ['toothache', 'broken-tooth', 'missing-teeth', 'crooked-teeth', 'check-up'],
  },
  molar: {
    label: 'Molar',
    job: 'The large back teeth that do most of the grinding and take the heaviest force.',
    common: 'Deep decay, cracks, root infection and loss.',
    concerns: ['toothache', 'broken-tooth', 'missing-teeth', 'loose-denture', 'check-up'],
  },
  wisdom: {
    label: 'Wisdom tooth',
    job: 'The last molars, which usually appear between the late teens and mid twenties, if at all.',
    common: 'Getting stuck under the gum, food trapping, swelling and decay.',
    concerns: ['wisdom-tooth', 'toothache', 'check-up'],
  },
};
