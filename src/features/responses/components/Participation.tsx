import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { isPast } from '@/lib/dates';
import { responseBadge } from '@/lib/labels';
import { Badge, Card, Divider, EmptyState, Notice, StatGrid, StatTile, Text, spacing } from '@/ui';

import type { ResponseEvent } from '../api';
import { useRespond } from '../hooks';
import { roster } from '../roster';
import { ResponseForm } from './ResponseForm';

function ChildResponse({
  event,
  player,
  closed,
}: {
  event: ResponseEvent;
  player: ReturnType<typeof roster>[number];
  closed: boolean;
}) {
  const mutation = useRespond(event.id, player.id);
  return (
    <Card>
      <ResponseForm
        key={player.answer?.reason}
        player={player}
        closed={closed}
        pendingComing={mutation.isPending ? mutation.variables.coming : undefined}
        error={mutation.error}
        saved={mutation.isSuccess}
        onSubmit={(input) => {
          if (!closed && Date.now() < Date.parse(event.starts_at)) mutation.mutate(input);
        }}
      />
    </Card>
  );
}

export function ParentResponses({ event }: { event: ResponseEvent }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const remaining = Date.parse(event.starts_at) - Date.now();
    if (remaining < 0 || event.cancelled) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(remaining + 1, 2147483647));
    return () => clearTimeout(timer);
  }, [event.starts_at, event.cancelled, now]);
  const message = event.cancelled
    ? 'Dogodek je odpovedan.'
    : isPast(event.starts_at) || now >= Date.parse(event.starts_at)
      ? 'Dogodek se je že začel.'
      : null;
  const players = roster(event);
  if (!players.length) return <Notice tone="info" text="V ekipi dogodka nimate povezanih otrok." />;
  return (
    <>
      {message ? <Notice tone="info" text={message} /> : null}
      {players.map((player) => (
        <ChildResponse key={player.id} event={event} player={player} closed={!!message} />
      ))}
    </>
  );
}

export function ResponseSummary({ event }: { event: ResponseEvent }) {
  const players = roster(event);
  if (!players.length)
    return <EmptyState icon="people-outline" title="Ni igralcev" message="V ekipo dodajte igralce." />;
  return (
    <>
      <StatGrid>
        {[true, false, undefined].map((status) => {
          const { label } = responseBadge(status);
          return (
            <StatTile
              key={label}
              label={label}
              value={String(players.filter((p) => p.answer?.coming === status).length)}
            />
          );
        })}
      </StatGrid>
      <Card>
        {players.map(({ id, name, answer }, index) => (
          <View key={id} style={styles.content}>
            {index > 0 ? <Divider /> : null}
            <View style={styles.row}>
              <Text variant="bodyStrong">{name}</Text>
              <Badge {...responseBadge(answer?.coming)} />
            </View>
            {answer?.reason ? <Text>{answer.reason}</Text> : null}
          </View>
        ))}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingBottom: spacing.xs },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
});
