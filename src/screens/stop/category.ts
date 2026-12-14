import type { PlaceCategory } from '@/features/planning';
import type { IconName } from '@/ui';

export const categories: Record<PlaceCategory, { label: string; icon: IconName }> = {
  landmark: { label: 'Landmark', icon: { ios: 'building.columns', android: 'account_balance' } },
  museum: { label: 'Museum', icon: { ios: 'paintpalette', android: 'palette' } },
  nature: { label: 'Nature', icon: { ios: 'leaf', android: 'park' } },
  viewpoint: { label: 'Viewpoint', icon: { ios: 'binoculars', android: 'landscape' } },
  food: { label: 'Food', icon: { ios: 'fork.knife', android: 'restaurant' } },
  shopping: { label: 'Shopping', icon: { ios: 'bag', android: 'shopping_bag' } },
  other: { label: 'Other', icon: { ios: 'mappin', android: 'place' } },
};
