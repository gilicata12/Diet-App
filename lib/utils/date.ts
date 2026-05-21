import { format, parseISO, subDays } from "date-fns";

export function todayString() {
  return format(new Date(), "yyyy-MM-dd");
}

export function prettyDate(date: string) {
  return format(parseISO(date), "EEEE, MMM d");
}

export function shortDate(date: string) {
  return format(parseISO(date), "MMM d");
}

export function getYesterday(date: string) {
  return format(subDays(parseISO(date), 1), "yyyy-MM-dd");
}
