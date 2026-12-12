import { ComingSoon } from '@/features/shell/ComingSoon';

// Napredek otroka (samo ogled): /stars/children/<id igralca>/progress (vrstica »Napredek« na profilu).
// TODO (modul Napredek igralcev): rezultati vaj in testov otroka (tabela exercise_results) z grafom
// skozi čas. Starš rezultatov ne vpisuje – RLS mu dovoli samo branje za svoje otroke.
export default function ChildProgress() {
  return (
    <ComingSoon
      title="Napredek"
      icon="trending-up-outline"
      message="Tu bodo rezultati vaj in testov vašega otroka."
    />
  );
}
