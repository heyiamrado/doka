import { scoreCheckIn, totalPoints } from './points-rules';

describe('scoreCheckIn', () => {
  it('adds base, first visit, planned stop and on time', () => {
    const lines = scoreCheckIn({
      category: 'museum',
      isFirstVisit: true,
      isPlanned: true,
      plannedTime: '11:00',
      at: new Date(2026, 11, 14, 11, 20),
    });
    expect(lines.map((line) => line.key)).toEqual(['base', 'first_visit', 'planned_stop', 'on_time']);
    expect(totalPoints(lines)).toBe(50);
  });

  it('gives only the base for an unplanned repeat visit', () => {
    const lines = scoreCheckIn({
      category: 'shopping',
      isFirstVisit: false,
      isPlanned: false,
      at: new Date(),
    });
    expect(lines).toEqual([{ key: 'base', points: 5 }]);
  });

  it('skips on time when more than 30 minutes off', () => {
    const lines = scoreCheckIn({
      category: 'food',
      isFirstVisit: false,
      isPlanned: true,
      plannedTime: '08:30',
      at: new Date(2026, 11, 14, 9, 15),
    });
    expect(totalPoints(lines)).toBe(20);
  });
});
