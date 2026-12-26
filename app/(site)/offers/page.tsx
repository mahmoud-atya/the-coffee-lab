import type { Metadata } from "next";
import { OffersPage } from "@/components/pages/offers-page";

export const metadata: Metadata = {
  title: "Offers — Book a Deal, Pick It Up or Sit In",
  description:
    "This week's Coffee Lab offers: pairs, matcha hours, breakfast runs, pastry boxes and brunch tables. Book online or on WhatsApp, then pick up at the bar or sit in with it.",
  alternates: { canonical: "/offers/" },
};

export default function Page() {
  return <OffersPage />;
}
