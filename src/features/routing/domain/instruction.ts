export type Maneuver = {
  type: string;
  modifier?: string;
  exit?: number;
};

const turns: Record<string, string> = {
  uturn: 'Make a U-turn',
  'sharp right': 'Turn sharp right',
  right: 'Turn right',
  'slight right': 'Bear right',
  straight: 'Go straight',
  'slight left': 'Bear left',
  left: 'Turn left',
  'sharp left': 'Turn sharp left',
};

export function instruction({ type, modifier, exit }: Maneuver, road: string, place: string) {
  const onto = road ? ` onto ${road}` : '';
  if (type === 'arrive') return `Arrive at ${place}`;
  if (type === 'depart') return road ? `Head out on ${road}` : 'Head out';
  if (type === 'roundabout' || type === 'rotary') {
    return exit ? `Take exit ${exit} at the roundabout${onto}` : `Go through the roundabout${onto}`;
  }
  if (type === 'continue' || type === 'new name' || modifier === 'straight') {
    return road ? `Continue on ${road}` : 'Continue straight';
  }
  return `${turns[modifier ?? ''] ?? 'Continue'}${onto}`;
}
