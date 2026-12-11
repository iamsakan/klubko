import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { colors } from './theme';

// Imena ikon: https://icons.expo.fyi (zbirka Ionicons), npr. 'people-outline'.
export type IconName = ComponentProps<typeof Ionicons>['name'];

// Ikona je okras – pomen vedno nosi besedilo ob njej, zato jo bralnik zaslona preskoči.
export function Icon({
  name,
  size = 20,
  color = colors.text,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return (
    <Ionicons
      name={name}
      size={size}
      color={color}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
