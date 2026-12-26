import { seedMenu } from "./menu";

/** Public URL slug for a dish: "m-latte" → "latte". */
export function dishSlug(id: string): string {
  return id
    .replace(/^m-/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const SEED_SLUGS = new Set(seedMenu.map((item) => dishSlug(item.id)));

/**
 * Seed dishes have their own static page (/menu/latte).
 * Dishes created in the dashboard open the shared product page with an id query.
 */
export function dishHref(item: { id: string }): string {
  const slug = dishSlug(item.id);
  return SEED_SLUGS.has(slug) ? `/menu/${slug}` : `/menu/item?id=${encodeURIComponent(item.id)}`;
}

export function dishIdFromSlug(slug: string): string {
  return `m-${slug}`;
}

export function seedDishSlugs(): string[] {
  return seedMenu.map((item) => dishSlug(item.id));
}
