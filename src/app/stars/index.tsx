import { useAuth } from '@/features/auth/AuthProvider';
import { ComingSoon } from '@/features/shell/ComingSoon';

// TODO (modul Potrjevanje udeležbe): naslednji dogodki otrok z gumboma »Pride« / »Ne pride«
// (tabela event_responses).
export default function Home() {
  const { profile } = useAuth();
  const firstName = profile?.full_name.split(' ')[0] ?? '';
  return (
    <ComingSoon
      title={`Pozdravljeni, ${firstName}`}
      icon="today-outline"
      message="Tu bodo naslednji treningi in tekme vaših otrok."
    />
  );
}
