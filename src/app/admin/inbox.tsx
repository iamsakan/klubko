import { ComingSoon } from '@/features/shell/ComingSoon';

// TODO (modul Obvestila): prejeta obvestila (tabela notifications), označi kot prebrano;
// pošiljanje obvestila članom ekipe ali kluba; potisna obvestila (tabela push_tokens).
export default function Inbox() {
  return (
    <ComingSoon
      title="Obvestila"
      subtitle="Sporočila klubu in ekipam"
      icon="notifications-outline"
      message="Tu bodo obvestila in pošiljanje sporočil ekipam."
    />
  );
}
