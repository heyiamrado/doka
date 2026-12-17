import { guessCategory } from './guess-category';

describe('guessCategory', () => {
  it('guesses from clear words in the name', () => {
    expect(guessCategory('Kep Crab Market')).toBe('market');
    expect(guessCategory('Epic Arts Café')).toBe('cafe');
    expect(guessCategory('Bokor National Park')).toBe('nature');
    expect(guessCategory('Wat Phnom')).toBe('temple');
    expect(guessCategory('Kampot Museum')).toBe('museum');
    expect(guessCategory('Monyda boutique')).toBe('stay');
    expect(guessCategory('Long Lina Guest House')).toBe('stay');
    expect(guessCategory('Kep Beach')).toBe('beach');
    expect(guessCategory('Acleda Bank')).toBe('money');
    expect(guessCategory('U-Care Pharmacy')).toBe('health');
  });

  it('leaves unclear names for the traveller to choose', () => {
    expect(guessCategory('Monyda')).toBeUndefined();
    expect(guessCategory('Sunrise 88')).toBeUndefined();
  });
});
