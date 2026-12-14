import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme/useTheme';

import { Button } from './Button';
import { Text } from './Text';

/** Carga, error con reintento o vacío, centrado en el espacio disponible. */
export function StateView({ loading, error, empty, onRetry }: { loading?: boolean; error?: Error | null; empty?: string; onRetry?: () => void }) {
  const { colors } = useTheme();
  if (loading) return <View style={styles.box}><ActivityIndicator color={colors.accent} /></View>;
  if (error) {
    return (
      <View style={styles.box}>
        <Text color="text2" align="center">{error.message || 'No se pudieron cargar los datos.'}</Text>
        {onRetry ? <Button label="Reintentar" variant="secondary" onPress={onRetry} style={styles.retry} /> : null}
      </View>
    );
  }
  return empty ? <View style={styles.box}><Text color="text2" align="center">{empty}</Text></View> : null;
}

const styles = StyleSheet.create({
  box: { paddingVertical: 32, alignItems: 'center', gap: 12 },
  retry: { flexGrow: 0, minWidth: 140 },
});
