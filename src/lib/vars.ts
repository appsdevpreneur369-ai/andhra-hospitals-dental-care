// {{token}} values filled into content copy, derived from content so numbers, hours and the address never drift.
import 'server-only';
import { categories, siteClinic, siteDoctors } from './content';
import { addressVars } from './address';
import { formatSessions, hoursShort, hoursSummary } from './hours';
import { fillTemplate } from './contact';

const address = addressVars(siteClinic);
export const { fullAddress, streetLine, hasAddress, city } = address;

const openDay = siteClinic.hours.days.find((d) => d.sessions.length);
const WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const word = (n: number) => WORDS[n - 1] ?? String(n);

export const VARS: Record<string, string> = {
  clinic: siteClinic.name.value,
  phone: siteClinic.phone.status === 'approved' ? siteClinic.phone.display : '',
  doctorCount: word(siteDoctors.length),
  doctorCountLower: word(siteDoctors.length).toLowerCase(),
  categoryCount: word(categories.length),
  doctorCountNum: String(siteDoctors.length),
  categoryCountNum: String(categories.length),
  hoursSummary: hoursSummary(siteClinic.hours.days),
  hoursShort: hoursShort(siteClinic.hours.days),
  todayHours: openDay ? formatSessions(openDay.sessions) : '',
  ...address.tokens,
};

export const fill = (s: string, extra: Record<string, string> = {}) => fillTemplate(s, { ...VARS, ...extra });
