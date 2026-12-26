import type { MenuCategory, OfferCategory } from "./types";

export const SITE_URL = "https://costa-coffee-live-6ip0n0.freebuff.site";

export const BRAND = {
  name: "THE COFFEE LAB",
  display: "The Coffee Lab",
  tagline: "A Cup Above The Rest.",
  shortBio:
    "Specialty coffee, artisanal pastries and all-day brunch on the corner of 31st Ave in Astoria, Queens.",
};

export const LAB = {
  address: "34-20 31st Ave, Astoria, NY 11106",
  city: "Astoria, Queens · New York",
  phone: "+1 (929) 208-5750",
  phoneHref: "tel:+19292085750",
  whatsapp: "19292085750",
  email: "hello@thecoffeelabnyc.com",
  hours: "Open daily · 6:00 AM – 9:00 PM",
  opens: "6:00 AM",
  closes: "9:00 PM",
  instagram: "https://www.instagram.com/thecoffeelab_ny/",
  instagramHandle: "@thecoffeelab_ny",
  tiktok: "https://www.tiktok.com/@thecoffeelab_nyc",
  tiktokHandle: "@thecoffeelab_nyc",
  mapUrl:
    "https://www.google.com/maps/place/The+Coffee+Lab/@40.7627062,-73.920528,17z/data=!4m6!3m5!1s0x89c25fbe16b861a7:0x40e7e924ce54874a!8m2!3d40.7627062!4d-73.920528!16s%2Fg%2F11lp0m6c3m",
  directions:
    "https://www.google.com/maps/dir/?api=1&destination=The+Coffee+Lab%2C+34-20+31st+Ave%2C+Astoria%2C+NY+11106",
  mapEmbed: "https://www.google.com/maps?q=The+Coffee+Lab,+34-20+31st+Ave,+Astoria,+NY+11106&output=embed",
  reviewsUrl: "https://search.google.com/local/reviews?placeid=ChIJp2G4Fr5fwokRSodUziTp50A",
  geo: { lat: 40.7627062, lng: -73.920528 },
};

export const GOOGLE = { rating: 4.2, count: 251, price: "$10–20 per person" };

export const NAV_LINKS = [
  { label: "Offers", href: "/offers", num: "01" },
  { label: "Menu", href: "/menu", num: "02" },
  { label: "Reserve", href: "/reserve", num: "03" },
  { label: "Gallery", href: "/gallery", num: "04" },
  { label: "Visit", href: "/visit", num: "05" },
  { label: "Story", href: "/about", num: "06" },
];

export const MENU_CATEGORIES: MenuCategory[] = [
  "Signature Lattes",
  "Matcha & Chai",
  "Iced & Cold",
  "Espresso Bar",
  "Refreshers & Smoothies",
  "Brunch & Bowls",
  "Bakery",
  "Cookies & Desserts",
];

export const CATEGORY_META: Record<MenuCategory, { num: string; short: string; blurb: string }> = {
  "Espresso Bar": {
    num: "01",
    short: "Hot coffee",
    blurb: "Classic shots and silky milk drinks, pulled to order on our house espresso.",
  },
  "Iced & Cold": {
    num: "02",
    short: "Over ice",
    blurb: "Cold brew, Freddos and iced classics built for long Astoria afternoons.",
  },
  "Signature Lattes": {
    num: "03",
    short: "House experiments",
    blurb: "The drinks that built the reputation: pistachio, Biscoff, Nutella, coconut and the famous Chagaccino.",
  },
  "Matcha & Chai": {
    num: "04",
    short: "Whisked & spiced",
    blurb: "Ceremonial matcha with real fruit purées, slow-simmered chai and a full tea bar.",
  },
  "Refreshers & Smoothies": {
    num: "05",
    short: "Bright & cold",
    blurb: "Fruit refreshers, cold-pressed smoothies, immunity shots and sparkling sippers.",
  },
  "Brunch & Bowls": {
    num: "06",
    short: "All day",
    blurb: "Croissant sandwiches, avocado toast, açaí bowls, wraps, salads and grain bowls — served all day.",
  },
  Bakery: {
    num: "07",
    short: "Fresh from the oven",
    blurb: "Croissants, muffins, scones, biscuits and loaves baked fresh for the pastry case every morning.",
  },
  "Cookies & Desserts": {
    num: "08",
    short: "Something sweet",
    blurb: "Gourmet cookies, crème brûlée, cheesecake, tiramisu and cakes made for a second spoon.",
  },
};

export const OFFER_CATEGORIES: OfferCategory[] = ["Coffee", "Matcha", "Brunch", "Iced", "Sweet"];

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Ingredient lines for a dish: the custom list when set, else the description split on · and commas. */
export function dishIngredients(item: { ingredients?: string[]; description: string }): string[] {
  if (item.ingredients && item.ingredients.length) return item.ingredients;
  return item.description
    .split(/\s*[·,]\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function money(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return `$${rounded.toFixed(2)}`;
}

/** WhatsApp deep link with a prefilled message. */
export function waLink(text: string, number: string = LAB.whatsapp): string {
  return `https://wa.me/${number.replace(/[^\d]/g, "")}?text=${encodeURIComponent(text)}`;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/* ── Dates ─────────────────────────────────────────────────────────── */

export function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function addDaysISO(iso: string, days: number): string {
  const date = fromISO(iso);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

export function todayISO(): string {
  return toISO(new Date());
}

export function buildDayChips(days: number, startISO: string = todayISO()) {
  return Array.from({ length: days }, (_, index) => {
    const iso = addDaysISO(startISO, index);
    const date = fromISO(iso);
    return {
      iso,
      weekday: index === 0 ? "Today" : new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date),
      day: String(date.getDate()),
      month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(date),
      full: new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }).format(date),
    };
  });
}

export function formatDayLong(iso: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(fromISO(iso));
}

export function formatDayShort(iso: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }).format(fromISO(iso));
}

export function timeLabel(value: string): string {
  const [hRaw, mRaw] = value.split(":");
  const h = Number(hRaw);
  const m = Number(mRaw || 0);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function buildTimeSlots(from = "07:00", to = "20:30", step = 30): { value: string; label: string }[] {
  const out: { value: string; label: string }[] = [];
  const [fh, fm] = from.split(":").map(Number);
  const [th, tm] = to.split(":").map(Number);
  for (let mins = fh * 60 + fm; mins <= th * 60 + tm; mins += step) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    out.push({ value, label: timeLabel(value) });
  }
  return out;
}

export const BOOKING_SLOTS = buildTimeSlots("07:00", "20:30");
export const RESERVE_SLOTS = buildTimeSlots("07:30", "20:30");
export const SEATING_OPTIONS = ["Window", "Indoor table", "Corner booth", "Bar counter"];
export const OCCASIONS = ["Just coffee", "Birthday", "Date", "Work / laptop", "Catch-up with friends"];

/** Live open/closed state for the café, in New York time. */
export function labOpenState(now: Date = new Date()): { open: boolean; label: string; short: string } {
  let minutes = 12 * 60;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
    const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "12");
    const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
    minutes = (hour % 24) * 60 + minute;
  } catch {
    minutes = now.getHours() * 60 + now.getMinutes();
  }
  const open = minutes >= 6 * 60 && minutes < 21 * 60;
  return open
    ? { open: true, label: "Open now · until 9 PM", short: "Open now" }
    : { open: false, label: "Closed · opens 6 AM", short: "Closed now" };
}
