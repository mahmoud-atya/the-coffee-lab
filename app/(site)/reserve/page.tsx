import type { Metadata } from "next";
import { ReservePage } from "@/components/pages/reserve-page";

export const metadata: Metadata = {
  title: "Reserve a Table",
  description:
    "Reserve a window seat, indoor table, corner booth or bar counter at The Coffee Lab, 34-20 31st Ave, Astoria. Half-hour slots, party of 1–12, confirmation on WhatsApp.",
  alternates: { canonical: "/reserve/" },
};

export default function Page() {
  return <ReservePage />;
}
