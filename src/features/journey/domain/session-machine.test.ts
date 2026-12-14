import { canApply, nextStatus } from './session-machine';

describe('session machine', () => {
  it('moves through pause, resume and end', () => {
    expect(nextStatus('active', 'pause')).toBe('paused');
    expect(nextStatus('paused', 'resume')).toBe('active');
    expect(nextStatus('paused', 'end')).toBe('ended');
  });

  it('refuses illegal moves', () => {
    expect(canApply('ended', 'resume')).toBe(false);
    expect(() => nextStatus('active', 'resume')).toThrow();
  });
});
