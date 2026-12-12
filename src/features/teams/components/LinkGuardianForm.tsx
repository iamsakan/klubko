import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { errorMessage } from '@/lib/errors';
import { validate } from '@/lib/validation';
import { Button, colors, Notice, spacing, Text, TextField } from '@/ui';

import { useLinkGuardian } from '../hooks';
import { guardianSchema } from '../schemas';

// Poveže starša z igralcem po e-pošti (admin ali trener igralca).
// Starš mora imeti račun in biti član kluba (pridružen s kodo za starše).
export function LinkGuardianForm({ playerId }: { playerId: string }) {
  const link = useLinkGuardian(playerId);
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string>();

  const submit = () => {
    const result = validate(guardianSchema, { email });
    setFieldError(result.errors?.email);
    if (result.data) {
      link.mutate(result.data.email, { onSuccess: () => setEmail('') });
    }
  };

  return (
    <View style={styles.form}>
      <TextField
        label="E-pošta starša"
        icon="mail-outline"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          link.reset(); // ob novem vnosu skrijemo prejšnje sporočilo
        }}
        error={fieldError}
        onSubmitEditing={submit}
      />
      <Text variant="caption" color={colors.textSubtle}>
        Starš se mora najprej registrirati in pridružiti klubu s kodo za starše.
      </Text>
      {link.isError ? <Notice tone="danger" text={errorMessage(link.error)} /> : null}
      {link.isSuccess ? <Notice tone="success" text="Starš je povezan z igralcem." /> : null}
      <Button
        label="Poveži starša"
        variant="secondary"
        icon="link-outline"
        loading={link.isPending}
        onPress={submit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
});
