// Nastavitve za Jest (testi komponent). Zagon: npm test
/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo', // Expo pripravi okolje React Native za teste
  roots: ['<rootDir>/src'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1', // enaka bližnjica kot v tsconfig.json (@/ui -> src/ui)
  },
};
