import type { Metadata } from "next";
import { ContactPage } from "@/components/pages/contact-page";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Call, WhatsApp or message The Coffee Lab in Astoria for offers, table reservations, catering and large groups.",
  alternates: { canonical: "/contact/" },
};

export default function Page() {
  return <ContactPage />;
}
