import { TextField, type TextFieldProps } from './TextField';

// Vnos datuma in ure kot besedilo – enako na webu in telefonu, brez posebnih izbirnikov.
// Obrazec drži besedilo, shema (Zod) ga preveri in pretvori:
//   datum '12. 3. 2027' -> parseDate -> '2027-03-12'     ura '17:00' -> parseTime -> '17:00'
// Datum in uro dogodka združi combineDateTime (src/lib/dates.ts).

// Datum, npr. 12. 3. 2027
export function DateField(props: Omit<TextFieldProps, 'icon'>) {
  return <TextField icon="calendar-outline" placeholder="npr. 12. 3. 2027" maxLength={12} {...props} />;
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
