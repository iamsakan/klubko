import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// Korenski layout: ovije vse zaslone aplikacije.
export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
