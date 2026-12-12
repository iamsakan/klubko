// Zneski: v bazi so v CENTIH kot celo število (invoices.amount_cents = 2500), da ni napak
// z decimalnimi števili; uporabnik jih vidi in vpisuje v evrih: '25,00 €'.

// 2500 -> '25,00 €', 125000 -> '1.250,00 €'
export function formatEur(cents: number): string {
  const euros = Math.floor(Math.abs(cents) / 100);
  const rest = String(Math.abs(cents) % 100).padStart(2, '0');
  // pike med tisočicami: 1250 -> '1.250'
  const grouped = String(euros).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${cents < 0 ? '-' : ''}${grouped},${rest} €`;
}

// Vpis zneska -> centi: '25' -> 2500, '25,5' -> 2550, '25.50 €' -> 2550.
// Neveljaven, ničen ali negativen znesek -> null (račun mora biti večji od 0).
export function parseEur(text: string): number | null {
  const clean = text.replace(/\s|€/g, '');
  const match = /^(\d{1,6})(?:[,.](\d{1,2}))?$/.exec(clean);
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return cents > 0 ? cents : null;
}
