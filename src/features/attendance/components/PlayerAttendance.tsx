import { Fragment } from 'react';

import { formatDate, toLocalDate } from '@/lib/dates';
import { ATTENDANCE_STATUS } from '@/lib/labels';
import {
  Badge,
  Card,
  Divider,
  ErrorState,
  ListItem,
  Loading,
  SectionTitle,
  StatGrid,
  StatTile,
  Text,
  colors,
} from '@/ui';

import { usePlayerAttendance } from '../hooks';
import { attendanceStats } from '../stats';

export function PlayerAttendance({ playerId }: { playerId: string }) {
  const query = usePlayerAttendance(playerId);
  const records = query.data ?? [];
  const { month, season } = attendanceStats(records);
  return (
    <>
      <SectionTitle title="Prisotnost" />
      {query.isPending ? (
        <Loading rows={2} />
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : !records.length ? (
        <Card>
          <Text>Še ni vpisane prisotnosti</Text>
        </Card>
      ) : (
        <>
          <StatGrid>
            {[month, season].map(({ ratio }, i) => {
              const label = i === 0 ? 'Zadnjih 30 dni' : 'Sezona od 1. 9.';
              return (
                <StatTile
                  key={label}
                  label={label}
                  value={ratio === undefined ? 'Ni vpisov' : Math.round(ratio * 100) + ' %'}
                  progress={ratio}
                />
              );
            })}
          </StatGrid>
          <Text variant="caption" color={colors.textMuted}>
            Zamuda šteje kot prihod, opravičena odsotnost kot izostanek. Upoštevani so le dogodki z vpisano
            prisotnostjo.
          </Text>
          <Card padded={false}>
            {Object.entries(ATTENDANCE_STATUS).map(([key, status], index) => {
              const state = key as keyof typeof ATTENDANCE_STATUS;
              return (
                <Fragment key={key}>
                  {index > 0 ? <Divider /> : null}
                  <ListItem
                    title={status.label}
                    subtitle={`30 dni: ${month.counts[state]} · Sezona: ${season.counts[state]}`}
                  />
                </Fragment>
              );
            })}
          </Card>
          <SectionTitle title="Zadnji dogodki" />
          <Card padded={false}>
            {records.slice(0, 5).map(({ event_id, events, status }, index) => (
              <Fragment key={event_id}>
                {index > 0 ? <Divider /> : null}
                <ListItem
                  title={events.title}
                  subtitle={formatDate(toLocalDate(events.starts_at))}
                  detail={<Badge {...ATTENDANCE_STATUS[status]} />}
                />
              </Fragment>
            ))}
          </Card>
        </>
      )}
    </>
  );
}
