import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api/apiError';
import { addDays, today } from '@/shared/lib/date';
import { formatDuration, minutesOfDay, timeOfMinutes } from '@/shared/lib/duration';
import { Button } from '@/shared/ui/Button';
import { Calendar } from '@/shared/ui/Calendar';
import { ErrorText } from '@/shared/ui/ErrorText';
import { Segmented } from '@/shared/ui/Segmented';
import { Sheet } from '@/shared/ui/Sheet';
import { Stepper } from '@/shared/ui/Stepper';
import { Text } from '@/shared/ui/Text';
import { TextField } from '@/shared/ui/TextField';

import { MANUAL_ENTRY_LABEL } from '../attendance.constant';
import { ManualEntryType } from '../attendance.enum';

import { useWorkdayRules } from '../useWorkdayRules';

import { useCreateManualEntry } from './useCreateManualEntry';

const TYPES = [ManualEntryType.REMOTE, ManualEntryType.HOLIDAY, ManualEntryType.MEDICAL].map((value) => ({ value, label: MANUAL_ENTRY_LABEL[value] }));
const STEP = 15;

const CTA: Record<ManualEntryType, string> = {
  [ManualEntryType.REMOTE]: 'Registrar',
  [ManualEntryType.HOLIDAY]: 'Registrar feriado',
  [ManualEntryType.MEDICAL]: 'Registrar cita',
};

/** Registro manual: día remoto o feriado (8 h por defecto) o el tiempo de una cita médica. */
export function ManualEntrySheet({ visible, onClose, initialDate }: { visible: boolean; onClose: () => void; initialDate?: string }) {
  const current = today();
  const [type, setType] = useState(ManualEntryType.REMOTE);
  const [date, setDate] = useState(initialDate ?? addDays(current, -1));
  const { goalMinutes } = useWorkdayRules();
  const [minutes, setMinutes] = useState(goalMinutes);
  const [from, setFrom] = useState(minutesOfDay('09:00'));
  const [to, setTo] = useState(minutesOfDay('11:00'));
  const [note, setNote] = useState('');
  const create = useCreateManualEntry();

  const isMedical = type === ManualEntryType.MEDICAL;
  const duration = isMedical ? to - from : minutes;

  const close = () => {
    create.reset();
    onClose();
  };

  const submit = () =>
    create.mutate(
      {
        date,
        type,
        ...(isMedical ? { from: timeOfMinutes(from), to: timeOfMinutes(to) } : { minutes }),
        ...(note.trim() ? { note: note.trim() } : {}),
      },
      {
        onSuccess: () => {
          setNote('');
          close();
        },
      },
    );

  const error = create.error instanceof ApiError ? translate(create.error) : create.error ? 'No se pudo guardar. Inténtalo de nuevo.' : null;

  return (
    <Sheet
      visible={visible}
      onClose={close}
      title="Registro manual"
      footer={
        <>
          <Button label="Cancelar" variant="secondary" onPress={close} />
          <Button label={isMedical ? CTA[type] : `${CTA[type]} ${formatDuration(minutes)}`} loading={create.isPending} disabled={duration <= 0} onPress={submit} />
        </>
      }
    >
      <Segmented options={TYPES} value={type} onChange={setType} />
      <Calendar value={date} onChange={setDate} today={current} />
      {isMedical ? (
        <>
          <View style={styles.row}>
            <Field label="Desde">
              <Stepper label="Hora de inicio" value={from} onChange={setFrom} min={0} max={to - STEP} step={STEP} format={timeOfMinutes} />
            </Field>
            <Field label="Hasta">
              <Stepper label="Hora de fin" value={to} onChange={setTo} min={from + STEP} max={23 * 60 + 45} step={STEP} format={timeOfMinutes} />
            </Field>
          </View>
          <View style={styles.between}>
            <Text weight="semibold">Tiempo de la cita</Text>
            <Text size="title" weight="bold" color="accentInk">{formatDuration(duration)}</Text>
          </View>
        </>
      ) : (
        <View style={styles.between}>
          <Text weight="semibold">Horas</Text>
          <Stepper label="Horas" value={minutes} onChange={setMinutes} min={30} max={12 * 60} step={30} format={(value) => formatDuration(value)} />
        </View>
      )}
      <TextField value={note} onChangeText={setNote} placeholder="Nota (opcional)" maxLength={120} />
      <ErrorText message={error} />
    </Sheet>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text size="small" weight="medium" color="text2">{label}</Text>
      {children}
    </View>
  );
}

const MESSAGES: Record<string, string> = {
  'The day already has punches': 'Ese día ya tiene marcaciones. Usa el registro manual solo para días sin fichar.',
  'The day is already registered as remote work or holiday': 'Ese día ya está registrado como remoto o feriado.',
  'The day already has manual entries': 'Ese día ya tiene registros manuales.',
  'The appointment overlaps another medical appointment of the day': 'La cita se cruza con otra cita médica de ese día.',
  'A manual entry cannot be registered for a future date': 'No puedes registrar días futuros.',
};

const translate = (error: ApiError): string => MESSAGES[error.message] ?? error.message;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  field: { flex: 1, gap: 6 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});
