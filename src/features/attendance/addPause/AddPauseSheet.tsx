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

import { PauseType, SegmentKind } from '../attendance.enum';
import type { Segment } from '../services/workday';

import { useCreatePause } from './useCreatePause';

const STEP = 5;
const LAST_MINUTE = 23 * 60 + 59;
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

type Window = { start: number; end: number; open: boolean };

/** Tramos de trabajo del día en minutos; uno abierto llega hasta `latest` (ahora). */
const workWindows = (segments: Segment[], latest: number): Window[] =>
  segments
    .filter((segment) => segment.kind === SegmentKind.WORK)
    .map((segment) => ({
      start: minutesOfDay(clockOf(segment.start)),
      end: segment.open ? latest : minutesOfDay(clockOf(segment.end)),
      open: segment.open,
    }));

/**
 * Una pausa cabe si empieza y termina dentro de un mismo tramo de trabajo. Un tramo cerrado acaba con otra
 * marcación (salida, otra pausa): el regreso tiene que ser antes de esa hora, igual que valida el backend.
 */
const fits = (window: Window, from: number, to: number) => from >= window.start && (window.open ? to <= window.end : to < window.end);

const windowsHint = (windows: Window[]): string =>
  windows.length === 0
    ? 'Ese día no hay tramos de trabajo: primero registra la entrada.'
    : `Tiene que caer dentro de un tramo de trabajo: ${windows.map((window) => `${timeOfMinutes(window.start)}–${window.open ? 'ahora' : timeOfMinutes(window.end)}`).join(', ')}.`;

/**
 * Para cuando saliste sin el celular: registra la salida y el regreso a la hora en que pasaron.
 * Montar con `key` para reiniciar el estado al abrirla.
 */
export function AddPauseSheet({ date, segments, onClose }: { date: string; segments: Segment[]; onClose: () => void }) {
  const isToday = date === today();
  const latest = isToday ? minutesOfDay(clockOf(new Date())) : LAST_MINUTE;
  const [type, setType] = useState(PauseType.EXIT);
  const windows = workWindows(segments, latest);
  // Arranca en la hora actual (o al final del último tramo si el día ya terminó): "Salí a las" en la hora
  // aproximada, redondeada a 5 min, y "Volví a las" en la exacta. Desde ahí se ajusta con − / + o escribiendo.
  const last = windows.at(-1);
  const initialTo = last ? (last.open ? last.end : last.end - 1) : isToday ? latest : 13 * 60;
  const rounded = Math.floor(initialTo / STEP) * STEP;
  const [to, setTo] = useState(initialTo);
  const [from, setFrom] = useState(Math.max(last?.start ?? 0, rounded < initialTo ? rounded : initialTo - STEP));
  const fitting = windows.some((window) => fits(window, from, to));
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
          <Button label="Registrar" loading={create.isPending} disabled={to <= from || !fitting} onPress={submit} />
        </>
      }
    >
      <Segmented options={TYPES} value={type} onChange={setType} />
      <View style={styles.row}>
        <View style={styles.field}>
          <Text size="small" weight="medium" color="text2">Salí a las</Text>
          <Stepper label="Hora de salida" value={from} onChange={setFrom} min={0} max={to - 1} step={STEP} format={timeOfMinutes} parse={parseClock} />
        </View>
        <View style={styles.field}>
          <Text size="small" weight="medium" color="text2">Volví a las</Text>
          <Stepper label="Hora de regreso" value={to} onChange={setTo} min={from + 1} max={latest} step={STEP} format={timeOfMinutes} parse={parseClock} />
        </View>
      </View>
      <View style={styles.between}>
        <Text weight="semibold">Tiempo fuera</Text>
        <Text size="title" weight="bold" color="accentInk">{formatDuration(Math.max(0, to - from))}</Text>
      </View>
      {fitting ? null : <Text size="small" color="text2">{windowsHint(windows)}</Text>}
      <ErrorText message={errorMessage(create.error)} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  field: { flex: 1, gap: 6 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});
