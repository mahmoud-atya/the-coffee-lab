import type { Metadata } from "next";
import { VisitPage } from "@/components/pages/visit-page";

export const metadata: Metadata = {
  title: "Visit — 34-20 31st Ave, Astoria, Queens",
  description:
    "Find The Coffee Lab on the corner of 31st Ave in Astoria, Queens. Open daily 6 AM – 9 PM. Directions, subway, seating, table reservations and WhatsApp booking.",
  alternates: { canonical: "/visit/" },
};

export default function Page() {
  return <VisitPage />;
}
