import { updateProfile } from './api';

const mockUpdate = jest.fn();
const mockEq = jest.fn();
const mockSelect = jest.fn();
const mockSingle = jest.fn();

jest.mock('@/lib/supabase', () => ({
  supabase: { from: () => ({ update: mockUpdate }) },
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockUpdate.mockReturnValue({ eq: mockEq });
  mockEq.mockReturnValue({ select: mockSelect });
  mockSelect.mockReturnValue({ single: mockSingle });
  mockSingle.mockResolvedValue({
    data: { id: 'user-1', full_name: 'Ana', email: 'ana@example.test', phone: '123' },
    error: null,
  });
});

it('ob spremembi imena ne prepiše nespremenjene telefonske številke', async () => {
  await updateProfile('user-1', { fullName: 'Ana' });
  expect(mockUpdate).toHaveBeenCalledWith({ full_name: 'Ana' });
});

it('ob odstranitvi številke shrani null', async () => {
  await updateProfile('user-1', { fullName: 'Ana', phone: '' });
  expect(mockUpdate).toHaveBeenCalledWith({ full_name: 'Ana', phone: null });
});
