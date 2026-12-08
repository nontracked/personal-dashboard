import {
  addDays,
  differenceInYears,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isAfter,
  isValid,
  parseISO,
  startOfMonth,
  subDays,
} from "date-fns";
import { ru } from "date-fns/locale";

/** Today's date key in the `YYYY-MM-DD` format used across the store */
export function todayKey(date: Date = new Date()): string {
  return format(date, "yyyy-MM-dd");
}

/** Format a Date into the `YYYY-MM-DD` day key */
export function dayKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/** Format a Date with the Russian locale */
export function formatRu(date: Date, pattern: string): string {
  return format(date, pattern, { locale: ru });
}

/**
 * Validate a birthdate string (`YYYY-MM-DD`).
 * Returns `null` when valid (or empty — field is optional),
 * otherwise a human-readable error message in Russian.
 */
export function validateBirthDate(value: string | null): string | null {
  if (!value) return null;
  const date = parseISO(value);
  if (!isValid(date)) return "Некорректная дата";
  if (isAfter(date, new Date()))
    return "Дата рождения не может быть в будущем";
  const age = differenceInYears(new Date(), date);
  if (age < 1) return "Возраст должен быть не менее 1 года";
  if (age > 120) return "Возраст не может быть больше 120 лет";
  return null;
}

/** Exact age in full years */
export function getAge(birthDate: string | Date): number {
  const date =
    typeof birthDate === "string" ? parseISO(birthDate) : birthDate;
  return differenceInYears(new Date(), date);
}

/** "32 года", "1 год", "45 лет" — correct Russian declension */
export function formatAge(age: number): string {
  const form = new Intl.PluralRules("ru").select(age);
  const word = form === "one" ? "год" : form === "few" ? "года" : "лет";
  return `${age} ${word}`;
}

/**
 * Zodiac signs in Russian. Each boundary is `month*100 + day` —
 * the last day (inclusive) the sign covers in the year.
 */
const ZODIAC_BOUNDARIES: readonly (readonly [string, number])[] = [
  ["Козерог", 119],
  ["Водолей", 218],
  ["Рыбы", 320],
  ["Овен", 419],
  ["Телец", 520],
  ["Близнецы", 620],
  ["Рак", 722],
  ["Лев", 822],
  ["Дева", 922],
  ["Весы", 1022],
  ["Скорпион", 1121],
  ["Стрелец", 1221],
  ["Козерог", 1231],
];

/** Zodiac sign name in Russian for a birthdate */
export function getZodiacSign(birthDate: string | Date): string {
  const date =
    typeof birthDate === "string" ? parseISO(birthDate) : birthDate;
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  for (const [sign, boundary] of ZODIAC_BOUNDARIES) {
    if (md <= boundary) return sign;
  }
  return "Козерог";
}

export interface MonthGrid {
  /** Days of the month */
  days: Date[];
  /** Number of empty leading cells so weeks start on Monday */
  leadingBlanks: number;
  /** Month label like "декабрь 2026" */
  label: string;
}

/** Build the month grid data for the calendar tile */
export function getMonthGrid(month: Date): MonthGrid {
  const first = startOfMonth(month);
  const days = eachDayOfInterval({ start: first, end: endOfMonth(month) });
  // getDay: 0=Sun..6=Sat → shift so Monday = 0
  const leadingBlanks = (getDay(first) + 6) % 7;
  return { days, leadingBlanks, label: formatRu(first, "LLLL yyyy") };
}

/** Weekday column labels, Monday-first */
export const WEEKDAY_LABELS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

/** The last `count` days ending at `end` (inclusive), oldest first */
export function lastDays(end: Date, count: number): Date[] {
  return Array.from({ length: count }, (_, i) =>
    addDays(subDays(end, count - 1), i),
  );
}

export { addDays, addMonths, isSameDay, isToday, subDays } from "date-fns";
