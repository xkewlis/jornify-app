import { Trash2 } from 'lucide-react-native';

import { Dialog } from '@/shared/ui/Dialog';

import { PUNCH_LABEL } from '../attendance.constant';
import type { Punch } from '../attendance.schema';

import { useDeletePunch } from './useDeletePunch';

/** Solo se borra esa marcación: el día se recalcula con las que quedan. */
const consequence = (punch: Punch): { title: string; message: string } => ({
  title: `¿Eliminar "${PUNCH_LABEL[punch.type]}"?`,
  message: `Se eliminará solo la marcación de las ${punch.time.slice(0, 5)}; las demás se quedan y el día se vuelve a calcular.`,
});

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
