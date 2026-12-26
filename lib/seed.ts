import type { Booking, BookingLine, BookingMode, BookingStatus, Offer, Reservation, ReservationStatus, Settings, StoreState } from "./types";
import { seedMenu } from "./data/menu";
import { GOOGLE_REVIEWS } from "./reviews";
import { LAB, addDaysISO, todayISO } from "./site";

export const STORE_KEY = "lab-store-v3";

export const defaultSettings: Settings = {
  announcement: "Book an offer · Pick it up at the bar or sit in with it",
  acceptingBookings: true,
  leadMinutes: 15,
  phone: LAB.phone,
  whatsapp: LAB.whatsapp,
  email: LAB.email,
  instagram: LAB.instagram,
  tiktok: LAB.tiktok,
  mapUrl: LAB.mapUrl,
  heroImage: "/lab/storefront-poster.webp",
  googleRating: 4.2,
  googleReviewCount: 251,
};

export const seedOffers: Offer[] = [
  {
    id: "off-pair",
    slug: "the-lab-pair",
    title: "The Lab Pair",
    kicker: "For two · or one very good morning",
    description:
      "Two signature lattes and a fresh pastry from the case. The easiest way to taste what the bar is known for.",
    includes: [
      "2 signature lattes — pistachio, Biscoff, Nutella or iced coconut",
      "1 butter croissant or a slice of Nutella banana bread",
      "Oat or almond milk at no extra charge",
    ],
    price: 17,
    compareAt: 20.75,
    image: "/lab/spread-trio.webp",
    badge: "Most booked",
    category: "Coffee",
    prepMinutes: 12,
    active: true,
    featured: true,
    sold: 186,
  },
  {
    id: "off-matcha",
    slug: "matcha-hour",
    title: "Matcha Hour",
    kicker: "Whisked when you order",
    description:
      "Two fruit matchas built with ceremonial matcha and real fruit purée, plus a slice of Nutella banana bread.",
    includes: [
      "2 fruit matchas — strawberry, mango, pink guava or peach",
      "1 slice of Nutella banana bread",
      "Iced or hot, your call",
    ],
    price: 18.5,
    compareAt: 21.45,
    image: "/lab/drink-strawberry-matcha.webp",
    badge: "Viral pick",
    category: "Matcha",
    prepMinutes: 10,
    active: true,
    featured: true,
    sold: 142,
  },
  {
    id: "off-breakfast",
    slug: "the-breakfast-run",
    title: "The Breakfast Run",
    kicker: "Ready before your commute",
    description:
      "The Lab Crossandwich with any 12 oz coffee of choice. Folded egg, turkey bacon, Muenster and harissa on a croissant.",
    includes: ["The Lab Crossandwich", "Any coffee of choice (12 oz)", "Add avocado at the bar for +$2"],
    price: 15,
    compareAt: 16.95,
    image: "/lab/food-crossandwich.webp",
    badge: "Before 11 AM",
    category: "Brunch",
    prepMinutes: 15,
    active: true,
    featured: true,
    sold: 121,
  },
  {
    id: "off-neon",
    slug: "neon-nights-duo",
    title: "Neon Nights Duo",
    kicker: "After 4 PM",
    description: "Two iced coffees and a pastry from the case. The evening deal for the corner-window seats.",
    includes: ["2 iced coffees — iced latte or Nutella iced", "1 pastry from the case", "Available after 4 PM"],
    price: 16,
    compareAt: 19.25,
    image: "/lab/drinks-counter-duo.webp",
    badge: "Evening",
    category: "Iced",
    prepMinutes: 10,
    active: true,
    featured: false,
    sold: 96,
  },
  {
    id: "off-frappe",
    slug: "frappe-oclock",
    title: "Frappé O'Clock",
    kicker: "The TikTok one",
    description: "Two Nutella frappés with whipped cream and a chocolate croissant. Extra drizzle is on the house.",
    includes: ["2 Nutella frappés with whipped cream", "1 chocolate croissant", "Extra chocolate drizzle, on us"],
    price: 15.5,
    compareAt: 18.25,
    image: "/lab/drink-frappe-duo.webp",
    badge: "TikTok famous",
    category: "Iced",
    prepMinutes: 12,
    active: true,
    featured: false,
    sold: 88,
  },
  {
    id: "off-sweet",
    slug: "sweet-six-box",
    title: "Sweet Six Box",
    kicker: "Boxed to take away",
    description:
      "Six gourmet cookies picked from the case — ube, red velvet Oreo, Dubai chocolate, s'mores, salted caramel and chocolate chip.",
    includes: ["6 gourmet cookies of your choice", "Boxed and sealed to go", "Best with a cold brew"],
    price: 30,
    compareAt: 36,
    image: "/lab/pastry-cookies.webp",
    category: "Sweet",
    prepMinutes: 8,
    active: true,
    featured: false,
    sold: 74,
  },
  {
    id: "off-table",
    slug: "the-astoria-table",
    title: "The Astoria Table",
    kicker: "Weekend favourite · feeds two",
    description:
      "Two all-day brunch plates, two signature drinks and a pastry plate to share. Book Dine-in and we hold a window table.",
    includes: [
      "2 all-day brunch plates",
      "2 signature drinks",
      "1 pastry plate to share",
      "Window table request when booked Dine-in",
    ],
    price: 38,
    compareAt: 47.5,
    image: "/lab/spread-window.webp",
    badge: "Weekend favourite",
    category: "Brunch",
    prepMinutes: 20,
    active: true,
    featured: true,
    sold: 69,
  },
  {
    id: "off-whole",
    slug: "the-whole-table",
    title: "The Whole Table",
    kicker: "For four · book Dine-in",
    description: "Four drinks, four pastries and a reserved table for four when you choose Dine-in.",
    includes: ["4 drinks of choice", "4 pastries from the case", "Reserved table for 4 when Dine-in"],
    price: 34,
    compareAt: 42,
    image: "/lab/cafe-pastry-display.webp",
    category: "Coffee",
    prepMinutes: 18,
    active: true,
    featured: false,
    sold: 51,
  },
  {
    id: "off-pumpkin",
    slug: "pumpkin-season",
    title: "Pumpkin Season",
    kicker: "Seasonal · back next autumn",
    description: "Two Pumpkin Biscoff lattes and a pastry from the case. Archived for now so the team can edit it.",
    includes: ["2 Pumpkin Biscoff lattes", "1 pastry from the case"],
    price: 14,
    compareAt: 16.5,
    image: "/lab/drink-pumpkin-neon.webp",
    badge: "Seasonal",
    category: "Coffee",
    prepMinutes: 12,
    active: false,
    featured: false,
    sold: 33,
  },
];

/** Real menu items with the strongest weekly sales, used for the top-sellers chart and home section. */
export const TOP_SELLER_UNITS: Record<string, number> = {
  "m-pistachio-cream-latte": 214,
  "m-strawberry-matcha": 188,
  "m-biscoff-iced-latte": 171,
  "m-nutella-frappe": 160,
  "m-lab-crossandwich": 139,
  "m-mango-matcha": 131,
  "m-chagaccino": 118,
  "m-nutella-banana-bread": 104,
  "m-iced-coconut-coffee": 95,
  "m-ube-cookie": 88,
  "m-iced-matcha-latte": 84,
  "m-butter-croissant": 77,
};

type SeedBooking = [
  offerId: string,
  qty: number,
  mode: BookingMode,
  dayOffset: number,
  time: string,
  name: string,
  phone: string,
  status: BookingStatus,
  source: "Site" | "WhatsApp",
  note?: string,
];

const SEED_BOOKINGS: SeedBooking[] = [
  ["off-pair", 1, "Pickup", 0, "08:15", "Sofia Marin", "+1 (718) 555-0101", "Completed", "Site", "Oat milk, extra hot"],
  ["off-breakfast", 1, "Pickup", 0, "08:40", "Marcus Reed", "+1 (718) 555-0102", "Ready", "Site", ""],
  ["off-matcha", 2, "Dine-in", 0, "09:30", "Leah Cohen", "+1 (718) 555-0103", "Accepted", "WhatsApp", "One window table please"],
  ["off-pair", 1, "Dine-in", 0, "10:15", "Ava Thompson", "+1 (718) 555-0104", "New", "Site", "Birthday — one candle if possible"],
  ["off-frappe", 1, "Pickup", 0, "11:00", "Daniel Ortiz", "+1 (718) 555-0105", "New", "WhatsApp", ""],
  ["off-table", 1, "Dine-in", 0, "12:30", "Priya Nair", "+1 (718) 555-0106", "Accepted", "Site", "High chair for a toddler"],
  ["off-sweet", 1, "Pickup", 0, "13:15", "Ethan Walker", "+1 (718) 555-0107", "New", "Site", "Box of 6 — no nuts please"],
  ["off-matcha", 1, "Dine-in", 0, "14:00", "Nora Haddad", "+1 (718) 555-0108", "New", "WhatsApp", ""],
  ["off-pair", 2, "Pickup", -1, "08:05", "Sofia Marin", "+1 (718) 555-0101", "Completed", "Site", ""],
  ["off-breakfast", 2, "Pickup", -1, "09:10", "Omar Farouk", "+1 (718) 555-0109", "Completed", "WhatsApp", ""],
  ["off-matcha", 1, "Dine-in", -1, "11:45", "Hannah Kim", "+1 (718) 555-0110", "Completed", "Site", ""],
  ["off-table", 1, "Dine-in", -1, "13:20", "Camille Laurent", "+1 (718) 555-0111", "Completed", "Site", "Anniversary"],
  ["off-neon", 1, "Pickup", -1, "17:30", "Jordan Brooks", "+1 (718) 555-0112", "Completed", "Site", ""],
  ["off-frappe", 1, "Dine-in", -2, "18:10", "Zara Ali", "+1 (718) 555-0113", "Completed", "WhatsApp", ""],
  ["off-whole", 1, "Dine-in", -2, "12:00", "Benjamin Lee", "+1 (718) 555-0114", "Completed", "Site", "Team coffee"],
  ["off-pair", 1, "Pickup", -2, "10:30", "Theo Bennett", "+1 (718) 555-0115", "Completed", "Site", ""],
  ["off-sweet", 1, "Pickup", -3, "15:20", "Isabella Rossi", "+1 (718) 555-0116", "Completed", "Site", ""],
  ["off-breakfast", 1, "Pickup", -3, "08:25", "Noah Williams", "+1 (718) 555-0117", "Cancelled", "Site", "Customer changed plans"],
  ["off-matcha", 2, "Dine-in", -3, "10:50", "Amara Johnson", "+1 (718) 555-0118", "Completed", "Site", ""],
  ["off-neon", 2, "Pickup", -4, "19:00", "Elena Rossi", "+1 (718) 555-0119", "Completed", "WhatsApp", ""],
  ["off-table", 1, "Dine-in", -4, "12:40", "Lucas Martin", "+1 (718) 555-0120", "Completed", "Site", ""],
  ["off-pair", 1, "Pickup", -5, "09:05", "Aisha Rahman", "+1 (718) 555-0121", "Completed", "Site", ""],
  ["off-frappe", 1, "Pickup", -5, "16:15", "Maya Chen", "+1 (718) 555-0122", "Completed", "Site", ""],
  ["off-breakfast", 1, "Pickup", -6, "08:45", "Grace Miller", "+1 (718) 555-0123", "Completed", "WhatsApp", ""],
];

function makeSeedBookings(): Booking[] {
  const today = todayISO();
  const offerMap = Object.fromEntries(seedOffers.map((offer) => [offer.id, offer]));
  let seq = 2050;
  return SEED_BOOKINGS.map(([offerId, qty, mode, dayOffset, time, name, phone, status, source, note], index) => {
    const offer = offerMap[offerId];
    const date = addDaysISO(today, dayOffset);
    seq += index === 0 ? 1 : Math.random() > 0.6 ? 2 : 1;
    const line: BookingLine = { offerId: offer.id, title: offer.title, price: offer.price, qty, image: offer.image };
    return {
      id: `bk-${seq}`,
      code: `LAB-${seq}`,
      lines: [line],
      total: Math.round(offer.price * qty * 100) / 100,
      savings: Math.round((offer.compareAt - offer.price) * qty * 100) / 100,
      mode,
      date,
      time,
      name,
      phone,
      note: note || undefined,
      status,
      source,
      createdAt: `${date}T${time}:00`,
    };
  }).reverse();
}

type SeedReservation = [dayOffset: number, time: string, guests: number, seating: string, name: string, phone: string, status: ReservationStatus, occasion: string, note?: string];

const SEED_RESERVATIONS: SeedReservation[] = [
  [0, "09:30", 2, "Window", "Olivia Grant", "+1 (718) 555-0121", "Confirmed", "Date", "Window table if possible"],
  [0, "12:30", 4, "Indoor table", "Marcus Turner", "+1 (718) 555-0134", "Pending", "Birthday", "One high chair"],
  [0, "18:00", 2, "Corner booth", "Aisha Rahman", "+1 (718) 555-0148", "Confirmed", "Catch-up with friends", "Book club meet-up"],
  [1, "10:00", 3, "Window", "Camille Laurent", "+1 (718) 555-0192", "Pending", "Just coffee", ""],
  [1, "13:00", 6, "Indoor table", "Felix Wagner", "+1 (718) 555-0177", "Confirmed", "Work / laptop", "Team coffee tasting"],
  [2, "17:30", 4, "Corner booth", "Devon Price", "+1 (718) 555-0116", "Pending", "Birthday", ""],
  [-1, "11:00", 2, "Bar counter", "Hannah Kim", "+1 (718) 555-0110", "Seated", "Just coffee", ""],
  [-2, "15:00", 2, "Window", "Theo Bennett", "+1 (718) 555-0115", "Cancelled", "Date", "Rescheduling next week"],
];

function makeSeedReservations(): Reservation[] {
  const today = todayISO();
  let seq = 2081;
  return SEED_RESERVATIONS.map(([dayOffset, time, guests, seating, name, phone, status, occasion, note], index) => {
    seq += index === 0 ? 0 : 1;
    const date = addDaysISO(today, dayOffset);
    return {
      id: `rsv-${seq}`,
      name,
      phone,
      email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
      date,
      time,
      guests,
      seating,
      occasion,
      note: note || undefined,
      status,
      createdAt: `${addDaysISO(date, -1)}T14:20:00`,
    };
  }).reverse();
}

export function makeSeedState(): StoreState {
  return {
    offers: seedOffers,
    menu: seedMenu,
    bookings: makeSeedBookings(),
    reservations: makeSeedReservations(),
    reviews: GOOGLE_REVIEWS,
    settings: defaultSettings,
    cart: [],
  };
}
