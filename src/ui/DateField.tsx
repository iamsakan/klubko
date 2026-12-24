import { useState } from 'react';
import { Keyboard } from 'react-native';

import { formatDate, parseDate } from '@/lib/dates';

import { IconButton } from './Button';
import { DatePicker } from './DatePicker';
import { TextField, type TextFieldProps } from './TextField';
import { colors } from './theme';

// Vnos datuma in ure – enako na webu in telefonu.
// Obrazec drži besedilo, shema (Zod) ga preveri in pretvori:
//   datum '12. 3. 2027' -> parseDate -> '2027-03-12'     ura '17:00' -> parseTime -> '17:00'
// Datum in uro dogodka združi combineDateTime (src/lib/dates.ts).

// Datum, npr. 12. 3. 2027: izberemo ga v majhnem koledarju (gumb na desni) ali vpišemo
export function DateField(props: Omit<TextFieldProps, 'icon' | 'right'>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TextField
        placeholder="npr. 12. 3. 2027"
        maxLength={12}
        {...props}
        right={
          <IconButton
            icon="calendar-outline"
            accessibilityLabel={`${props.label}: odpri koledar`}
            color={colors.primary}
            onPress={() => {
              Keyboard.dismiss();
              setOpen(true);
            }}
          />
        }
      />
      {open ? (
        <DatePicker
          value={parseDate(props.value ?? '')}
          onSelect={(date) => {
            props.onChangeText?.(formatDate(date));
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

// Ura, npr. 17:00
export function TimeField(props: Omit<TextFieldProps, 'icon'>) {
  return (
    <TextField
      icon="time-outline"
      placeholder="npr. 17:00"
      maxLength={5}
      keyboardType="numbers-and-punctuation" // iOS: številke in ":"; drugje navadna tipkovnica
      {...props}
    />
  );
}
