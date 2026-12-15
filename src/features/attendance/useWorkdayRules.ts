import { useSettings } from '@/shared/settings/useSettings';

import type { WorkdayRules } from './services/workday';

/** Meta diaria y almuerzo del usuario. Las metas de semana y mes salen de sus días laborables (sin feriados). */
export function useWorkdayRules(): WorkdayRules {
  const { dailyGoalMinutes, lunchMinutes } = useSettings();
  return { goalMinutes: dailyGoalMinutes, lunchMinutes };
}
