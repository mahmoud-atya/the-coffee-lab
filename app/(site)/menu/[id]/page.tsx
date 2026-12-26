import type { Metadata } from "next";
import { DishPage } from "@/components/pages/dish-page";
import { dishIdFromSlug, seedDishSlugs } from "@/lib/data/dish";
import { seedMenu } from "@/lib/data/menu";

export const dynamicParams = false;

export function generateStaticParams() {
  return seedDishSlugs().map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const item = seedMenu.find((entry) => entry.id === dishIdFromSlug(id));
  if (!item) return { title: "Dish" };
  return {
    title: `${item.name} — ${item.category}`,
    description: `${item.description}. See the photo, ingredients and guest reviews for ${item.name} at The Coffee Lab, Astoria.`,
    alternates: { canonical: `/menu/${id}/` },
    openGraph: {
      title: `${item.name} · The Coffee Lab`,
      description: item.description,
      images: item.image ? [{ url: item.image, alt: item.name }] : undefined,
    },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DishPage id={dishIdFromSlug(id)} />;
}
