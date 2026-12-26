import type { Metadata } from "next";
import { MenuPage } from "@/components/pages/menu-page";

export const metadata: Metadata = {
  title: "Menu — Coffee, Matcha, Brunch & Pastry Case",
  description:
    "The full Coffee Lab menu: espresso bar, signature lattes, ceremonial matcha, refreshers, all-day brunch, bakery and desserts. Preview every item with a real photo.",
  alternates: { canonical: "/menu/" },
};

export default function Page() {
  return <MenuPage />;
}
