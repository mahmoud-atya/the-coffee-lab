import type { Metadata } from "next";
import { OffersAdmin } from "@/components/dashboard/offers";

export const metadata: Metadata = { title: "Offers" };

export default function Page() {
  return <OffersAdmin />;
}
