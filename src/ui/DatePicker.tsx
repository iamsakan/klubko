import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { formatDate, monthWeeks, todayIso } from '@/lib/dates';

import { Button, IconButton } from './Button';
import { Text } from './Text';
import { colors, MIN_TOUCH, radii, spacing } from './theme';

const WEEKDAYS = ['P', 'T', 'S', 'Č', 'P', 'S', 'N'];
const MONTHS = [
  'januar',
  'februar',
  'marec',
  'april',
  'maj',
  'junij',
  'julij',
  'avgust',
  'september',
  'oktober',
  'november',
  'december',
];

// Majhen koledar v oknu: klik na dan ga izbere in zapre okno. Datumi so v obliki 'LLLL-MM-DD'.
// Dvojni puščici premakneta leto (npr. za datum rojstva). Uporablja ga DateField.
export function DatePicker({
  value,
  onSelect,
  onClose,
}: {
  value: string | null; // izbrani datum; null = še ni izbran, odpre se tekoči mesec
  onSelect: (date: string) => void;
  onClose: () => void;
}) {
  const today = todayIso();
  const [shown, setShown] = useState(() => {
    const [year, month] = (value ?? today).split('-').map(Number);
    return { year, month };
  });

  const move = (months: number) =>
    setShown(({ year, month }) => {
      const index = year * 12 + (month - 1) + months;
      return { year: Math.floor(index / 12), month: (index % 12) + 1 };
    });

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.center}>
        <Pressable
          style={[StyleSheet.absoluteFill, styles.overlay]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Zapri koledar"
        />
        <View style={styles.dialog} role="dialog" aria-modal aria-label="Izbira datuma">
          <View style={styles.header}>
            <IconButton
              icon="play-back-outline"
              accessibilityLabel="Prejšnje leto"
              color={colors.textMuted}
              onPress={() => move(-12)}
            />
            <IconButton icon="chevron-back" accessibilityLabel="Prejšnji mesec" onPress={() => move(-1)} />
            <Text variant="bodyStrong" align="center" style={styles.flex} accessibilityLiveRegion="polite">
              {MONTHS[shown.month - 1]} {shown.year}
            </Text>
            <IconButton icon="chevron-forward" accessibilityLabel="Naslednji mesec" onPress={() => move(1)} />
            <IconButton
              icon="play-forward-outline"
              accessibilityLabel="Naslednje leto"
              color={colors.textMuted}
              onPress={() => move(12)}
            />
          </View>

          <View style={styles.week} aria-hidden>
            {WEEKDAYS.map((day, index) => (
              <Text
                key={index}
                variant="caption"
                align="center"
                color={colors.textSubtle}
                style={styles.flex}
              >
                {day}
              </Text>
            ))}
          </View>
          {monthWeeks(shown.year, shown.month).map((week, index) => (
            <View key={index} style={styles.week}>
              {week.map((date, day) => {
                if (!date) return <View key={day} style={styles.day} />;
                const selected = date === value;
                return (
                  <Pressable
                    key={day}
                    accessibilityRole="button"
                    accessibilityLabel={date === today ? `${formatDate(date)}, danes` : formatDate(date)}
                    aria-selected={selected}
                    onPress={() => onSelect(date)}
                    style={({ pressed }) => [
                      styles.day,
                      date === today && styles.today,
                      pressed && styles.pressed,
                      selected && styles.selected,
                    ]}
                  >
                    <Text variant="label" color={selected ? colors.onPrimary : colors.text}>
                      {Number(date.slice(8))}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}

          <View style={styles.actions}>
            <Button label="Danes" variant="ghost" size="sm" onPress={() => onSelect(today)} />
            <Button label="Prekliči" variant="secondary" size="sm" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  overlay: { backgroundColor: colors.overlay },
  dialog: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  week: { flexDirection: 'row' },
  day: {
    flex: 1,
    height: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  today: { borderColor: colors.primary },
  pressed: { backgroundColor: colors.surfaceAlt },
  selected: { backgroundColor: colors.primary },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
});
