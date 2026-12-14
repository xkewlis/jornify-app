import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme/useTheme';

import { Text } from './Text';

type SheetProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
};

/** Hoja modal que sube desde abajo, con fondo oscurecido que la cierra al tocarlo. */
export function Sheet({ visible, onClose, title, subtitle, children, footer }: SheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <Pressable accessibilityLabel="Cerrar" style={[styles.fill, { backgroundColor: colors.backdrop }]} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <View style={[styles.handle, { backgroundColor: colors.line }]} />
          <View style={styles.titles}>
            <Text size="heading" weight="bold" accessibilityRole="header">{title}</Text>
            {subtitle ? <Text color="text2">{subtitle}</Text> : null}
          </View>
          <ScrollView bounces={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            {children}
          </ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '92%',
    width: '100%', maxWidth: 560, alignSelf: 'center',
    borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 10, gap: 16,
  },
  handle: { width: 40, height: 5, borderRadius: 3, alignSelf: 'center' },
  titles: { gap: 4 },
  content: { gap: 16, paddingBottom: 4 },
  footer: { flexDirection: 'row', gap: 10 },
});
