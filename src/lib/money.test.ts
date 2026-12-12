import { formatEur, parseEur } from './money';

describe('zneski', () => {
  it('formatEur', () => {
    expect(formatEur(2500)).toBe('25,00 €');
    expect(formatEur(5)).toBe('0,05 €');
    expect(formatEur(125000)).toBe('1.250,00 €');
    expect(formatEur(123456789)).toBe('1.234.567,89 €');
  });

  it('parseEur sprejme vejico ali piko in znak €', () => {
    expect(parseEur('25')).toBe(2500);
    expect(parseEur('25,5')).toBe(2550);
    expect(parseEur('25.50 €')).toBe(2550);
    expect(parseEur(' 7,05 ')).toBe(705);
  });

  it('parseEur zavrne ničen, negativen in neveljaven znesek', () => {
    expect(parseEur('0')).toBeNull();
    expect(parseEur('-5')).toBeNull();
    expect(parseEur('25,555')).toBeNull();
    expect(parseEur('abc')).toBeNull();
    expect(parseEur('')).toBeNull();
  });
});
