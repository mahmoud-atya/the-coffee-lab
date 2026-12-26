import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/about-page";

export const metadata: Metadata = {
  title: "Our Story — A Cup Above The Rest",
  description:
    "The Coffee Lab is a specialty coffee bar and all-day brunch room on a brick corner in Astoria, Queens. One blend, a pastry case baked daily and a menu built like a lab.",
  alternates: { canonical: "/about/" },
};

export default function Page() {
  return <AboutPage />;
}
