import { useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from 'expo-router/react-navigation';
import { ChevronLeft, Menu } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconButton } from './IconButton';
import { Text } from './Text';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  /** "menu" abre el menú lateral; "back" vuelve a la pantalla anterior. */
  leading?: 'menu' | 'back';
  trailing?: ReactNode;
};

export function ScreenHeader({ title, subtitle, leading = 'menu', trailing }: ScreenHeaderProps) {
  const navigation = useNavigation();
  const router = useRouter();

  return (
    <View style={styles.header}>
      {leading === 'menu' ? (
        <IconButton icon={Menu} label="Abrir menú" onPress={() => navigation.dispatch(DrawerActions.openDrawer())} />
      ) : (
        <IconButton icon={ChevronLeft} label="Volver" onPress={() => router.back()} />
      )}
      <View style={styles.titles}>
        <Text size="title" weight="semibold" numberOfLines={1} accessibilityRole="header">{title}</Text>
        {subtitle ? <Text size="small" color="text2" numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 20, paddingBottom: 8 },
  titles: { flex: 1, gap: 1 },
});
