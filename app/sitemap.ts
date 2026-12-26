import type { MetadataRoute } from "next";
import { seedDishSlugs } from "@/lib/data/dish";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const PAGES: [path: string, priority: number, freq: "weekly" | "monthly"][] = [
  ["", 1, "weekly"],
  ["/offers", 0.95, "weekly"],
  ["/menu", 0.9, "weekly"],
  ["/reserve", 0.85, "monthly"],
  ["/gallery", 0.75, "weekly"],
  ["/visit", 0.8, "monthly"],
  ["/about", 0.6, "monthly"],
  ["/contact", 0.6, "monthly"],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = PAGES.map(([path, priority, changeFrequency]) => ({
    url: `${SITE_URL}${path}/`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
  const dishes = seedDishSlugs().map((slug) => ({
    url: `${SITE_URL}/menu/${slug}/`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));
  return [...pages, ...dishes];
}
