import { Trash2 } from 'lucide-react-native';

import { Dialog } from '@/shared/ui/Dialog';

import { PunchType } from '../attendance.enum';
import type { Punch } from '../attendance.schema';

import { useDeletePunch } from './useDeletePunch';

/** Qué se borra con cada marcación: el backend quita también lo que quedaría sin sentido. */
const consequence = (punch: Punch): { title: string; message: string } => {
  const time = punch.time.slice(0, 5);
  switch (punch.type) {
    case PunchType.IN:
      return { title: '¿Eliminar la jornada?', message: 'Sin la entrada el día no tiene sentido: se eliminarán todas las marcaciones de este día.' };
    case PunchType.OUT:
      return { title: '¿Eliminar la salida?', message: `Se eliminará la salida de las ${time} y la jornada quedará abierta.` };
    case PunchType.LUNCH_OUT:
    case PunchType.LUNCH_IN:
      return { title: '¿Eliminar el almuerzo?', message: 'Se eliminará el almuerzo completo: la salida y el regreso.' };
    case PunchType.EXIT_OUT:
    case PunchType.EXIT_IN:
      return { title: '¿Eliminar la salida temporal?', message: 'Se eliminará la salida temporal completa: la salida y el regreso.' };
  }
};

export function DeletePunchDialog({ punch, onClose }: { punch: Punch; onClose: () => void }) {
  const remove = useDeletePunch();
  const { title, message } = consequence(punch);

  return (
    <Dialog
      visible
      icon={Trash2}
      title={title}
      message={remove.error ? 'No se pudo eliminar. Inténtalo de nuevo.' : `${message} No se puede deshacer.`}
      confirmLabel="Eliminar"
      loading={remove.isPending}
      onConfirm={() => remove.mutate(punch.uuid, { onSuccess: onClose })}
      onClose={onClose}
    />
  );
}
