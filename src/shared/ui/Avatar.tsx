import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme/useTheme';

import { Text } from './Text';

const initialsOf = (name: string | null | undefined): string =>
  (name ?? '?').split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || '?';

/** Foto de la cuenta; si no hay o no carga (Google a veces la bloquea en web), muestra las iniciales. */
export function Avatar({ name, photoUrl, size = 36 }: { name?: string | null; photoUrl?: string | null; size?: number }) {
  const { colors } = useTheme();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const shape = { width: size, height: size, borderRadius: size / 2 };

  if (photoUrl && failedUrl !== photoUrl) {
    return (
      <Image
        source={{ uri: photoUrl }}
        style={[shape, { backgroundColor: colors.accentSoft }]}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(photoUrl)}
        accessibilityIgnoresInvertColors
      />
    );
  }
  return (
    <View style={[styles.avatar, shape, { backgroundColor: colors.accentSoft }]}>
      <Text weight="semibold" size={Math.round(size * 0.36)} color="accentInk">{initialsOf(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
});
