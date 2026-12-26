export type MenuCategory =
  | "Espresso Bar"
  | "Iced & Cold"
  | "Signature Lattes"
  | "Matcha & Chai"
  | "Refreshers & Smoothies"
  | "Brunch & Bowls"
  | "Bakery"
  | "Cookies & Desserts";

export type OfferCategory = "Coffee" | "Matcha" | "Brunch" | "Sweet" | "Iced";
export type BookingMode = "Pickup" | "Dine-in";
export type BookingStatus = "New" | "Accepted" | "Ready" | "Completed" | "Cancelled";
export type ReservationStatus = "Pending" | "Confirmed" | "Seated" | "Cancelled";

export interface Offer {
  id: string;
  slug: string;
  title: string;
  kicker: string;
  description: string;
  includes: string[];
  price: number;
  compareAt: number;
  image: string;
  badge?: string;
  category: OfferCategory;
  prepMinutes: number;
  active: boolean;
  featured: boolean;
  sold: number;
}

export interface DishReview {
  id: string;
  name: string;
  rating: number;
  quote: string;
  meta?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  available: boolean;
  signature?: boolean;
  calories?: number;
  tag?: string;
  image?: string;
  /** Custom ingredient lines. When empty the product page splits the description. */
  ingredients?: string[];
  /** Guest reviews shown on the product page. */
  reviews?: DishReview[];
}

export interface SiteReview {
  id: string;
  name: string;
  initials: string;
  meta: string;
  rating: number;
  quote: string;
  featured?: boolean;
}

export interface BookingLine {
  offerId: string;
  title: string;
  price: number;
  qty: number;
  image: string;
}

export interface Booking {
  id: string;
  code: string;
  lines: BookingLine[];
  total: number;
  savings: number;
  mode: BookingMode;
  date: string;
  time: string;
  name: string;
  phone: string;
  note?: string;
  status: BookingStatus;
  source: "Site" | "WhatsApp";
  createdAt: string;
}

export interface Reservation {
  id: string;
  name: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  guests: number;
  seating: string;
  occasion?: string;
  note?: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface Settings {
  announcement: string;
  acceptingBookings: boolean;
  leadMinutes: number;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  tiktok: string;
  mapUrl: string;
  /** Background photo of the home hero section. */
  heroImage: string;
  googleRating: number;
  googleReviewCount: number;
}

export interface CartLine {
  offerId: string;
  qty: number;
}

export interface StoreState {
  offers: Offer[];
  menu: MenuItem[];
  bookings: Booking[];
  reservations: Reservation[];
  reviews: SiteReview[];
  settings: Settings;
  cart: CartLine[];
}

export interface Toast {
  id: number;
  title: string;
  body?: string;
}
