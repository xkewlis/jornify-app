import { LogOut } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { signOut } from '@/shared/session/signOut';
import { formatDuration } from '@/shared/lib/duration';
import { TIMEZONE } from '@/shared/lib/date';
import { useSession } from '@/shared/session/SessionProvider';
import { useTheme } from '@/shared/theme/useTheme';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';

// Mientras no exista configuración por usuario, se muestran las reglas de jornada que aplica el backend.
const SETTINGS = [
  ['Meta diaria', formatDuration(480)],
  ['Almuerzo', '60 min · 1 vez'],
  ['Zona horaria', `Lima (GMT-5) · ${TIMEZONE}`],
] as const;

export function ProfileScreen() {
  const { colors } = useTheme();
  const { user } = useSession();
  const [leaving, setLeaving] = useState(false);

  const onSignOut = async () => {
    setLeaving(true);
    try {
      await signOut();
    } finally {
      setLeaving(false);
    }
  };

  return (
    <Screen header={<ScreenHeader title="Perfil" />}>
      <View style={styles.user}>
        <Avatar name={user?.displayName} photoUrl={user?.photoURL} size={72} />
        <Text size="heading" weight="bold">{user?.displayName ?? 'Sin nombre'}</Text>
        <Text color="text2">{user?.email}</Text>
      </View>

      <View style={styles.group}>
        <Text size="label" weight="medium" color="text2">Tu configuración</Text>
        <Card style={styles.list}>
          {SETTINGS.map(([label, value], index) => (
            <View key={label} style={[styles.item, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }]}>
              <Text>{label}</Text>
              <Text color="text2">{value}</Text>
            </View>
          ))}
          <View style={[styles.item, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }]}>
            <Text>Tema</Text>
            <Text color="text2">Automático</Text>
          </View>
        </Card>
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={leaving}
        onPress={onSignOut}
        style={({ pressed }) => [styles.signOut, { backgroundColor: colors.surface, opacity: pressed || leaving ? 0.6 : 1 }]}
      >
        <LogOut color={colors.accentInk} size={18} />
        <Text weight="semibold" color="accentInk">Cerrar sesión</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  user: { alignItems: 'center', gap: 6, paddingVertical: 12 },
  group: { gap: 8 },
  list: { paddingVertical: 4, gap: 0 },
  item: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, gap: 12 },
  signOut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 14 },
});
