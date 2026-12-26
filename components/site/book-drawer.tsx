"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Clock, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { bookingWhatsApp, useLab } from "@/components/store-provider";
import { BOOKING_SLOTS, buildDayChips, formatDayLong, formatDayShort, money, timeLabel, waLink } from "@/lib/site";
import type { Booking, BookingMode } from "@/lib/types";

type Step = "bag" | "details" | "done";

export function BookDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cartLines, cartTotal, cartSavings, setQty, addBooking, clearCart, notify, state } = useLab();
  const settings = state.settings;
  const [step, setStep] = useState<Step>("bag");
  const [mode, setMode] = useState<BookingMode>("Pickup");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);

  const days = useMemo(() => buildDayChips(7), []);

  useEffect(() => {
    if (open) {
      setError("");
      if (!date) setDate(days[0].iso);
    }
  }, [open, date, days]);

  useEffect(() => {
    const root = document.documentElement;
    if (open) root.style.overflow = "hidden";
    else root.style.overflow = "";
    return () => {
      root.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleClose() {
    onClose();
    if (step === "done") {
      setStep("bag");
      setBooking(null);
      setNote("");
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!settings.acceptingBookings) {
      setError("Online booking is paused for a moment. Please message us on WhatsApp and we will sort it right away.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Please add your name so we can call your order at the bar.");
      return;
    }
    if (phone.replace(/[^\d]/g, "").length < 7) {
      setError("Please add a phone number in case we need to reach you about your booking.");
      return;
    }
    if (!date || !time) {
      setError("Pick a day and a time for your booking.");
      return;
    }
    const created = addBooking({
      lines: cartLines.map((entry) => ({ offerId: entry.offer.id, qty: entry.qty })),
      mode,
      date,
      time,
      name,
      phone,
      note,
    });
    if (!created) {
      setError("Your bag is empty. Add an offer first.");
      return;
    }
    setError("");
    setBooking(created);
    setStep("done");
    notify("Offer booked", `${created.code} · ${created.mode} · ${formatDayShort(created.date)}, ${timeLabel(created.time)}`);
  }

  function reset() {
    setStep("bag");
    setBooking(null);
    setNote("");
    setError("");
  }

  const waText = booking ? bookingWhatsApp(booking, settings.whatsapp) : waLink("Hi The Coffee Lab!", settings.whatsapp);

  return (
    <>
      <div className={`drawer-back ${open ? "block" : "hidden"}`} onClick={handleClose} aria-hidden="true" />
      <aside className={`drawer ${open ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Book an offer" aria-hidden={!open}>
        <div className="drawer-head">
          <h2>{step === "done" ? "Booking confirmed" : step === "details" ? "Pickup or dine-in" : "Your offer bag"}</h2>
          <button type="button" className="icon-btn" onClick={handleClose} aria-label="Close offer bag">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="drawer-body">
          {step === "done" && booking ? (
            <SuccessCard booking={booking} waText={waText} />
          ) : step === "details" ? (
            <form id="bag-details-form" onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <span className="field-label">How will you have it?</span>
                <div className="seg" style={{ marginTop: 8 }}>
                  <button type="button" className={mode === "Pickup" ? "is-active" : ""} onClick={() => setMode("Pickup")}>
                    <ShoppingBag className="h-4 w-4" /> Pickup
                  </button>
                  <button type="button" className={mode === "Dine-in" ? "is-active" : ""} onClick={() => setMode("Dine-in")}>
                    <Clock className="h-4 w-4" /> Dine-in
                  </button>
                </div>
                <p style={{ marginTop: 8, fontSize: 12.5, color: "var(--color-muted)", lineHeight: 1.5 }}>
                  {mode === "Pickup"
                    ? "Collect at the bar at your time. We hold pickup orders for 30 minutes."
                    : "Give your code at the counter and we bring the offer to your table. Tables are held for 15 minutes."}
                </p>
              </div>

              <div>
                <span className="field-label">Day</span>
                <div className="day-chips" style={{ marginTop: 8 }}>
                  {days.map((day) => (
                    <button key={day.iso} type="button" className={`day-chip ${date === day.iso ? "is-active" : ""}`} onClick={() => setDate(day.iso)}>
                      <small>{day.weekday}</small>
                      <strong>{day.day}</strong>
                      <span>{day.month}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="bag-time">Time</label>
                  <select id="bag-time" className="select" value={time} onChange={(event) => setTime(event.target.value)}>
                    {BOOKING_SLOTS.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="bag-name">Name</label>
                  <input id="bag-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" required />
                </div>
                <div className="field">
                  <label htmlFor="bag-phone">Phone</label>
                  <input id="bag-phone" className="input" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+1 (718) 555-0100" inputMode="tel" autoComplete="tel" required />
                </div>
                <div className="field">
                  <label htmlFor="bag-note">Note (optional)</label>
                  <input id="bag-note" className="input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Oat milk, no nuts, birthday…" />
                </div>
              </div>

              {error && <p className="error-box">{error}</p>}
            </form>
          ) : cartLines.length === 0 ? (
            <div style={{ textAlign: "center", padding: "46px 10px" }}>
              <span className="pill" style={{ marginBottom: 18 }}>
                <ShoppingBag className="h-3.5 w-3.5" /> Empty bag
              </span>
              <h3 className="display" style={{ fontSize: 34, margin: "8px 0 10px" }}>
                Pick an offer first
              </h3>
              <p style={{ fontSize: 14, color: "var(--color-muted)", lineHeight: 1.6, maxWidth: 300, margin: "0 auto 22px" }}>
                Choose an offer, book it, then pick it up at the bar or sit in with it.
              </p>
              <Link href="/offers" className="btn btn-ink" onClick={onClose}>
                See the offers
                <span className="btn-ico">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          ) : (
            <>
              {cartLines.map(({ offer, qty }) => (
                <div className="bag-line" key={offer.id}>
                  <span className="media media-static">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={offer.image} alt={offer.title} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4>{offer.title}</h4>
                    <small>
                      {money(offer.price)} each · save {money(offer.compareAt - offer.price)}
                    </small>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
                      <div className="stepper">
                        <button type="button" onClick={() => setQty(offer.id, qty - 1)} aria-label={`Remove one ${offer.title}`}>
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span>{qty}</span>
                        <button type="button" onClick={() => setQty(offer.id, qty + 1)} aria-label={`Add one ${offer.title}`}>
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <strong style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>{money(offer.price * qty)}</strong>
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  reset();
                }}
                style={{ marginTop: 14, fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--color-muted)", textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                Clear bag
              </button>
              <div style={{ marginTop: 20, border: "1px solid var(--color-line)", background: "#fff", borderRadius: 4, padding: "14px 16px", display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span className="step-num">HOW IT WORKS</span>
                <p style={{ fontSize: 12.5, lineHeight: 1.55, color: "var(--color-muted)" }}>
                  Book the offer → choose <strong>Pickup</strong> or <strong>Dine-in</strong> → pay at the counter when you arrive and give your booking code.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="drawer-foot">
          {step === "done" && booking ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Link href="/reserve" className="btn btn-ink btn-block" onClick={handleClose}>
                Add a table reservation
                <span className="btn-ico">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <button type="button" className="btn btn-line btn-block" onClick={handleClose}>
                Keep browsing
              </button>
            </div>
          ) : step === "details" ? (
            <>
              <div className="bag-totals">
                <div className="bag-total-row strong">
                  <span>Total</span>
                  <span>{money(cartTotal)}</span>
                </div>
                {cartSavings > 0 && <div className="bag-total-row">You save {money(cartSavings)} with offers · pay at the counter</div>}
              </div>
              {error && <p className="error-box" style={{ marginBottom: 10 }}>{error}</p>}
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" className="btn btn-line" style={{ padding: "0 18px" }} onClick={() => setStep("bag")} aria-label="Back to bag">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button type="submit" form="bag-details-form" className="btn btn-ink" style={{ flex: 1 }}>
                  Confirm booking · {money(cartTotal)}
                  <span className="btn-ico">
                    <Check className="h-4 w-4" strokeWidth={2.4} />
                  </span>
                </button>
              </div>
            </>
          ) : cartLines.length > 0 ? (
            <>
              <div className="bag-totals">
                <div className="bag-total-row">
                  <span>Subtotal</span>
                  <span>{money(cartTotal)}</span>
                </div>
                {cartSavings > 0 && (
                  <div className="bag-total-row">
                    <span>Offer savings</span>
                    <span>−{money(cartSavings)}</span>
                  </div>
                )}
                <div className="bag-total-row strong">
                  <span>Total</span>
                  <span>{money(cartTotal)}</span>
                </div>
              </div>
              <button type="button" className="btn btn-ink btn-block" onClick={() => { setError(""); setStep("details"); }}>
                Choose pickup or dine-in
                <span className="btn-ico">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            </>
          ) : null}
        </div>
      </aside>
    </>
  );
}

function SuccessCard({ booking, waText }: { booking: Booking; waText: string }) {
  return (
    <div className="success-card">
      <span className="success-code">Booking reference</span>
      <h3>Your offer is booked</h3>
      <div className="success-ref">
        {booking.code}
        <span className="pill pill-dark" style={{ height: 24, padding: "0 9px", fontSize: 8.5 }}>
          {booking.mode}
        </span>
      </div>
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--color-muted)" }}>
        {booking.mode === "Pickup"
          ? "Come to the bar at your time, give your code and collect your offer. We hold pickup orders for 30 minutes."
          : "Come in at your time and give your code at the counter. Your table is held for 15 minutes."}
      </p>
      <div className="success-meta">
        <div>
          <span>When</span>
          {formatDayLong(booking.date)}
          <br />
          {timeLabel(booking.time)}
        </div>
        <div>
          <span>Name</span>
          {booking.name}
          <br />
          {booking.phone}
        </div>
        <div className="full" style={{ gridColumn: "1 / -1" }}>
          <span>Your offer</span>
          {booking.lines.map((line) => `${line.qty} × ${line.title}`).join(" · ")}
        </div>
        <div>
          <span>Total at the counter</span>
          <strong>{money(booking.total)}</strong>
        </div>
        {booking.savings > 0 && (
          <div>
            <span>You saved</span>
            <strong>{money(booking.savings)}</strong>
          </div>
        )}
      </div>
      <div className="success-actions">
        <a href={waText} target="_blank" rel="noreferrer" className="btn btn-ink btn-sm">
          <WhatsAppIcon className="h-4 w-4" /> Send to WhatsApp
        </a>
        <Link href="/menu" className="btn btn-line btn-sm">
          Browse the menu
        </Link>
      </div>
    </div>
  );
}
