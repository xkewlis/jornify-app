import { Clock } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorText } from '@/shared/ui/ErrorText';
import { Text } from '@/shared/ui/Text';
import { useTheme } from '@/shared/theme/useTheme';

import { GoogleLogo } from './GoogleLogo';
import { signInWithGoogle } from './signInWithGoogle';
import { signInErrorMessage } from './signInErrorMessage';
import { WeekIllustration } from './WeekIllustration';

export function SignInScreen() {
  const { colors } = useTheme();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSignIn = async () => {
    setPending(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (cause) {
      if (__DEV__) console.error(cause);
      setError(signInErrorMessage(cause));
    } finally {
      setPending(false);
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={styles.column}>
        <View style={styles.hero}>
          <View style={styles.brand}>
            <View style={[styles.mark, { backgroundColor: colors.accent }]}>
              <Clock color={colors.onAccent} size={18} />
            </View>
            <Text size={18} weight="bold">Jornify</Text>
          </View>
          <WeekIllustration />
          <View style={styles.copy}>
            <Text size={24} weight="bold" align="center" accessibilityRole="header">Lleva la cuenta{'\n'}de tus horas</Text>
            <Text color="text2" align="center">Registra tu entrada, almuerzo y salida, y mira cuánto trabajas cada día y cada semana.</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <ErrorText message={error} />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: pending, disabled: pending }}
            disabled={pending}
            onPress={onSignIn}
            style={({ pressed }) => [
              styles.google,
              { backgroundColor: colors.surface, borderColor: colors.line, opacity: pending ? 0.6 : pressed ? 0.85 : 1 },
            ]}
          >
            <GoogleLogo size={20} />
            <Text size={15} weight="semibold">{pending ? 'Conectando…' : 'Continuar con Google'}</Text>
          </Pressable>
          <Text size="small" color="text2" align="center">Tus registros se guardan en tu cuenta y no los comparte nadie más.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: 440, alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 24 },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 32 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  copy: { gap: 8 },
  actions: { gap: 12 },
  google: { height: 50, borderRadius: 12, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
});
