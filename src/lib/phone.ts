import { AsYouType } from 'libphonenumber-js/max';

export function formatPhoneInput(value: string, previous: string): string {
  if (!/^\+?[\d\s().-]*$/.test(value)) return value;

  if (value.length === previous.length - 1) {
    let index = 0;
    while (index < value.length && value[index] === previous[index]) index++;
    if (
      /[\s().-]/.test(previous[index] ?? '') &&
      previous.slice(0, index) + previous.slice(index + 1) === value
    ) {
      return value;
    }
  }

  return new AsYouType('SI').input(value);
}
