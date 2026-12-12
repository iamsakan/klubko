import { ATTENDANCE_STATUS, invoiceBadge, responseBadge } from './labels';

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2027-03-14T10:00:00Z') });
});
afterEach(() => {
  jest.useRealTimers();
});

describe('oznake stanj', () => {
  it('račun: plačan, preklican, odprt in zapadel', () => {
    expect(invoiceBadge('placan', '2027-01-01')).toEqual({ label: 'Plačan', tone: 'success' });
    expect(invoiceBadge('preklican', '2027-01-01')).toEqual({ label: 'Preklican', tone: 'neutral' });
    expect(invoiceBadge('odprt', '2027-03-14')).toEqual({ label: 'Odprt', tone: 'warning' }); // rok je danes
    expect(invoiceBadge('odprt', '2027-03-13')).toEqual({ label: 'Zapadel', tone: 'danger' });
  });

  it('odgovor starša in prisotnost', () => {
    expect(responseBadge(true).label).toBe('Pride');
    expect(responseBadge(false).label).toBe('Ne pride');
    expect(responseBadge(null)).toEqual({ label: 'Brez odgovora', tone: 'neutral' });
    expect(ATTENDANCE_STATUS.opravicen).toEqual({ label: 'Opravičen', tone: 'info' });
  });
});
