import { ComingSoon } from '@/features/shell/ComingSoon';

// TODO (modul Koledar in dogodki): dogodki ekip, v katerih so otroci starša (RLS vrne samo te).
// TODO (modul Potrjevanje udeležbe): potrditev ali odpoved udeležbe otroka z razlogom (tabela event_responses).
// Klik na dogodek odpre podrobnosti: router.push(`/stars/calendar/${event.id}`) (datoteka [eventId]).
export default function Calendar() {
  return (
    <ComingSoon
      title="Koledar"
      subtitle="Treningi in tekme vaših otrok"
      icon="calendar-outline"
      message="Tu bo koledar dogodkov vaših otrok s potrjevanjem udeležbe."
    />
  );
}
