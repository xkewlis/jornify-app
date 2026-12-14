import { type DrawerContentComponentProps, DrawerContentScrollView } from 'expo-router/drawer';
import { ChartLine, House, List, LogOut, type LucideIcon, UserRound } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSession } from '@/shared/session/SessionProvider';
import { signOut } from '@/shared/session/signOut';
import { useTheme } from '@/shared/theme/useTheme';
import { Avatar } from '@/shared/ui/Avatar';
import { Text } from '@/shared/ui/Text';

const ITEMS: readonly { route: string; label: string; icon: LucideIcon }[] = [
  { route: 'index', label: 'Inicio', icon: House },
  { route: 'history', label: 'Fichajes', icon: List },
  { route: 'summary', label: 'Resumen', icon: ChartLine },
  { route: 'profile', label: 'Perfil', icon: UserRound },
];

/** Menú lateral: usuario, secciones y cerrar sesión. */
export function AppDrawerContent({ state, navigation }: DrawerContentComponentProps) {
  const { colors } = useTheme();
  const { user } = useSession();
  const insets = useSafeAreaInsets();
  const active = state.routes[state.index]?.name;

  return (
    <View style={[styles.root, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 12 }]}>
      <DrawerContentScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.user}>
          <Avatar name={user?.displayName} photoUrl={user?.photoURL} size={40} />
          <View style={styles.userText}>
            <Text weight="semibold" numberOfLines={1}>{user?.displayName ?? 'Jornify'}</Text>
            <Text size="small" color="text2" numberOfLines={1}>{user?.email}</Text>
          </View>
        </View>
        {ITEMS.map(({ route, label, icon: Icon }) => {
          const selected = active === route;
          return (
            <Pressable
              key={route}
              accessibilityRole="link"
              accessibilityState={{ selected }}
              onPress={() => navigation.navigate(route)}
              style={({ pressed }) => [styles.item, selected && { backgroundColor: colors.accentSoft }, pressed && styles.pressed]}
            >
              <Icon color={selected ? colors.accentInk : colors.text} size={20} />
              <Text weight={selected ? 'semibold' : 'medium'} color={selected ? 'accentInk' : 'text'}>{label}</Text>
            </Pressable>
          );
        })}
      </DrawerContentScrollView>
      <Pressable accessibilityRole="button" onPress={() => void signOut()} style={({ pressed }) => [styles.item, styles.signOut, pressed && styles.pressed]}>
        <LogOut color={colors.text2} size={20} />
        <Text weight="medium" color="text2">Cerrar sesión</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 12, gap: 4 },
  user: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingBottom: 20 },
  userText: { flex: 1 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 46, paddingHorizontal: 12, borderRadius: 12 },
  signOut: { marginHorizontal: 12 },
  pressed: { opacity: 0.6 },
});
