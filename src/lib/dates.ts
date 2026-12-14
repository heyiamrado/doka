import {
  differenceInCalendarDays,
  format,
  formatDistanceStrict,
  isSameMonth,
  isSameYear,
  parseISO,
} from 'date-fns';

export const toDate = (iso: string) => parseISO(iso);

export const toIso = (date: Date) => format(date, 'yyyy-MM-dd');

export function formatRange(startIso: string, endIso: string) {
  const start = toDate(startIso);
  const end = toDate(endIso);
  if (!isSameYear(start, end)) return `${format(start, 'MMM d, yyyy')} – ${format(end, 'MMM d, yyyy')}`;
  if (isSameMonth(start, end)) return `${format(start, 'MMM d')} – ${format(end, 'd, yyyy')}`;
  return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`;
}

export const dayCount = (startIso: string, endIso: string) =>
  differenceInCalendarDays(toDate(endIso), toDate(startIso)) + 1;

export const dayOfTrip = (startIso: string, today = new Date()) =>
  differenceInCalendarDays(today, toDate(startIso)) + 1;

export function fromNow(iso: string, today = new Date()) {
  const days = differenceInCalendarDays(toDate(iso), today);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days === -1) return 'yesterday';
  const distance = formatDistanceStrict(toDate(iso), today, { roundingMethod: 'round' });
  return days > 0 ? `in ${distance}` : `${distance} ago`;
}
