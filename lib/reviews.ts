import type { MenuItem, SiteReview } from "./types";

export type GoogleReview = SiteReview;

/**
 * Real reviews published on The Coffee Lab's Google Maps listing
 * (place_id ChIJp2G4Fr5fwokRSodUziTp50A, 34-20 31st Ave, Astoria).
 * Quotes are kept short and trimmed without changing their meaning.
 */
export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: "r-briannie",
    name: "Briannie J.",
    initials: "BJ",
    meta: "Google review",
    rating: 5,
    quote:
      "Honestlyyy had some of the best Matcha at this establishment! I tried a few desserts as well and they were all nice, fresh & yummy — my favorite was the strawberry Nutella croissant.",
    featured: true,
  },
  {
    id: "r-omnia",
    name: "Omnia E.",
    initials: "OE",
    meta: "Google review",
    rating: 5,
    quote:
      "The Coffee Lab is truly amazing. Everything from the food to the coffee is consistently top tier, and you can tell so much care goes into every detail. The coffee is rich, smooth, and perfectly crafted.",
    featured: true,
  },
  {
    id: "r-arif",
    name: "Arif Z.",
    initials: "AZ",
    meta: "Google review · weekend regular",
    rating: 5,
    quote:
      "I come here with my wife every weekend, and we love the lattes. The coffee is consistently good, and the pastries are delicious. The environment is welcoming, clean and modern.",
    featured: true,
  },
  {
    id: "r-urban",
    name: "Urban B.",
    initials: "UB",
    meta: "Google review",
    rating: 5,
    quote:
      "Coffee Lab is absolutely amazing! The coffee is delicious, the staff are super friendly and attentive, and their baked goods are simply wonderful. A perfect spot to relax and enjoy quality time.",
  },
  {
    id: "r-benny",
    name: "Benny A",
    initials: "BA",
    meta: "Google review",
    rating: 5,
    quote:
      "Love it here — inside is nice and clean, the drinks are really good. I had a matcha, my friend had a latte, both were really good. Will most definitely be coming back.",
  },
  {
    id: "r-chagaccino",
    name: "Google reviewer",
    initials: "G",
    meta: "Google review · 2026",
    rating: 5,
    quote:
      "This place is amazing! The chagaccino is incredible — by far my favorite. Be sure to get it with banana milk. The music, the vibes and the baristas are so friendly and welcoming.",
    featured: true,
  },
  {
    id: "r-corner",
    name: "Google reviewer",
    initials: "G",
    meta: "Google review · 2026",
    rating: 4,
    quote:
      "Coffee Lab is a solid coffee spot in Astoria, especially if you appreciate modern and minimalist design. The café sits on a corner with large glass windows, which gives the space a bright and open feel.",
  },
];

const DESSERT_WORDS = ["croissant", "pastry", "pastries", "cookie", "cookies", "cake", "dessert", "desserts", "banana bread", "chocolate", "nutella", "baked", "bakery", "muffin", "scone", "brownie", "cheesecake"];
const DRINK_WORDS = ["coffee", "latte", "espresso", "matcha", "frappe", "frappé", "chai", "tea", "iced", "mocha", "chagaccino", "smoothie", "refresher", "lemonade"];

/** Picks up to three real guest reviews that fit a dish, then fills with featured reviews. */
export function reviewsForDish(item: Pick<MenuItem, "name" | "description" | "category">, reviews: SiteReview[]): SiteReview[] {
  if (!reviews.length) return [];
  const hay = `${item.name} ${item.description}`.toLowerCase();
  const words = new Set<string>();
  for (const word of [...DESSERT_WORDS, ...DRINK_WORDS]) {
    if (hay.includes(word)) words.add(word);
  }
  const scored = reviews.map((review, index) => {
    const quote = review.quote.toLowerCase();
    let score = 0;
    for (const word of words) {
      if (quote.includes(word)) score += word.length > 5 ? 2 : 1;
    }
    if (item.category === "Matcha & Chai" && quote.includes("matcha")) score += 2;
    if (item.category === "Cookies & Desserts" && (quote.includes("dessert") || quote.includes("baked"))) score += 1;
    return { review, score, index };
  });
  const matched = scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.review);
  const rest = scored
    .filter((entry) => entry.score === 0)
    .sort((a, b) => Number(Boolean(b.review.featured)) - Number(Boolean(a.review.featured)) || a.index - b.index)
    .map((entry) => entry.review);
  return [...matched, ...rest].slice(0, 3);
}
