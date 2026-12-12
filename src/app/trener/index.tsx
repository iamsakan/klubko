import { useAuth } from '@/features/auth/AuthProvider';
import { ComingSoon } from '@/features/shell/ComingSoon';

// TODO (modul Koledar in dogodki): naslednji dogodki trenerjevih ekip;
// pri današnjem treningu hiter dostop do vpisa prisotnosti (modul Prisotnost).
export default function Home() {
  const { profile } = useAuth();
  const firstName = profile?.full_name.split(' ')[0] ?? '';
  return (
    <ComingSoon
      title={`Pozdravljeni, ${firstName}`}
      icon="today-outline"
      message="Tu bodo naslednji treningi in tekme vaših ekip."
    />
  );
}
