import { Avatar, Badge, ListItem } from '@/ui';

import { playerName } from '../api';

// Vrstica igralca v seznamu: začetnice, ime, podnaslov (npr. ekipa ali datum rojstva)
// in številka dresa. Več vrstic damo v <Card padded={false}> z <Divider /> vmes.
export function PlayerRow({
  player,
  subtitle,
  onPress,
}: {
  player: { first_name: string; last_name: string; jersey_number: number | null };
  subtitle?: string;
  onPress?: () => void;
}) {
  const name = playerName(player);
  return (
    <ListItem
      title={name}
      subtitle={subtitle}
      leading={<Avatar name={name} size={40} />}
      onPress={onPress}
      trailing={player.jersey_number !== null ? <Badge label={`#${player.jersey_number}`} /> : undefined}
    />
  );
}
