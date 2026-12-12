import { ComingSoon } from '@/features/shell/ComingSoon';

// TODO (modul Koledar in dogodki): dogodki vseh ekip kluba (tabela events) po dnevih;
// nov dogodek, urejanje in odpoved (pravice: funkcija can_manage_event v bazi).
// Klik na dogodek odpre podrobnosti: router.push(`/admin/calendar/${event.id}`) (datoteka [eventId]).
export default function Calendar() {
  return (
    <ComingSoon
      title="Koledar"
      subtitle="Treningi, tekme in drugi dogodki"
      icon="calendar-outline"
      message="Tu bo koledar dogodkov vseh ekip kluba."
    />
  );
}
