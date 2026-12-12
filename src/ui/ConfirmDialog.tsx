import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { Text } from './Text';
import { TextField } from './TextField';
import { colors, radii, spacing } from './theme';

export interface ConfirmOptions {
  title: string; // npr. "Izbrišem ekipo Cicibani?"
  message: string; // kaj se bo zgodilo
  confirmLabel?: string; // napis na gumbu za potrditev (privzeto "Izbriši")
  destructive?: boolean; // nevarno dejanje -> rdeč gumb (privzeto true)
  // pri dejanjih, ki jih ni mogoče razveljaviti: uporabnik mora vpisati to besedilo (npr. ime
  // kluba ali "IZBRIŠI"), šele nato je gumb za potrditev omogočen; velike in male črke niso pomembne
  requireText?: string;
}

// Pogovorno okno za potrditev (temno okno na zatemnjenem ozadju).
// Enako deluje na webu in telefonu. Klik na ozadje ali tipka Esc pomeni "Prekliči".
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Izbriši',
  destructive = true,
  requireText,
  onConfirm,
  onCancel,
}: ConfirmOptions & { visible: boolean; onConfirm: () => void; onCancel: () => void }) {
  const [typed, setTyped] = useState('');
  const matches = !requireText || typed.trim().toLowerCase() === requireText.trim().toLowerCase();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.center}>
        {/* zatemnjeno ozadje; klik nanj zapre okno */}
        <Pressable
          style={[StyleSheet.absoluteFill, styles.overlay]}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Zapri okno"
        />
        <View style={styles.dialog} role="alertdialog" aria-modal aria-label={title}>
          <Text variant="heading">{title}</Text>
          <Text color={colors.textMuted}>{message}</Text>
          {requireText ? (
            <TextField
              label={`Za potrditev vpišite »${requireText}«`}
              value={typed}
              onChangeText={setTyped}
              autoCapitalize="none"
              autoCorrect={false}
            />
          ) : null}
          <View style={styles.actions}>
            <Button label="Prekliči" variant="secondary" onPress={onCancel} style={styles.flex} />
            <Button
              label={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              disabled={!matches}
              onPress={onConfirm}
              style={styles.flex}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

// Hook za preprosto uporabo v zaslonu:
//   const { confirm, dialog } = useConfirm();
//   const onDelete = async () => {
//     if (await confirm({ title: 'Izbrišem ekipo?', message: '...' })) remove.mutate(id);
//   };
//   return <Screen> ... {dialog} </Screen>;
// confirm() odpre okno in počaka na odgovor: true = potrdil, false = preklical.
export function useConfirm() {
  // odprto vprašanje (null = okno je zaprto) in funkcija, ki "odgovori" čakajočemu confirm()
  const [request, setRequest] = useState<(ConfirmOptions & { answer: (ok: boolean) => void }) | null>(null);

  const confirm = (options: ConfirmOptions) =>
    new Promise<boolean>((resolve) => setRequest({ ...options, answer: resolve }));

  const close = (ok: boolean) => {
    request?.answer(ok);
    setRequest(null);
  };

  const dialog = request ? (
    <ConfirmDialog visible {...request} onConfirm={() => close(true)} onCancel={() => close(false)} />
  ) : null;

  return { confirm, dialog };
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  overlay: { backgroundColor: colors.overlay },
  dialog: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
  },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
