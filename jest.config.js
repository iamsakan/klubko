// Nastavitve za Jest (testi komponent). Zagon: npm test

// Testi časov (npr. 16:00 UTC -> '17:00') računajo s slovenskim časom, ne glede na računalnik ali CI
process.env.TZ = 'Europe/Ljubljana';

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo', // Expo pripravi okolje React Native za teste
  roots: ['<rootDir>/src'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1', // enaka bližnjica kot v tsconfig.json (@/ui -> src/ui)
  },
};
