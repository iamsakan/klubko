// Modul Nadzorna plošča – hooki. Ključi se začnejo z imenom modula, ki podatke spreminja
// ('players', 'invoices', 'attendance'), zato se pregled osveži po vsaki spremembi v njem.
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { todayIso } from '@/lib/dates';

import { fetchOpenInvoices, fetchPlayerCounts, fetchRecentAttendance } from './api';

export function usePlayerCounts() {
  const { club } = useAuth();
  return useQuery({
    queryKey: ['players', 'counts', club?.id],
    queryFn: () => fetchPlayerCounts(club!.id),
    enabled: !!club,
  });
}

export function useOpenInvoices() {
  const { club } = useAuth();
  return useQuery({
    queryKey: ['invoices', 'open', club?.id],
    queryFn: () => fetchOpenInvoices(club!.id),
    enabled: !!club,
  });
}

export function useRecentAttendance() {
  const { club } = useAuth();
  return useQuery({
    queryKey: ['attendance', 'recent', club?.id, todayIso()],
    queryFn: () => {
      const since = new Date();
      since.setDate(since.getDate() - 30); // natančno mejo 30 dni določi attendanceStats
      return fetchRecentAttendance(club!.id, since.toISOString());
    },
    enabled: !!club,
  });
}
