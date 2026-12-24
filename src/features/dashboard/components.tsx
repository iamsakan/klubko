import { type UseQueryResult } from '@tanstack/react-query';
import { type ReactNode } from 'react';

import { formatEur } from '@/lib/money';
import { Card, colors, ErrorState, Loading, Notice, SectionTitle, StatGrid, StatTile, Text } from '@/ui';

import type { AttendedEvent, OpenInvoice } from './api';
import { invoiceTotals, recentAttendance } from './stats';

// Deli pregleda, ki jih uporabljajo domači zasloni vodstva, trenerja in starša.

// Nalaganje, napaka ali vsebina ene poizvedbe. Napaka v enem delu ne skrije ostalih.
export function Section<T>({
  query,
  rows = 1,
  children,
}: {
  query: UseQueryResult<T>;
  rows?: number;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <Loading rows={rows} />;
  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;
  return children(query.data);
}

export function EmptyCard({ text }: { text: string }) {
  return (
    <Card>
      <Text color={colors.textMuted}>{text}</Text>
    </Card>
  );
}

// Odprti računi: vodstvo dobi vse v klubu, starš samo račune svojih otrok (RLS)
export function InvoicesOverview({ query }: { query: UseQueryResult<OpenInvoice[]> }) {
  return (
    <>
      <SectionTitle title="Odprti računi" />
      <Section query={query}>
        {(invoices) => {
          const { count, cents, overdueCount, overdueCents } = invoiceTotals(invoices);
          if (count === 0) return <EmptyCard text="Ni odprtih računov" />;
          return (
            <>
              <StatGrid>
                <StatTile label="Število" value={String(count)} />
                <StatTile label="Skupaj" value={formatEur(cents)} />
              </StatGrid>
              {overdueCount > 0 ? (
                <Notice tone="danger" text={`Zapadli: ${overdueCount} · ${formatEur(overdueCents)}`} />
              ) : null}
            </>
          );
        }}
      </Section>
    </>
  );
}

// Prisotnost v zadnjih 30 dneh: ena ploščica na ekipo ali na otroka
export function AttendanceOverview({
  query,
  items,
  emptyText,
}: {
  query: UseQueryResult<AttendedEvent[]>;
  items: { name: string; filter: { teamId: string } | { playerId: string } }[];
  emptyText: string; // ko ni nobene ekipe oziroma otroka
}) {
  return (
    <>
      <SectionTitle title="Prisotnost, zadnjih 30 dni" />
      <Section query={query}>
        {(events) =>
          items.length === 0 ? (
            <EmptyCard text={emptyText} />
          ) : (
            <StatGrid>
              {items.map(({ name, filter }) => {
                const ratio = recentAttendance(events, filter);
                return (
                  <StatTile
                    key={'teamId' in filter ? filter.teamId : filter.playerId}
                    label={name}
                    value={ratio === undefined ? 'Ni vpisov' : `${Math.round(ratio * 100)} %`}
                    progress={ratio}
                  />
                );
              })}
            </StatGrid>
          )
        }
      </Section>
    </>
  );
}
