import { errorMessage } from './errors';

describe('errorMessage', () => {
  it('naše sporočilo iz baze (P0001) pokaže neposredno', () => {
    expect(errorMessage({ code: 'P0001', message: 'Koda ni veljavna.' })).toBe('Koda ni veljavna.');
  });

  it('podvojen zapis (23505): privzeto ali besedilo modula', () => {
    expect(errorMessage({ code: '23505', message: 'duplicate key' })).toBe('Tak zapis že obstaja.');
    expect(errorMessage({ code: '23505' }, { unique: 'Vaja s tem imenom že obstaja.' })).toBe(
      'Vaja s tem imenom že obstaja.',
    );
  });

  it('kršen check (23514) in tehnične napake', () => {
    expect(errorMessage({ code: '23514' })).toBe('Vneseni podatki niso veljavni.');
    expect(errorMessage(new TypeError('Failed to fetch'))).toBe('Ni povezave s strežnikom.');
    expect(errorMessage({ code: '42P01', message: 'relation does not exist' })).toBe(
      'Prišlo je do napake. Poskusite znova.',
    );
  });
});
