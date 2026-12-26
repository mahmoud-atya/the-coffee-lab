import type { Metadata } from "next";
import { BookingsAdmin } from "@/components/dashboard/bookings";

export const metadata: Metadata = { title: "Offer bookings" };

export default function Page() {
  return <BookingsAdmin />;
}
