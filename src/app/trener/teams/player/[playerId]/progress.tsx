import { ComingSoon } from '@/features/shell/ComingSoon';

// Napredek igralca: /trener/teams/player/<id igralca>/progress (vrstica »Napredek« na profilu igralca).
// TODO (modul Napredek igralcev): rezultati vaj in testov igralca (tabeli exercises in exercise_results)
// po vajah, z grafom skozi čas; vpis novega rezultata. Vaje kluba (exercises) ureja vodstvo ali trener.
export default function PlayerProgress() {
  return (
    <ComingSoon
      title="Napredek"
      icon="trending-up-outline"
      message="Tu bodo rezultati vaj in testov igralca ter vpis novih rezultatov."
    />
  );
}
