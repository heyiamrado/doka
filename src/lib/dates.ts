import {
  addHours,
  differenceInCalendarDays,
  format,
  formatDistanceStrict,
  isSameMonth,
  isSameYear,
  parse,
  parseISO,
} from 'date-fns';

export const toDate = (iso: string) => parseISO(iso);

export const toIso = (date: Date) => format(date, 'yyyy-MM-dd');

export const fromTime = (time: string) => parse(time, 'HH:mm', new Date());

export const toTime = (date: Date) => format(date, 'HH:mm');

export const nextTime = (last?: string) => {
  if (!last) return '09:00';
  const next = addHours(fromTime(last), 2);
  return next.getDate() === fromTime(last).getDate() ? toTime(next) : '23:00';
};

export const dayLabel = (iso: string) => format(toDate(iso), 'EEE d');

export const dayTitle = (iso: string) => format(toDate(iso), 'EEEE, MMM d');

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
