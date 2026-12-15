import type { Step } from '@/features/routing';
import type { IconName } from '@/ui';

export function turnIcon(step?: Step): IconName {
  if (!step || step.type === 'arrive') return { ios: 'mappin.circle.fill', android: 'location_on' };
  if (step.type === 'roundabout' || step.type === 'rotary') {
    return { ios: 'arrow.triangle.turn.up.right.circle', android: 'roundabout_right' };
  }
  if (step.modifier === 'uturn') return { ios: 'arrow.uturn.down', android: 'u_turn_left' };
  if (step.modifier?.includes('left')) return { ios: 'arrow.turn.up.left', android: 'turn_left' };
  if (step.modifier?.includes('right')) return { ios: 'arrow.turn.up.right', android: 'turn_right' };
  return { ios: 'arrow.up', android: 'straight' };
}
