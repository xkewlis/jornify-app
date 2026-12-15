const sign = (minutes: number, signed: boolean): string => (minutes < 0 ? '−' : signed ? '+' : '');

/** Duración legible: "38 h 24 min", "8 h", "45 min". Con signed muestra "+24 min" / "−1 h 5 min". */
export function formatDuration(totalMinutes: number, { signed = false } = {}): string {
  const rounded = Math.round(Math.abs(totalMinutes));
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  const body = hours > 0 && minutes > 0 ? `${hours} h ${minutes} min` : hours > 0 ? `${hours} h` : `${minutes} min`;
  return `${sign(Math.round(totalMinutes), signed)}${body}`;
}

/** Contador en vivo "06:24:18". */
export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(safe / 3600))}:${pad(Math.floor((safe % 3600) / 60))}:${pad(safe % 60)}`;
}

/** "HH:mm" → minutos del día. */
export const minutesOfDay = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/** Minutos del día → "HH:mm". */
/**
 * Hora escrita a mano a minutos del día: "13:07", "13.07", "1307", "13" (13:00) o "9:5" (09:05).
 * null si no es una hora válida.
 */
export const parseClock = (text: string): number | null => {
  const clean = text.trim();
  const match = /^(\d{1,2})(?:[:.h ]?(\d{1,2}))?$/.exec(clean.length === 4 && /^\d{4}$/.test(clean) ? `${clean.slice(0, 2)}:${clean.slice(2)}` : clean);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null;
};

/** Número entero escrito a mano ("08" → 8); null si no lo es. */
export const parseInteger = (text: string): number | null => (/^\d{1,4}$/.test(text.trim()) ? Number(text.trim()) : null);

export const timeOfMinutes = (value: number): string => {
  const clamped = Math.min(Math.max(value, 0), 23 * 60 + 59);
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
};
