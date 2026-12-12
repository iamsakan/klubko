import { ComingSoon } from '@/features/shell/ComingSoon';

// TODO (modul Koledar in dogodki): dogodki trenerjevih ekip (RLS vrne samo te); nov dogodek, urejanje, odpoved.
// TODO (modul Prisotnost): na preteklem dogodku vpis prisotnosti igralcev (tabela attendance).
// Klik na dogodek odpre podrobnosti: router.push(`/trener/calendar/${event.id}`) (datoteka [eventId]).
export default function Calendar() {
  return (
    <ComingSoon
      title="Koledar"
      subtitle="Treningi in tekme vaših ekip"
      icon="calendar-outline"
      message="Tu bo koledar dogodkov vaših ekip in vpis prisotnosti."
    />
  );
}
