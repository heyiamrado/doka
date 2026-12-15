import { instruction } from './instruction';

describe('instruction', () => {
  it('names the turn and the road', () => {
    expect(instruction({ type: 'turn', modifier: 'left' }, 'Street 1', 'Café')).toBe(
      'Turn left onto Street 1',
    );
    expect(instruction({ type: 'turn', modifier: 'slight right' }, '', 'Café')).toBe('Bear right');
  });

  it('handles roundabouts, straight roads and arrival', () => {
    expect(instruction({ type: 'roundabout', exit: 2 }, 'NR3', 'Café')).toBe(
      'Take exit 2 at the roundabout onto NR3',
    );
    expect(instruction({ type: 'new name', modifier: 'straight' }, 'Riverside', 'Café')).toBe(
      'Continue on Riverside',
    );
    expect(instruction({ type: 'arrive' }, '', 'Epic Arts Café')).toBe('Arrive at Epic Arts Café');
  });
});
