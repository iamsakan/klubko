import { useAuth } from '@/features/auth/AuthProvider';
import { ComingSoon } from '@/features/shell/ComingSoon';

// TODO (modul Nadzorna plošča): pregled kluba za vodstvo – število ekip in igralcev,
// naslednji dogodki, odprti računi in prisotnost v zadnjem mesecu.
export default function Home() {
  const { profile } = useAuth();
  const firstName = profile?.full_name.split(' ')[0] ?? '';
  return (
    <ComingSoon
      title={`Pozdravljeni, ${firstName}`}
      icon="grid-outline"
      message="Tu bo pregled kluba: ekipe, naslednji dogodki, odprti računi in prisotnost."
    />
  );
}
