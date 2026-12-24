import { validate } from '@/lib/validation';

import { signUpSchema } from './schemas';

const values = {
  fullName: 'Maja Novak',
  email: 'maja@klubko.test',
  password: 'testno123',
  confirmPassword: 'testno123',
  termsAccepted: true,
};

describe('signUpSchema', () => {
  it('sprejme registracijo s soglasjem', () => {
    expect(validate(signUpSchema, values).data).toEqual(values);
  });

  it('brez soglasja registracija ni mogoča', () => {
    const { data, errors } = validate(signUpSchema, { ...values, termsAccepted: false });
    expect(data).toBeNull();
    expect(errors).toEqual({ termsAccepted: 'Za registracijo se morate strinjati s pogoji' });
  });
});
