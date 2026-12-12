import { ComingSoon } from '@/features/shell/ComingSoon';

// Podrobnosti dogodka za starša. Sem vodi klik na dogodek v koledarju: /stars/calendar/<id dogodka>.
// TODO (modul Koledar in dogodki): podatki dogodka (tabela events) – RLS staršu vrne samo dogodke ekip
// njegovih otrok.
// TODO (modul Potrjevanje udeležbe): za vsakega otroka iz ekipe dogodka gumba »Pride« / »Ne pride«
// in neobvezen razlog (tabela event_responses, en odgovor na otroka in dogodek).
export default function EventDetail() {
  return (
    <ComingSoon
      title="Dogodek"
      icon="calendar-outline"
      message="Tu bodo podrobnosti dogodka in potrditev, ali vaš otrok pride."
    />
  );
}
