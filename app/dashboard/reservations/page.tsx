import type { Metadata } from "next";
import { ReservationsAdmin } from "@/components/dashboard/reservations";

export const metadata: Metadata = { title: "Table reservations" };

export default function Page() {
  return <ReservationsAdmin />;
}
