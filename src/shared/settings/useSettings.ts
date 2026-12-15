import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { request } from '@/shared/api/http';
import { useSession } from '@/shared/session/SessionProvider';

import { DEFAULT_SETTINGS } from './settings.constant';
import { type Settings, settingsSchema } from './settings.schema';

export const settingsKey = ['settings'] as const;

/** Consulta de los ajustes del usuario (meta diaria, almuerzo, zona horaria y tema). */
export function useSettingsQuery() {
  const { user } = useSession();
  return useQuery({
    queryKey: settingsKey,
    queryFn: ({ signal }) => request('/users/me/settings', { schema: settingsSchema, signal }),
    enabled: !!user,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

/** Ajustes vigentes: los del usuario o, mientras no lleguen (o sin sesión), los de por defecto. */
export function useSettings(): Settings {
  return useSettingsQuery().data ?? DEFAULT_SETTINGS;
}

/**
 * Guarda un cambio parcial. Se aplica al instante (optimista) y se revierte si el backend lo rechaza.
 * Si cambia la zona horaria, los días se recalculan: se refresca todo lo demás.
 */
export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: Partial<Settings>) => request('/users/me/settings', { method: 'PATCH', body: changes, schema: settingsSchema }),
    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey: settingsKey });
      const previous = queryClient.getQueryData<Settings>(settingsKey);
      queryClient.setQueryData<Settings>(settingsKey, { ...DEFAULT_SETTINGS, ...previous, ...changes });
      return { previous };
    },
    onError: (_error, _changes, context) => queryClient.setQueryData(settingsKey, context?.previous),
    onSuccess: (settings, changes) => {
      queryClient.setQueryData(settingsKey, settings);
      if (changes.timezone) void queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] !== settingsKey[0] });
      if (changes.country) void queryClient.invalidateQueries({ queryKey: ['holidays'] });
    },
  });
}
