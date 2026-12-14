import type { PointsLine } from '@/features/journey';
import type { Place } from '@/features/planning';
import { categories } from '@/screens/stop/category';

export const lineLabel = (key: PointsLine['key'], place?: Place) =>
  ({
    base: place ? `${categories[place.category].label} visit` : 'Visit',
    first_visit: 'First visit',
    planned_stop: 'Planned stop',
    on_time: 'On time',
  })[key];
