import {
  dayCount,
  dayLabel,
  dayOfTrip,
  dayTitle,
  formatRange,
  fromNow,
  fromTime,
  nextTime,
  toTime,
} from './dates';

const today = new Date(2027, 3, 10);

describe('dates', () => {
  it('formats ranges compactly', () => {
    expect(formatRange('2027-04-09', '2027-04-13')).toBe('Apr 9 – 13, 2027');
    expect(formatRange('2027-04-29', '2027-05-02')).toBe('Apr 29 – May 2, 2027');
    expect(formatRange('2027-12-30', '2028-01-02')).toBe('Dec 30, 2027 – Jan 2, 2028');
  });

  it('counts trip days', () => {
    expect(dayCount('2027-04-09', '2027-04-13')).toBe(5);
    expect(dayOfTrip('2027-04-09', today)).toBe(2);
  });

  it('says when', () => {
    expect(fromNow('2027-04-11', today)).toBe('tomorrow');
    expect(fromNow('2027-05-15', today)).toBe('in 1 month');
    expect(fromNow('2027-06-09', today)).toBe('in 2 months');
    expect(fromNow('2027-03-01', today)).toBe('1 month ago');
  });

  it('round-trips stop times', () => {
    expect(toTime(fromTime('09:30'))).toBe('09:30');
  });

  it('suggests the next stop time', () => {
    expect(nextTime()).toBe('09:00');
    expect(nextTime('11:30')).toBe('13:30');
    expect(nextTime('23:00')).toBe('23:00');
  });

  it('labels days', () => {
    expect(dayLabel('2027-04-12')).toBe('Mon 12');
    expect(dayTitle('2027-04-12')).toBe('Monday, Apr 12');
  });
});
