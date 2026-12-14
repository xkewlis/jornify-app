import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { Card } from '@/shared/ui/Card';
import { Text } from '@/shared/ui/Text';

/** Tarjeta pequeña con etiqueta y un valor destacado. */
export function Tile({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  return (
    <Card style={styles.tile}>
      <Text size="small" color="text2">{label}</Text>
      <Text size="heading" weight="bold" tabular numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, padding: 14, gap: 4 },
});
