import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api/apiError';
import { clockOf, shortDate } from '@/shared/lib/date';
import { minutesOfDay, parseInteger } from '@/shared/lib/duration';
import { Button } from '@/shared/ui/Button';
import { ErrorText } from '@/shared/ui/ErrorText';
import { Sheet } from '@/shared/ui/Sheet';
import { Stepper } from '@/shared/ui/Stepper';
import { Text } from '@/shared/ui/Text';

import { PUNCH_LABEL } from '../attendance.constant';
import type { Punch } from '../attendance.schema';

import { useUpdatePunch } from './useUpdatePunch';

const pad = (value: number) => String(value).padStart(2, '0');

const errorMessage = (error: Error | null): string | null => {
  if (!error) return null;
  if (error instanceof ApiError && error.isConflict) return 'Esa hora rompe el orden del día: debe quedar entre la marcación anterior y la siguiente.';
  if (error instanceof ApiError && error.message.includes('future')) return 'No puedes mover una marcación a una hora futura.';
  return error instanceof ApiError ? error.message : 'No se pudo guardar. Inténtalo de nuevo.';
};

/** Cambia la hora de una marcación. Montar con `key={punch.uuid}` para reiniciar el estado. */
export function EditPunchSheet({ punch, onClose }: { punch: Punch; onClose: () => void }) {
  const initial = minutesOfDay(punch.time);
  const [hours, setHours] = useState(Math.floor(initial / 60));
  const [minutes, setMinutes] = useState(initial % 60);
  const update = useUpdatePunch();
  const time = `${pad(hours)}:${pad(minutes)}`;

  return (
    <Sheet
      visible
      onClose={onClose}
      title="Editar marcación"
      subtitle={`${PUNCH_LABEL[punch.type]} · ${shortDate(punch.date)}`}
      footer={
        <>
          <Button label="Cancelar" variant="secondary" onPress={onClose} />
          <Button
            label="Guardar"
            loading={update.isPending}
            disabled={time === punch.time.slice(0, 5)}
            onPress={() => update.mutate({ uuid: punch.uuid, time }, { onSuccess: onClose })}
          />
        </>
      }
    >
      <View style={styles.picker}>
        <Stepper label="Hora" value={hours} onChange={setHours} min={0} max={23} step={1} format={pad} parse={parseInteger} />
        <Text size="heading" weight="bold">:</Text>
        <Stepper label="Minutos" value={minutes} onChange={setMinutes} min={0} max={59} step={1} format={pad} parse={parseInteger} />
      </View>
      {punch.originalPunchedAt ? (
        <View style={styles.between}>
          <Text color="text2">Hora original</Text>
          <Text weight="medium" tabular>{clockOf(punch.originalPunchedAt)}</Text>
        </View>
      ) : null}
      <View style={styles.between}>
        <Text color="text2">Hora actual</Text>
        <Text weight="medium" tabular>{punch.time.slice(0, 5)}</Text>
      </View>
      <ErrorText message={errorMessage(update.error)} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  picker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
});
