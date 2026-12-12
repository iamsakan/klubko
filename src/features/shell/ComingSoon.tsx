import { EmptyState, Screen, type IconName } from '@/ui';

// Zaslon za del aplikacije, ki ga bo dodala ena od skupin (moduli).
// Skupina, ki modul naredi, ta prikaz v svoji datoteki zamenja s pravo vsebino.
export function ComingSoon({
  title,
  subtitle,
  icon,
  message,
  actionLabel,
  actionIcon,
  onAction,
}: {
  title: string;
  subtitle?: string;
  icon: IconName;
  message: string;
  actionLabel?: string; // neobvezen gumb, npr. na naslednji zaslon modula
  actionIcon?: IconName;
  onAction?: () => void;
}) {
  return (
    <Screen title={title} subtitle={subtitle}>
      <EmptyState
        icon={icon}
        title="Še v izdelavi"
        message={message}
        actionLabel={actionLabel}
        actionIcon={actionIcon}
        onAction={onAction}
      />
    </Screen>
  );
}
