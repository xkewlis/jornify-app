import { Building2, Clock, House, LogIn, LogOut, type LucideIcon, Palmtree, Stethoscope, Undo2, Utensils } from 'lucide-react-native';

import type { Colors } from '@/shared/theme/colors';
import { useTheme } from '@/shared/theme/useTheme';

import { ManualEntryType, PunchType, SegmentKind } from '../attendance.enum';

const ICONS: Record<PunchType | SegmentKind | ManualEntryType, [LucideIcon, keyof Colors]> = {
  [PunchType.IN]: [LogIn, 'working'],
  [PunchType.LUNCH_OUT]: [Utensils, 'lunch'],
  [PunchType.LUNCH_IN]: [Undo2, 'lunch'],
  [PunchType.EXIT_OUT]: [Building2, 'away'],
  [PunchType.EXIT_IN]: [Undo2, 'away'],
  [PunchType.OUT]: [LogOut, 'text'],
  [SegmentKind.WORK]: [Clock, 'working'],
  [SegmentKind.LUNCH]: [Utensils, 'lunch'],
  [SegmentKind.AWAY]: [Building2, 'away'],
  [ManualEntryType.REMOTE]: [House, 'working'],
  [ManualEntryType.HOLIDAY]: [Palmtree, 'lunch'],
  [ManualEntryType.MEDICAL]: [Stethoscope, 'away'],
};

/** Ícono de una marcación, un tramo o un registro manual, en el color de su estado. */
export function KindIcon({ kind, size = 20 }: { kind: PunchType | SegmentKind | ManualEntryType; size?: number }) {
  const { colors } = useTheme();
  const [Icon, tone] = ICONS[kind];
  return <Icon color={colors[tone]} size={size} />;
}
