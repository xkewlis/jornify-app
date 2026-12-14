import { Drawer } from 'expo-router/drawer';

import { AppDrawerContent } from '@/features/navigation/AppDrawerContent';
import { useTheme } from '@/shared/theme/useTheme';

export default function AppLayout() {
  const { colors } = useTheme();
  return (
    <Drawer
      drawerContent={(props) => <AppDrawerContent {...props} />}
      screenOptions={{ headerShown: false, drawerType: 'front', overlayColor: colors.backdrop, drawerStyle: { width: 300, backgroundColor: colors.surface } }}
    >
      <Drawer.Screen name="index" options={{ title: 'Inicio' }} />
      <Drawer.Screen name="history" options={{ title: 'Fichajes' }} />
      <Drawer.Screen name="summary" options={{ title: 'Resumen' }} />
      <Drawer.Screen name="profile" options={{ title: 'Perfil' }} />
    </Drawer>
  );
}
