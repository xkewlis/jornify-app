import { ActivityIndicator, Pressable, type PressableProps, StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/useTheme';

import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export type ButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: Variant;
  loading?: boolean;
};

export function Button({ label, variant = 'primary', loading = false, disabled, style, ...props }: ButtonProps) {
  const { colors } = useTheme();
  const inactive = disabled || loading;
  const background = { primary: colors.accent, danger: colors.accent, secondary: colors.muted, ghost: 'transparent' }[variant];
  const foreground = variant === 'primary' || variant === 'danger' ? 'onAccent' : variant === 'ghost' ? 'accentInk' : 'text';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      {...props}
      style={(state) => [
        styles.button,
        { backgroundColor: background, opacity: inactive ? 0.5 : state.pressed ? 0.85 : 1 },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading ? <ActivityIndicator color={colors[foreground]} /> : <Text weight="semibold" size={15} color={foreground}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
});
