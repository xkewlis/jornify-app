import type { LucideIcon } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme/useTheme';

import { Button } from './Button';
import { Text } from './Text';

type DialogProps = {
  visible: boolean;
  icon: LucideIcon;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  cancelLabel?: string | null;
  loading?: boolean;
};

/** Diálogo centrado para confirmar o informar. Con cancelLabel null solo muestra la acción principal. */
export function Dialog({ visible, icon: Icon, title, message, confirmLabel, onConfirm, onClose, cancelLabel = 'Cancelar', loading }: DialogProps) {
  const { colors } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.backdrop, { backgroundColor: colors.backdrop }]}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Cerrar" onPress={onClose} />
        <View accessibilityRole="alert" style={[styles.dialog, { backgroundColor: colors.surface }]}>
          <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
            <Icon color={colors.accentInk} size={24} />
          </View>
          <Text size="title" weight="bold" align="center">{title}</Text>
          <Text color="text2" align="center">{message}</Text>
          <View style={styles.actions}>
            {cancelLabel ? <Button label={cancelLabel} variant="secondary" onPress={onClose} /> : null}
            <Button label={confirmLabel} onPress={onConfirm} loading={loading} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 360, borderRadius: 20, padding: 20, gap: 10, alignItems: 'center' },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8, alignSelf: 'stretch' },
});
