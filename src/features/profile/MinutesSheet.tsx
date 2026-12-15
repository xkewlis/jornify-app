import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { ErrorText } from '@/shared/ui/ErrorText';
import { Sheet } from '@/shared/ui/Sheet';
import { Stepper } from '@/shared/ui/Stepper';

type MinutesSheetProps = {
  title: string;
  label: string;
  initial: number;
  limits: { min: number; max: number; step: number };
  format: (minutes: number) => string;
  saving: boolean;
  error: string | null;
  onSave: (minutes: number) => void;
  onClose: () => void;
};

/** Edita una duración en minutos (meta diaria, almuerzo). Montar con `key` para reiniciar el valor. */
export function MinutesSheet({ title, label, initial, limits, format, saving, error, onSave, onClose }: MinutesSheetProps) {
  const [value, setValue] = useState(initial);
  return (
    <Sheet
      visible
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button label="Cancelar" variant="secondary" onPress={onClose} />
          <Button label="Guardar" loading={saving} disabled={value === initial} onPress={() => onSave(value)} />
        </>
      }
    >
      <View style={styles.center}>
        <Stepper label={label} value={value} onChange={setValue} min={limits.min} max={limits.max} step={limits.step} format={format} />
      </View>
      <ErrorText message={error} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: 8 },
});
