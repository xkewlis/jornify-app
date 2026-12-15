import { Trash2 } from 'lucide-react-native';

import { Dialog } from '@/shared/ui/Dialog';

import { useDeleteDayPunches } from './useDeleteDayPunches';

export function DeleteDayPunchesDialog({ date, count, onClose }: { date: string; count: number; onClose: () => void }) {
  const remove = useDeleteDayPunches();
  const message = `Se eliminarán las ${count} marcaciones de este día. Los registros manuales se quedan. No se puede deshacer.`;

  return (
    <Dialog
      visible
      icon={Trash2}
      title="¿Eliminar todas las marcaciones?"
      message={remove.error ? 'No se pudieron eliminar. Inténtalo de nuevo.' : message}
      confirmLabel="Eliminar todas"
      loading={remove.isPending}
      onConfirm={() => remove.mutate(date, { onSuccess: onClose })}
      onClose={onClose}
    />
  );
}
