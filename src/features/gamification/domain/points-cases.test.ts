import cases from '../../../../docs/features/points-cases.json';

import type { PlaceCategory } from '@/features/planning/domain/types';

import { scoreCheckIn } from './points-rules';

describe('points cases shared with the server', () => {
  it.each(cases)('$name', ({ category, isFirstVisit, isPlanned, plannedTime, at, lines }) => {
    expect(
      scoreCheckIn({
        category: category as PlaceCategory,
        isFirstVisit,
        isPlanned,
        plannedTime,
        at: new Date(at),
      }),
    ).toEqual(lines);
  });
});
