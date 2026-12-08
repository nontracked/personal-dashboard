import { format } from "date-fns";

/** Today's date key in the `YYYY-MM-DD` format used across the store */
export function todayKey(date: Date = new Date()): string {
  return format(date, "yyyy-MM-dd");
}
