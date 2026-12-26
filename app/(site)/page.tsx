import type { Metadata } from "next";
import { HomePage } from "@/components/pages/home-page";

export const metadata: Metadata = {
  title: { absolute: "The Coffee Lab — Book an Offer, Pick It Up or Sit In | Astoria, NYC" },
  description:
    "Book café offers, choose pickup or dine-in, reserve a table and browse the full menu of specialty coffee, matcha, pastries and all-day brunch at 34-20 31st Ave, Astoria.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomePage />;
}
