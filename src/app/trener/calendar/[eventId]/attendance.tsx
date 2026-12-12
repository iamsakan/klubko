import { ComingSoon } from '@/features/shell/ComingSoon';

// Vpis prisotnosti na dogodku: /trener/calendar/<id dogodka>/attendance (gumb »Prisotnost« na dogodku).
// TODO (modul Prisotnost): seznam igralcev ekipe dogodka; za vsakega stanje prisoten / zamuda /
// opravičen / odsoten in opomba (tabela attendance, stanja v tipu attendance_status).
// Vpisuje lahko, kdor sme upravljati dogodek (funkcija can_manage_event v bazi).
export default function Attendance() {
  return (
    <ComingSoon
      title="Prisotnost"
      icon="checkmark-done-outline"
      message="Tu bo vpis prisotnosti igralcev na dogodku."
    />
  );
}
