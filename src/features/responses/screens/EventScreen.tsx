import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { formatDateTime } from '@/lib/dates';
import { isStaff } from '@/lib/roles';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Loading,
  Notice,
  Screen,
  SectionTitle,
  Text,
  colors,
  spacing,
} from '@/ui';

import { ParentResponses, ResponseSummary } from '../components';
import { useResponses } from '../hooks';

export function EventScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { role } = useAuth();
  const query = useResponses(eventId);
  const event = query.data;
  return (
    <Screen onRefresh={() => query.refetch()}>
      <Stack.Screen options={{ title: event?.title ?? 'Dogodek' }} />
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : !event ? (
        <EmptyState
          icon="search-outline"
          title="Dogodka ni"
          message="Dogodek ne obstaja ali do njega nimate dostopa."
        />
      ) : (
        <>
          <Card hero>
            <View style={{ gap: spacing.sm }}>
              <Text color={colors.onHero} variant="heading">
                {event.title}
              </Text>
              <Text color={colors.onHero}>
                {event.team.name} · {formatDateTime(event.starts_at)}
              </Text>
              {event.location ? <Text color={colors.onHero}>{event.location}</Text> : null}
            </View>
          </Card>
          <SectionTitle title="Udeležba" />
          {isStaff(role) ? (
            <>
              {event.cancelled ? <Notice tone="info" text="Dogodek je odpovedan." /> : null}
              <ResponseSummary event={event} />
              <Button
                label="Prisotnost"
                icon="checkmark-done-outline"
                onPress={() => router.push(`/${role}/calendar/${eventId}/attendance`)}
              />
            </>
          ) : role === 'stars' ? (
            <ParentResponses key={event.id} event={event} />
          ) : null}
        </>
      )}
    </Screen>
  );
}
