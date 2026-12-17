import type { PlaceCategory } from '@/features/planning';
import { Icon } from '@/ui';

import { categories } from './category';

type Props = {
  category: PlaceCategory;
  color: string;
  size?: number;
};

export function PlaceIcon({ category, color, size = 24 }: Props) {
  return <Icon name={categories[category].icon} size={size} color={color} />;
}
