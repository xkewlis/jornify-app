import { useSettings } from '@/shared/settings/useSettings';

import { WORKDAY } from './attendance.constant';
import type { WorkdayRules } from './services/workday';

/** Meta diaria, almuerzo y meta semanal del usuario. */
export function useWorkdayRules(): WorkdayRules & { weeklyGoalMinutes: number } {
  const { dailyGoalMinutes, lunchMinutes } = useSettings();
  return { goalMinutes: dailyGoalMinutes, lunchMinutes, weeklyGoalMinutes: dailyGoalMinutes * WORKDAY.WORKDAYS_PER_WEEK };
}
