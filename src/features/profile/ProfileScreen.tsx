import { LogOut } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api/apiError';
import { formatDuration } from '@/shared/lib/duration';
import { timeZoneLabel } from '@/shared/lib/date';
import { useSession } from '@/shared/session/SessionProvider';
import { signOut } from '@/shared/session/signOut';
import { countryName, SETTINGS_LIMITS } from '@/shared/settings/settings.constant';
import type { Settings } from '@/shared/settings/settings.schema';
import { useSettings, useUpdateSettings } from '@/shared/settings/useSettings';
import { useTheme } from '@/shared/theme/useTheme';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';
import { ErrorText } from '@/shared/ui/ErrorText';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Segmented } from '@/shared/ui/Segmented';
import { Text } from '@/shared/ui/Text';

import { AccentPicker } from './AccentPicker';
import { CountrySheet } from './CountrySheet';
import { MinutesSheet } from './MinutesSheet';
import { THEME_OPTIONS } from './profile.constant';
import { SettingRow } from './SettingRow';
import { TimeZoneSheet } from './TimeZoneSheet';

type Editing = 'dailyGoal' | 'lunch' | 'timezone' | 'country' | null;

const lunchLabel = (minutes: number) => (minutes === 0 ? 'Sin almuerzo' : `${formatDuration(minutes)} · 1 vez`);

export function ProfileScreen() {
  const { colors } = useTheme();
  const { user } = useSession();
  const settings = useSettings();
  const update = useUpdateSettings();
  const [editing, setEditing] = useState<Editing>(null);
  const [leaving, setLeaving] = useState(false);

  const error = update.error ? (update.error instanceof ApiError ? update.error.message : 'No se pudo guardar. Inténtalo de nuevo.') : null;

  const open = (sheet: Editing) => {
    update.reset();
    setEditing(sheet);
  };
  const save = (changes: Partial<Settings>) => update.mutate(changes, { onSuccess: () => setEditing(null) });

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
          <SettingRow label="Meta diaria" value={formatDuration(settings.dailyGoalMinutes)} onPress={() => open('dailyGoal')} divider={false} />
          <SettingRow label="Almuerzo" value={lunchLabel(settings.lunchMinutes)} onPress={() => open('lunch')} divider />
          <SettingRow label="Zona horaria" value={timeZoneLabel(settings.timezone)} onPress={() => open('timezone')} divider />
          <SettingRow label="País (feriados)" value={countryName(settings.country)} onPress={() => open('country')} divider />
          <View style={[styles.theme, { borderTopColor: colors.line }]}>
            <Text>Tema</Text>
            <Segmented options={THEME_OPTIONS} value={settings.theme} onChange={(theme) => update.mutate({ theme })} />
          </View>
          <View style={[styles.theme, { borderTopColor: colors.line }]}>
            <Text>Color</Text>
            <AccentPicker value={settings.accent} onChange={(accent) => update.mutate({ accent })} />
          </View>
        </Card>
        {editing === null ? <ErrorText message={error} /> : null}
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

      {editing === 'dailyGoal' ? (
        <MinutesSheet
          title="Meta diaria"
          label="Horas al día"
          initial={settings.dailyGoalMinutes}
          limits={SETTINGS_LIMITS.dailyGoalMinutes}
          format={(minutes) => formatDuration(minutes)}
          saving={update.isPending}
          error={error}
          onSave={(dailyGoalMinutes) => save({ dailyGoalMinutes })}
          onClose={() => setEditing(null)}
        />
      ) : null}
      {editing === 'lunch' ? (
        <MinutesSheet
          title="Almuerzo"
          label="Duración del almuerzo"
          initial={settings.lunchMinutes}
          limits={SETTINGS_LIMITS.lunchMinutes}
          format={(minutes) => (minutes === 0 ? 'Sin almuerzo' : formatDuration(minutes))}
          saving={update.isPending}
          error={error}
          onSave={(lunchMinutes) => save({ lunchMinutes })}
          onClose={() => setEditing(null)}
        />
      ) : null}
      {editing === 'country' ? (
        <CountrySheet value={settings.country} error={error} onSelect={(country) => save({ country })} onClose={() => setEditing(null)} />
      ) : null}
      {editing === 'timezone' ? (
        <TimeZoneSheet value={settings.timezone} error={error} onSelect={(timezone) => save({ timezone })} onClose={() => setEditing(null)} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  user: { alignItems: 'center', gap: 6, paddingVertical: 12 },
  group: { gap: 8 },
  list: { paddingVertical: 4, gap: 0 },
  theme: { gap: 10, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth },
  signOut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 14 },
});
