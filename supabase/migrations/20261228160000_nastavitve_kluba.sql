-- Podatki za plačilo so neobvezni; IBAN hranimo brez presledkov in z velikimi črkami.
alter table public.clubs
  add column payment_recipient text,
  add column iban text,
  add constraint clubs_payment_recipient_length check (char_length(payment_recipient) <= 120),
  add constraint clubs_iban_format check (iban ~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$');
