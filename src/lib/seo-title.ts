// Pure title/description fitting (unit-tested): Google shows about 60 characters of a title and 160 of a description.
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

export const clip = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/[\s,;:|–-]+\S*$/, '')}…`);

/** "<Page> | <Clinic>" when it fits, else the page title alone; an absolute title may drop its "| …" tail to fit. */
export function fitTitle(title: string, clinic: string, absolute = false): string {
  if (!absolute) {
    const full = `${title} | ${clinic}`;
    if (full.length <= TITLE_MAX) return full;
  }
  if (title.length <= TITLE_MAX) return title;
  const head = title.split('|')[0].trim();
  return head.length <= TITLE_MAX ? head : clip(head, TITLE_MAX);
}
