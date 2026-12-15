import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api/apiError';
import { clockOf, shortDate, today } from '@/shared/lib/date';
import { formatDuration, minutesOfDay, parseClock, timeOfMinutes } from '@/shared/lib/duration';
import { Button } from '@/shared/ui/Button';
import { ErrorText } from '@/shared/ui/ErrorText';
import { Segmented } from '@/shared/ui/Segmented';
import { Sheet } from '@/shared/ui/Sheet';
import { Stepper } from '@/shared/ui/Stepper';
import { Text } from '@/shared/ui/Text';

import { PauseType } from '../attendance.enum';

import { useCreatePause } from './useCreatePause';

const STEP = 5;
const LAST_MINUTE = 23 * 60 + 55;
const TYPES = [
  { value: PauseType.EXIT, label: 'Salida temporal' },
  { value: PauseType.LUNCH, label: 'Almuerzo' },
];

const errorMessage = (error: Error | null): string | null => {
  if (!error) return null;
  if (error instanceof ApiError && error.message.includes('Lunch was already registered')) return 'Ya registraste el almuerzo de ese día.';
  if (error instanceof ApiError && error.isConflict) return 'La salida tiene que caer dentro de un tramo de trabajo: después de la entrada, antes de la salida y sin cruzarse con otra pausa.';
  if (error instanceof ApiError && error.message.includes('future')) return 'El regreso no puede ser una hora futura.';
  return 'No se pudo guardar. Inténtalo de nuevo.';
};

/**
 * Para cuando saliste sin el celular: registra la salida y el regreso a la hora en que pasaron.
 * Montar con `key` para reiniciar el estado al abrirla.
 */
export function AddPauseSheet({ date, onClose }: { date: string; onClose: () => void }) {
  const isToday = date === today();
  const latest = isToday ? Math.floor(minutesOfDay(clockOf(new Date())) / STEP) * STEP : LAST_MINUTE;
  const [type, setType] = useState(PauseType.EXIT);
  const [to, setTo] = useState(isToday ? latest : 13 * 60);
  const [from, setFrom] = useState(Math.max(0, (isToday ? latest : 13 * 60) - 30));
  const create = useCreatePause();

  const submit = () => create.mutate({ date, type, from: timeOfMinutes(from), to: timeOfMinutes(to) }, { onSuccess: onClose });

  return (
    <Sheet
      visible
      onClose={onClose}
      title="Registrar salida pasada"
      subtitle={isToday ? 'Hoy' : shortDate(date)}
      footer={
        <>
          <Button label="Cancelar" variant="secondary" onPress={onClose} />
          <Button label="Registrar" loading={create.isPending} disabled={to <= from} onPress={submit} />
        </>
      }
    >
      <Segmented options={TYPES} value={type} onChange={setType} />
      <View style={styles.row}>
        <View style={styles.field}>
          <Text size="small" weight="medium" color="text2">Salí a las</Text>
          <Stepper label="Hora de salida" value={from} onChange={setFrom} min={0} max={to - STEP} step={STEP} format={timeOfMinutes} parse={parseClock} />
        </View>
        <View style={styles.field}>
          <Text size="small" weight="medium" color="text2">Volví a las</Text>
          <Stepper label="Hora de regreso" value={to} onChange={setTo} min={from + STEP} max={latest} step={STEP} format={timeOfMinutes} parse={parseClock} />
        </View>
      </View>
      <View style={styles.between}>
        <Text weight="semibold">Tiempo fuera</Text>
        <Text size="title" weight="bold" color="accentInk">{formatDuration(Math.max(0, to - from))}</Text>
      </View>
      <ErrorText message={errorMessage(create.error)} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  field: { flex: 1, gap: 6 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});
