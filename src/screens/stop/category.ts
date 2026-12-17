import type { PlaceCategory } from '@/features/planning';
import type { IconName } from '@/ui';

type Kind = { label: string; icon: IconName; tint: string };

export const categories: Record<PlaceCategory, Kind> = {
  food: { label: 'Restaurant', icon: { ios: 'fork.knife', android: 'restaurant' }, tint: '#F2711C' },
  cafe: { label: 'Café', icon: { ios: 'cup.and.saucer.fill', android: 'local_cafe' }, tint: '#F2711C' },
  bar: { label: 'Bar', icon: { ios: 'wineglass.fill', android: 'local_bar' }, tint: '#F2711C' },
  stay: { label: 'Hotel', icon: { ios: 'bed.double.fill', android: 'hotel' }, tint: '#E5427A' },
  temple: {
    label: 'Temple',
    icon: { ios: 'building.columns.fill', android: 'temple_buddhist' },
    tint: '#0F9DB3',
  },
  landmark: { label: 'Landmark', icon: { ios: 'star.fill', android: 'attractions' }, tint: '#0F9DB3' },
  museum: { label: 'Museum', icon: { ios: 'photo.artframe', android: 'museum' }, tint: '#0F9DB3' },
  nature: { label: 'Nature', icon: { ios: 'leaf.fill', android: 'park' }, tint: '#2E9E50' },
  beach: { label: 'Beach', icon: { ios: 'beach.umbrella.fill', android: 'beach_access' }, tint: '#2E9E50' },
  viewpoint: { label: 'Viewpoint', icon: { ios: 'binoculars.fill', android: 'landscape' }, tint: '#2E9E50' },
  activity: { label: 'Activity', icon: { ios: 'figure.hiking', android: 'kayaking' }, tint: '#0F9DB3' },
  market: { label: 'Market', icon: { ios: 'basket.fill', android: 'storefront' }, tint: '#3D7BE0' },
  shopping: { label: 'Shop', icon: { ios: 'bag.fill', android: 'shopping_bag' }, tint: '#3D7BE0' },
  transport: { label: 'Transport', icon: { ios: 'bus.fill', android: 'directions_bus' }, tint: '#3D7BE0' },
  fuel: { label: 'Gas', icon: { ios: 'fuelpump.fill', android: 'local_gas_station' }, tint: '#5B6B7F' },
  money: { label: 'ATM & bank', icon: { ios: 'banknote.fill', android: 'local_atm' }, tint: '#5B6B7F' },
  health: { label: 'Health', icon: { ios: 'cross.case.fill', android: 'local_hospital' }, tint: '#D93B30' },
  other: { label: 'Other', icon: { ios: 'mappin', android: 'location_on' }, tint: '#5B6B7F' },
};
