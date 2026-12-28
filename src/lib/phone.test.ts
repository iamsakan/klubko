import { formatPhoneInput } from './phone';

it.each([
  ['031234567', '031 234 567'],
  ['+38631234567', '+386 31 234 567'],
  ['+14155552671', '+1 415 555 2671'],
  ['+442079460123', '+44 20 7946 0123'],
  ['', ''],
])('oblikuje %s v %s', (input, expected) => {
  expect(formatPhoneInput(input, '')).toBe(expected);
});

it('ob brisanju presledka ne odstrani števk', () => {
  expect(formatPhoneInput('031234', '031 234')).toBe('031234');
});

it('ob brisanju oblikovanja ohrani vse števke tudi pri tuji številki', () => {
  expect(formatPhoneInput('(415)555', '(415) 555')).toBe('(415)555');
});

it('ne odstrani vsebine, ki je knjižnica ne more oblikovati', () => {
  expect(formatPhoneInput('+386 31 234 567 ext 42', '')).toBe('+386 31 234 567 ext 42');
});
