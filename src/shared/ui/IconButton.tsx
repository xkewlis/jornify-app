import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import type { Colors } from '@/shared/theme/colors';
import { useTheme } from '@/shared/theme/useTheme';

type IconButtonProps = {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  tone?: 'plain' | 'accent';
  color?: keyof Colors;
  size?: number;
};

/** Botón de solo ícono con área táctil de 40 px y etiqueta accesible. */
export function IconButton({ icon: Icon, label, onPress, tone = 'plain', color, size = 22 }: IconButtonProps) {
  const { colors } = useTheme();
  const iconColor = colors[color ?? (tone === 'accent' ? 'accentInk' : 'text')];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [styles.button, tone === 'accent' && { backgroundColor: colors.accentSoft }, pressed && styles.pressed]}
    >
      <Icon color={iconColor} size={size} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
});
