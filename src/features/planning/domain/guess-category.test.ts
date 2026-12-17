import { guessCategory } from './guess-category';

describe('guessCategory', () => {
  it('guesses from clear words in the name', () => {
    expect(guessCategory('Kep Crab Market')).toBe('shopping');
    expect(guessCategory('Epic Arts Café')).toBe('food');
    expect(guessCategory('Bokor National Park')).toBe('nature');
    expect(guessCategory('Wat Phnom')).toBe('landmark');
    expect(guessCategory('Kampot Museum')).toBe('museum');
  });

  it('leaves unclear names for the traveller to choose', () => {
    expect(guessCategory('Monyda boutique')).toBeUndefined();
    expect(guessCategory('Sunrise Guesthouse')).toBeUndefined();
  });
});
