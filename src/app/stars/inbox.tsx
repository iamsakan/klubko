import { ComingSoon } from '@/features/shell/ComingSoon';

// TODO (modul Obvestila): prejeta obvestila kluba in trenerjev (tabela notifications), označi kot prebrano;
// potisna obvestila (tabela push_tokens).
export default function Inbox() {
  return (
    <ComingSoon
      title="Obvestila"
      subtitle="Sporočila kluba in trenerjev"
      icon="notifications-outline"
      message="Tu bodo obvestila kluba in trenerjev."
    />
  );
}
