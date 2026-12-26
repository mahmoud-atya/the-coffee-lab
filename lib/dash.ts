import type { Booking } from "./types";
import { addDaysISO, fromISO, todayISO } from "./site";

export interface DayPoint {
  iso: string;
  day: string;
  date: string;
  bookings: number;
  revenue: number;
  pickup: number;
  dinein: number;
}

/** Revenue + booking counts for the last `count` days (oldest first). */
export function daySeries(bookings: Booking[], count = 7): DayPoint[] {
  const today = todayISO();
  const out: DayPoint[] = [];
  for (let index = count - 1; index >= 0; index -= 1) {
    const iso = addDaysISO(today, -index);
    const list = bookings.filter((booking) => booking.date === iso && booking.status !== "Cancelled");
    const date = fromISO(iso);
    out.push({
      iso,
      day: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date),
      date: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date),
      bookings: list.length,
      revenue: Math.round(list.reduce((sum, booking) => sum + booking.total, 0) * 100) / 100,
      pickup: list.filter((booking) => booking.mode === "Pickup").length,
      dinein: list.filter((booking) => booking.mode === "Dine-in").length,
    });
  }
  return out;
}

export function sumRevenue(bookings: Booking[]): number {
  return Math.round(bookings.filter((booking) => booking.status !== "Cancelled").reduce((sum, booking) => sum + booking.total, 0) * 100) / 100;
}
