import { Alert, Platform } from 'react-native';

// Vpraša uporabnika za potrditev (npr. pred brisanjem). Vrne true, če potrdi.
//   if (await confirm('Izbriši ekipo?', 'Igralci ostanejo v klubu brez ekipe.')) { ... }
// Na webu uporabi brskalnikovo okno (Alert v brskalniku ne deluje), na telefonu sistemsko.
export function confirm(title: string, message: string, confirmLabel = 'Izbriši'): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Prekliči', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
