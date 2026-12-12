import { router, useLocalSearchParams } from 'expo-router';

import { ComingSoon } from '@/features/shell/ComingSoon';

// Podrobnosti dogodka. Sem vodi klik na dogodek v koledarju: /trener/calendar/<id dogodka>.
// TODO (modul Koledar in dogodki): podatki dogodka (tabela events): vrsta, naslov, ekipa, začetek in konec,
// kraj, opombe; urejanje in odpoved (cancelled). Kdo sme urejati, pove funkcija can_manage_event v bazi.
// TODO (modul Potrjevanje udeležbe): igralci ekipe z odgovori staršev »pride« / »ne pride« in razlogom
// (tabela event_responses).
// Zaslon je skupen adminu in trenerju – ko nastane prava vsebina, naj bo v src/features/<modul>/screens
// (kot pri ekipah), tu pa samo izvoz.
export default function EventDetail() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  return (
    <ComingSoon
      title="Dogodek"
      icon="calendar-outline"
      message="Tu bodo podrobnosti dogodka in odgovori staršev, ali otrok pride."
      actionLabel="Prisotnost"
      actionIcon="checkmark-done-outline"
      onAction={() => router.push(`/trener/calendar/${eventId}/attendance`)}
    />
  );
}
