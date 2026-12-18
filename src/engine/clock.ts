import { CONFIG } from '../config';

const computeClockOffset = (): number => {
  if (typeof window === 'undefined') return 0;
  try {
    const param = new URLSearchParams(window.location.search).get('now');
    if (!param) return 0;
    const parsed = Date.parse(param);
    if (Number.isNaN(parsed)) return 0;
    return parsed - Date.now();
  } catch {
    return 0;
  }
};

const clockOffset = computeClockOffset();

export const now = (): number => Date.now() + clockOffset;

export const TARGET_MS: number = Date.parse(CONFIG.NEW_YEAR_AT);

export const INITIAL_WAS_AFTER_TARGET: boolean = now() >= TARGET_MS;

const CAIRO_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const parseYmdUtcDay = (ymd: string): number | null => {
  const m = ymd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const ms = Date.UTC(year, month - 1, day);
  if (Number.isNaN(ms)) return null;
  return Math.floor(ms / 86_400_000);
};

export const getCairoDaysTogether = (since: string): number | null => {
  if (!since || !/^\d{4}-\d{2}-\d{2}$/.test(since)) return null;
  const startDay = parseYmdUtcDay(since);
  if (startDay === null) return null;
  const todayStr = CAIRO_FMT.format(new Date(now()));
  const todayDay = parseYmdUtcDay(todayStr);
  if (todayDay === null) return null;
  const diff = todayDay - startDay;
  return diff >= 0 ? diff : null;
};
