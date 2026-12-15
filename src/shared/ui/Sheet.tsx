import { type ReactNode, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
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

/** Arrastre (px) o velocidad (px/ms) a partir de los cuales soltar la hoja la cierra. */
const DISMISS_DISTANCE = 96;
const DISMISS_VELOCITY = 0.8;
const NATIVE_DRIVER = Platform.OS !== 'web';
/** En web, que el navegador no use el arrastre para desplazar la página ni seleccionar el título. */
const WEB_GRAB = Platform.select<ViewStyle>({ web: { touchAction: 'none', userSelect: 'none', cursor: 'grab' } as ViewStyle, default: {} });

/**
 * Hoja modal que sube desde abajo. Se cierra tocando el fondo, con "atrás" o arrastrando hacia abajo
 * desde el tirador o el título (el contenido sigue desplazándose y respondiendo a toques con normalidad).
 */
export function Sheet({ visible, onClose, title, subtitle, children, footer }: SheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const offset = useRef(new Animated.Value(0)).current;
  const height = useRef(400);
  const close = useRef(onClose);
  close.current = onClose;

  // Cada vez que se abre, la hoja vuelve a su sitio.
  useEffect(() => {
    if (visible) offset.setValue(0);
  }, [visible, offset]);

  const drag = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dy) > 4,
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_event, gesture) => offset.setValue(Math.max(0, gesture.dy)),
        onPanResponderRelease: (_event, gesture) => {
          if (gesture.dy > DISMISS_DISTANCE || gesture.vy > DISMISS_VELOCITY) {
            Animated.timing(offset, { toValue: height.current, duration: 180, useNativeDriver: NATIVE_DRIVER }).start(() => close.current());
          } else {
            Animated.spring(offset, { toValue: 0, bounciness: 4, useNativeDriver: NATIVE_DRIVER }).start();
          }
        },
        onPanResponderTerminate: () => Animated.spring(offset, { toValue: 0, useNativeDriver: NATIVE_DRIVER }).start(),
      }),
    [offset],
  );

  // El fondo se aclara a medida que la hoja baja.
  const backdropOpacity = offset.interpolate({ inputRange: [0, 400], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <Animated.View style={[styles.fill, { opacity: backdropOpacity }]}>
          <Pressable accessibilityLabel="Cerrar" style={[styles.fill, { backgroundColor: colors.backdrop }]} onPress={onClose} />
        </Animated.View>
        <Animated.View
          onLayout={(event) => {
            height.current = event.nativeEvent.layout.height;
          }}
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, paddingBottom: Math.max(insets.bottom, 16) + 8, transform: [{ translateY: offset }] },
          ]}
        >
          <View {...drag.panHandlers} style={[styles.grab, WEB_GRAB]}>
            <View
              accessible
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              accessibilityHint="Arrastra hacia abajo para cerrar"
              onAccessibilityTap={onClose}
              style={styles.handleArea}
            >
              <View style={[styles.handle, { backgroundColor: colors.line }]} />
            </View>
            <View style={styles.titles}>
              <Text size="heading" weight="bold" accessibilityRole="header">{title}</Text>
              {subtitle ? <Text color="text2">{subtitle}</Text> : null}
            </View>
          </View>
          <ScrollView bounces={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            {children}
          </ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '92%',
    width: '100%', maxWidth: 560, alignSelf: 'center',
    borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, gap: 16,
  },
  // Zona de agarre: tirador + título, con margen extra arriba para que sea fácil de tomar con el dedo.
  grab: { gap: 6, marginHorizontal: -20, paddingHorizontal: 20 },
  handleArea: { paddingTop: 10, paddingBottom: 6, alignItems: 'center' },
  handle: { width: 40, height: 5, borderRadius: 3 },
  titles: { gap: 4 },
  content: { gap: 16, paddingBottom: 4 },
  footer: { flexDirection: 'row', gap: 10 },
});
