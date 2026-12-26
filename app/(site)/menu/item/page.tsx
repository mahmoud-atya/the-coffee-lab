import { Suspense } from "react";
import type { Metadata } from "next";
import { DishFromQuery } from "@/components/pages/dish-page";

export const metadata: Metadata = {
  title: "Dish",
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <Suspense fallback={<div style={{ minHeight: "60vh" }} />}>
      <DishFromQuery />
    </Suspense>
  );
}
