import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, View } from 'react-native';

// ZAČASNI zaslon za preverjanje povezave s Supabase.
// V koraku 10 ga zamenja preusmeritev glede na prijavo in vlogo.
export default function Home() {
  const health = useQuery({
    queryKey: ['supabase-health'],
    queryFn: async () => {
      // fetch nima časovne omejitve: če strežnik ne odgovori, bi čakali v nedogled.
      // Po 5 s zahtevo prekinemo, da se prikaže napaka.
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/auth/v1/health`, {
          headers: { apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '' },
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return true;
      } catch (e) {
        if (controller.signal.aborted) throw new Error('ni odgovora v 5 s');
        throw e;
      } finally {
        clearTimeout(timer);
      }
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pozdravljen v Klubku!</Text>
      {health.isPending && <Text>Preverjam povezavo s Supabase …</Text>}
      {health.isSuccess && <Text>Povezava s Supabase deluje ✅</Text>}
      {health.isError && <Text>Supabase ni dosegljiv ❌ ({health.error.message})</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 24, fontWeight: '700' },
});
