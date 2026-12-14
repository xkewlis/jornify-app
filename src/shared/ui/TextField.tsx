import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { fonts } from '@/shared/theme/typography';
import { useTheme } from '@/shared/theme/useTheme';

export function TextField({ style, ...props }: TextInputProps) {
  const { colors } = useTheme();
  return (
    <TextInput
      placeholderTextColor={colors.text2}
      {...props}
      style={[styles.input, { backgroundColor: colors.muted, color: colors.text }, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 48, borderRadius: 12, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 14 },
});
