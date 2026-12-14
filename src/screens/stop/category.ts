import type { PlaceCategory } from '@/features/planning';

export const categories: Record<PlaceCategory, { label: string }> = {
  landmark: { label: 'Landmark' },
  museum: { label: 'Museum' },
  nature: { label: 'Nature' },
  viewpoint: { label: 'Viewpoint' },
  food: { label: 'Food' },
  shopping: { label: 'Shopping' },
  other: { label: 'Other' },
};
