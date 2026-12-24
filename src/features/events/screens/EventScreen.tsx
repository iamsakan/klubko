import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { ParentResponses, ResponseSummary } from '@/features/responses/components';
import { formatDateTime, formatTime } from '@/lib/dates';
import { errorMessage } from '@/lib/errors';
import { CANCELLED_BADGE, EVENT_TYPES } from '@/lib/labels';
import {
  Badge,
  Button,
  Card,
  colors,
  EmptyState,
  ErrorState,
  Loading,
  Notice,
  Screen,
  SectionTitle,
  spacing,
  Text,
  useConfirm,
} from '@/ui';

import { useDeleteEvent, useEvent, useSetEventCancelled } from '../hooks';
import { canManageTeam } from '../utils';

// Podrobnosti dogodka. Vodstvo in trener ekipe vidita odgovore ter urejata dogodek, starš odgovarja.
export function EventScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { role, userId } = useAuth();
  const base = `/${role}/calendar`;
  const query = useEvent(eventId);
  const setCancelled = useSetEventCancelled(eventId);
  const remove = useDeleteEvent();
  const { confirm, dialog } = useConfirm();

  if (query.isPending) {
    return (
      <Screen>
        <Loading />
      </Screen>
    );
  }
  if (query.isError) {
    return (
      <Screen>
        <ErrorState onRetry={() => query.refetch()} />
      </Screen>
    );
  }
  if (!query.data) {
    return (
      <Screen>
        <EmptyState
          icon="search-outline"
          title="Dogodka ni"
          message="Dogodek ne obstaja ali do njega nimate dostopa."
        />
      </Screen>
    );
  }

  const event = query.data;
  const type = EVENT_TYPES[event.type];
  const canManage = canManageTeam(role, userId, event.team);
  const failed = setCancelled.error ?? remove.error;

  const onCancel = async () => {
    const ok = await confirm({
      title: `Odpovem dogodek ${event.title}?`,
      message: 'Dogodek ostane v koledarju z oznako »Odpovedano«. Odpoved lahko pozneje razveljavite.',
      confirmLabel: 'Odpovej',
    });
    if (ok) setCancelled.mutate(true);
  };
  const onDelete = async () => {
    const ok = await confirm({
      title: `Izbrišem dogodek ${event.title}?`,
      message:
        'Izbrišejo se tudi odgovori o udeležbi in vpisana prisotnost. Če dogodek samo odpade, ga raje odpovejte.',
    });
    if (ok) remove.mutate(event.id, { onSuccess: () => router.dismissTo(base) });
  };

  return (
    <Screen onRefresh={() => query.refetch()}>
      <Stack.Screen options={{ title: event.title }} />
      {dialog}

      <Card hero>
        <View style={styles.heroRow}>
          <View style={styles.heroTexts}>
            <Text variant="title" color={colors.onHero}>
              {event.title}
            </Text>
            <Text color={colors.heroMuted}>
              {type.label} · {event.team.name}
            </Text>
            <Text color={colors.onHero}>
              {formatDateTime(event.starts_at)}
              {event.ends_at ? `–${formatTime(event.ends_at)}` : ''}
            </Text>
            {event.location ? <Text color={colors.heroMuted}>{event.location}</Text> : null}
            {event.cancelled ? <Badge {...CANCELLED_BADGE} /> : null}
          </View>
          {canManage ? (
            <Button
              label="Uredi"
              icon="create-outline"
              size="sm"
              variant="secondary"
              onPress={() => router.push(`${base}/${event.id}/edit`)}
            />
          ) : null}
        </View>
      </Card>

      {event.notes ? (
        <>
          <SectionTitle title="Opombe" />
          <Card>
            <Text>{event.notes}</Text>
          </Card>
        </>
      ) : null}

      <SectionTitle title="Udeležba" />
      {canManage ? (
        <>
          <ResponseSummary event={event} />
          <Button
            label="Prisotnost"
            icon="checkmark-done-outline"
            onPress={() => router.push(`${base}/${event.id}/attendance`)}
          />
          <View style={styles.danger}>
            {failed ? <Notice tone="danger" text={errorMessage(failed)} /> : null}
            {event.cancelled ? (
              <Button
                label="Razveljavi odpoved"
                icon="refresh"
                variant="secondary"
                loading={setCancelled.isPending}
                onPress={() => setCancelled.mutate(false)}
              />
            ) : (
              <Button
                label="Odpovej dogodek"
                icon="close-circle-outline"
                variant="secondary"
                loading={setCancelled.isPending}
                onPress={onCancel}
              />
            )}
            <Button
              label="Izbriši dogodek"
              icon="trash-outline"
              variant="danger"
              loading={remove.isPending}
              onPress={onDelete}
            />
          </View>
        </>
      ) : (
        <ParentResponses key={event.id} event={event} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: spacing.md },
  heroTexts: { flexGrow: 1, flexShrink: 1, flexBasis: 180, gap: spacing.xs },
  danger: { gap: spacing.md, marginTop: spacing.xl },
});
