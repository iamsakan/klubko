import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { colors as themeColors, typography, type TextVariant } from './theme';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: string; // npr. colors.textMuted; privzeto colors.text
  align?: 'left' | 'center' | 'right';
}

// Besedilo s tipografijo iz teme. Namesto <Text style={{ fontSize: 18, fontWeight: '700' }}>
// pišemo <Text variant="heading">.
export function Text({ variant = 'body', color = themeColors.text, align, style, ...rest }: TextProps) {
  const isHeading = variant === 'display' || variant === 'title' || variant === 'heading';
  return (
    <RNText
      // naslovi so za bralnik zaslona označeni kot naslovi
      accessibilityRole={isHeading ? 'header' : undefined}
      maxFontSizeMultiplier={1.8}
      {...rest}
      style={[typography[variant], { color }, align ? { textAlign: align } : null, style]}
    />
  );
}
