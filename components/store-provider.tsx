"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type {
  Booking,
  BookingMode,
  BookingStatus,
  CartLine,
  MenuItem,
  Offer,
  Reservation,
  ReservationStatus,
  Settings,
  SiteReview,
  StoreState,
  Toast,
} from "@/lib/types";
import { STORE_KEY, makeSeedState } from "@/lib/seed";
import { CATEGORY_FALLBACK_IMAGE, menuImageFor } from "@/lib/menu-images";
import { todayISO, waLink } from "@/lib/site";

interface BookingInput {
  lines: CartLine[];
  mode: BookingMode;
  date: string;
  time: string;
  name: string;
  phone: string;
  note?: string;
  source?: "Site" | "WhatsApp";
}

interface ReservationInput {
  name: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  guests: number;
  seating: string;
  occasion?: string;
  note?: string;
}

interface StoreValue {
  state: StoreState;
  hydrated: boolean;
  /** Cart (offer bag) */
  cartCount: number;
  cartLines: { offer: Offer; qty: number }[];
  cartTotal: number;
  cartSavings: number;
  addToCart: (offerId: string, qty?: number) => void;
  setQty: (offerId: string, qty: number) => void;
  clearCart: () => void;
  /** Bookings */
  addBooking: (input: BookingInput) => Booking | null;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  removeBooking: (id: string) => void;
  /** Reservations */
  addReservation: (input: ReservationInput) => Reservation;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  removeReservation: (id: string) => void;
  /** Offers */
  saveOffer: (offer: Offer) => void;
  removeOffer: (id: string) => void;
  toggleOffer: (id: string, active: boolean) => void;
  /** Menu */
  addMenuItem: (item: MenuItem) => void;
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => void;
  removeMenuItem: (id: string) => void;
  /** Site reviews */
  saveReview: (review: SiteReview) => void;
  removeReview: (id: string) => void;
  /** Settings */
  updateSettings: (patch: Partial<Settings>) => void;
  resetDemo: () => void;
  /** Toasts */
  toast: Toast | null;
  notify: (title: string, body?: string) => void;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

function dishKey(id: string): string {
  return id.replace(/^m-/, "");
}

function loadState(): StoreState {
  if (typeof window === "undefined") return makeSeedState();
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return makeSeedState();
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    const base = makeSeedState();
    if (!parsed || !Array.isArray(parsed.offers) || !Array.isArray(parsed.menu)) return base;
    // Stored menu wins: the dashboard is the source of truth for names, prices,
    // photos, ingredients and new or deleted dishes. Fill gaps for older saves.
    const seedMap = new Map(base.menu.map((item) => [item.id, item]));
    const menu: MenuItem[] = parsed.menu.map((stored) => {
      const seed = seedMap.get(stored.id);
      const category = stored.category ?? seed?.category ?? "Espresso Bar";
      return {
        ...(seed ?? {}),
        ...stored,
        category,
        image: stored.image || seed?.image || menuImageFor(dishKey(stored.id), category) || CATEGORY_FALLBACK_IMAGE[category],
        ingredients: Array.isArray(stored.ingredients) ? stored.ingredients : seed?.ingredients,
        reviews: Array.isArray(stored.reviews) ? stored.reviews : seed?.reviews,
      } as MenuItem;
    });
    return {
      offers: parsed.offers,
      menu,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : base.bookings,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : base.reservations,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : base.reviews,
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
    };
  } catch {
    return makeSeedState();
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(() => makeSeedState());
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const seqRef = useRef(1);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // storage can be unavailable in private mode — the session still works in memory
    }
  }, [state, hydrated]);

  const notify = useCallback((title: string, body?: string) => {
    seqRef.current += 1;
    setToast({ id: seqRef.current, title, body });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const dismissToast = useCallback(() => setToast(null), []);

  const cartLines = useMemo(
    () =>
      state.cart
        .map((line) => {
          const offer = state.offers.find((entry) => entry.id === line.offerId);
          return offer && offer.active ? { offer, qty: line.qty } : null;
        })
        .filter((entry): entry is { offer: Offer; qty: number } => Boolean(entry)),
    [state.cart, state.offers],
  );

  const cartCount = useMemo(() => cartLines.reduce((sum, entry) => sum + entry.qty, 0), [cartLines]);
  const cartTotal = useMemo(() => cartLines.reduce((sum, entry) => sum + entry.qty * entry.offer.price, 0), [cartLines]);
  const cartSavings = useMemo(
    () => cartLines.reduce((sum, entry) => sum + entry.qty * (entry.offer.compareAt - entry.offer.price), 0),
    [cartLines],
  );

  const addToCart = useCallback(
    (offerId: string, qty = 1) => {
      setState((prev) => {
        const offer = prev.offers.find((entry) => entry.id === offerId);
        if (!offer || !offer.active) return prev;
        const existing = prev.cart.find((line) => line.offerId === offerId);
        const cart = existing
          ? prev.cart.map((line) => (line.offerId === offerId ? { ...line, qty: Math.min(20, line.qty + qty) } : line))
          : [...prev.cart, { offerId, qty }];
        return { ...prev, cart };
      });
    },
    [],
  );

  const setQty = useCallback((offerId: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      cart: qty <= 0 ? prev.cart.filter((line) => line.offerId !== offerId) : prev.cart.map((line) => (line.offerId === offerId ? { ...line, qty: Math.min(20, qty) } : line)),
    }));
  }, []);

  const clearCart = useCallback(() => setState((prev) => ({ ...prev, cart: [] })), []);

  const addBooking = useCallback(
    (input: BookingInput): Booking | null => {
      const lines = input.lines
        .map((line) => {
          const offer = state.offers.find((entry) => entry.id === line.offerId);
          return offer ? { offerId: offer.id, title: offer.title, price: offer.price, qty: line.qty, compareAt: offer.compareAt, image: offer.image } : null;
        })
        .filter((line): line is { offerId: string; title: string; price: number; qty: number; compareAt: number; image: string } => Boolean(line));
      if (!lines.length) return null;
      const total = Math.round(lines.reduce((sum, line) => sum + line.price * line.qty, 0) * 100) / 100;
      const savings = Math.round(lines.reduce((sum, line) => sum + (line.compareAt - line.price) * line.qty, 0) * 100) / 100;
      const highest = state.bookings.reduce((max, entry) => {
        const match = /(\d+)$/.exec(entry.code);
        return Math.max(max, match ? Number(match[1]) : 0);
      }, 2100);
      const code = `LAB-${highest + 1}`;
      const booking: Booking = {
        id: `bk-${Date.now()}`,
        code,
        lines: lines.map(({ offerId, title, price, qty, image }) => ({ offerId, title, price, qty, image })),
        total,
        savings,
        mode: input.mode,
        date: input.date || todayISO(),
        time: input.time,
        name: input.name.trim(),
        phone: input.phone.trim(),
        note: input.note?.trim() || undefined,
        status: "New",
        source: input.source ?? "Site",
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, bookings: [booking, ...prev.bookings], cart: [] }));
      return booking;
    },
    [state.offers, state.bookings],
  );

  const updateBookingStatus = useCallback((id: string, status: BookingStatus) => {
    setState((prev) => ({ ...prev, bookings: prev.bookings.map((entry) => (entry.id === id ? { ...entry, status } : entry)) }));
  }, []);

  const removeBooking = useCallback((id: string) => {
    setState((prev) => ({ ...prev, bookings: prev.bookings.filter((entry) => entry.id !== id) }));
  }, []);

  const addReservation = useCallback((input: ReservationInput): Reservation => {
    const reservation: Reservation = {
      id: `rsv-${Date.now()}`,
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email?.trim() || undefined,
      date: input.date || todayISO(),
      time: input.time,
      guests: input.guests,
      seating: input.seating,
      occasion: input.occasion?.trim() || undefined,
      note: input.note?.trim() || undefined,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, reservations: [reservation, ...prev.reservations] }));
    return reservation;
  }, []);

  const updateReservationStatus = useCallback((id: string, status: ReservationStatus) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((entry) => (entry.id === id ? { ...entry, status } : entry)),
    }));
  }, []);

  const removeReservation = useCallback((id: string) => {
    setState((prev) => ({ ...prev, reservations: prev.reservations.filter((entry) => entry.id !== id) }));
  }, []);

  const saveOffer = useCallback((offer: Offer) => {
    setState((prev) => {
      const exists = prev.offers.some((entry) => entry.id === offer.id);
      return { ...prev, offers: exists ? prev.offers.map((entry) => (entry.id === offer.id ? offer : entry)) : [offer, ...prev.offers] };
    });
  }, []);

  const removeOffer = useCallback((id: string) => {
    setState((prev) => ({ ...prev, offers: prev.offers.filter((entry) => entry.id !== id), cart: prev.cart.filter((line) => line.offerId !== id) }));
  }, []);

  const toggleOffer = useCallback((id: string, active: boolean) => {
    setState((prev) => ({ ...prev, offers: prev.offers.map((entry) => (entry.id === id ? { ...entry, active } : entry)) }));
  }, []);

  const addMenuItem = useCallback((item: MenuItem) => {
    setState((prev) => ({ ...prev, menu: [item, ...prev.menu.filter((entry) => entry.id !== item.id)] }));
  }, []);

  const updateMenuItem = useCallback((id: string, patch: Partial<MenuItem>) => {
    setState((prev) => ({ ...prev, menu: prev.menu.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)) }));
  }, []);

  const removeMenuItem = useCallback((id: string) => {
    setState((prev) => ({ ...prev, menu: prev.menu.filter((entry) => entry.id !== id) }));
  }, []);

  const saveReview = useCallback((review: SiteReview) => {
    setState((prev) => {
      const exists = prev.reviews.some((entry) => entry.id === review.id);
      return { ...prev, reviews: exists ? prev.reviews.map((entry) => (entry.id === review.id ? review : entry)) : [...prev.reviews, review] };
    });
  }, []);

  const removeReview = useCallback((id: string) => {
    setState((prev) => ({ ...prev, reviews: prev.reviews.filter((entry) => entry.id !== id) }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = makeSeedState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      hydrated,
      cartCount,
      cartLines,
      cartTotal,
      cartSavings,
      addToCart,
      setQty,
      clearCart,
      addBooking,
      updateBookingStatus,
      removeBooking,
      addReservation,
      updateReservationStatus,
      removeReservation,
      saveOffer,
      removeOffer,
      toggleOffer,
      addMenuItem,
      updateMenuItem,
      removeMenuItem,
      saveReview,
      removeReview,
      updateSettings,
      resetDemo,
      toast,
      notify,
      dismissToast,
    }),
    [
      state,
      hydrated,
      cartCount,
      cartLines,
      cartTotal,
      cartSavings,
      addToCart,
      setQty,
      clearCart,
      addBooking,
      updateBookingStatus,
      removeBooking,
      addReservation,
      updateReservationStatus,
      removeReservation,
      saveOffer,
      removeOffer,
      toggleOffer,
      addMenuItem,
      updateMenuItem,
      removeMenuItem,
      saveReview,
      removeReview,
      updateSettings,
      resetDemo,
      toast,
      notify,
      dismissToast,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useLab(): StoreValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useLab must be used inside StoreProvider");
  return context;
}

/** Builds a WhatsApp message for one offer or for a whole booking. */
export function offerWhatsApp(offer: Offer, mode: BookingMode = "Pickup"): string {
  return waLink(
    `Hi The Coffee Lab! I'd like to book "${offer.title}" (${offer.price.toFixed(2)} USD) for ${mode}. Can you confirm a time?`,
  );
}

export function bookingWhatsApp(booking: Booking, whatsapp: string): string {
  const items = booking.lines.map((line) => `${line.qty} × ${line.title}`).join(", ");
  return waLink(
    `Hi The Coffee Lab! I booked ${booking.code} on the website.\n${items}\nMode: ${booking.mode}\nWhen: ${booking.date} at ${booking.time}\nName: ${booking.name}\nTotal: $${booking.total.toFixed(2)}`,
    whatsapp,
  );
}
