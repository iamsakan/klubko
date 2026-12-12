import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';

import { Button } from './Button';

// Gumb, ki besedilo (koda, IBAN, sklic) kopira v odložišče in za 2 sekundi pokaže "Kopirano".
// what = kaj kopiramo, za bralnik zaslona, npr. "kodo za starše" -> "Kopiraj kodo za starše"
export function CopyButton({ value, what }: { value: string; what: string }) {
  const [copied, setCopied] = useState(false);

  // po 2 s se napis vrne na "Kopiraj"
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(value);
      setCopied(true);
    } catch {
      // brskalnik lahko kopiranje zavrne (npr. stran ni na https); besedilo lahko še vedno označimo ročno
    }
  };

  return (
    <Button
      label={copied ? 'Kopirano' : 'Kopiraj'}
      accessibilityLabel={copied ? 'Kopirano' : `Kopiraj ${what}`}
      icon={copied ? 'checkmark' : 'copy-outline'}
      size="sm"
      variant="secondary"
      onPress={copy}
    />
  );
}
