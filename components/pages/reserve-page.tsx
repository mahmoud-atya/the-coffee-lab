"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Info, MapPin, Minus, Plus } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useLab } from "@/components/store-provider";
import {
  LAB,
  OCCASIONS,
  RESERVE_SLOTS,
  SEATING_OPTIONS,
  buildDayChips,
  formatDayLong,
  labOpenState,
  timeLabel,
  todayISO,
  waLink,
} from "@/lib/site";
import type { Reservation } from "@/lib/types";

const SEATS_PER_SLOT = 12;

export function ReservePage() {
  const { state, addReservation, notify } = useLab();
  const [days, setDays] = useState<{ iso: string; weekday: string; day: string; month: string; full: string }[]>([]);
  const [nowMinutes, setNowMinutes] = useState<number | null>(null);
  const [today, setToday] = useState("");
  const [openInfo, setOpenInfo] = useState({ open: true, label: "Open daily · 6 AM – 9 PM", short: "Open daily" });

  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [seating, setSeating] = useState(SEATING_OPTIONS[0]);
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<Reservation | null>(null);
  const [code, setCode] = useState("");

  useEffect(() => {
    const chips = buildDayChips(14);
    setDays(chips);
    const iso = todayISO();
    setToday(iso);
    setDate((prev) => prev || chips[0].iso);
    setOpenInfo(labOpenState());
    try {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      const h = Number(parts.find((part) => part.type === "hour")?.value ?? "12");
      const m = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
      setNowMinutes((h % 24) * 60 + m);
    } catch {
      const d = new Date();
      setNowMinutes(d.getHours() * 60 + d.getMinutes());
    }
  }, []);

  const usage = useMemo(() => {
    const map = new Map<string, number>();
    for (const reservation of state.reservations) {
      if (reservation.status === "Cancelled" || reservation.date !== date) continue;
      map.set(reservation.time, (map.get(reservation.time) || 0) + reservation.guests);
    }
    return map;
  }, [state.reservations, date]);

  function slotState(value: string): { disabled: boolean; label: string } {
    const [h, m] = value.split(":").map(Number);
    const minutes = h * 60 + m;
    const remaining = SEATS_PER_SLOT - (usage.get(value) || 0);
    if (date === today && nowMinutes !== null && minutes < nowMinutes + 30) {
      return { disabled: true, label: "past" };
    }
    if (remaining < guests) return { disabled: true, label: remaining <= 0 ? "full" : `${remaining} left` };
    if (remaining <= 3) return { disabled: false, label: "few left" };
    return { disabled: false, label: "" };
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!state.settings.acceptingBookings) {
      setError("Table reservations are paused for a moment. Please message us on WhatsApp and we will sort it out.");
      return;
    }
    if (!date) {
      setError("Choose a day for your table.");
      return;
    }
    if (!time) {
      setError("Choose a time slot for your table.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Please add the name for the reservation.");
      return;
    }
    if (phone.replace(/[^\d]/g, "").length < 7) {
      setError("Please add a phone number so we can confirm your table.");
      return;
    }
    const created = addReservation({ name, phone, email, date, time, guests, seating, occasion, note });
    const nextCode = `RSV-${2090 + state.reservations.length}`;
    setCode(nextCode);
    setDone(created);
    setError("");
    notify("Table requested", `${nextCode} · ${formatDayLong(date)} · ${timeLabel(time)} · party of ${guests}`);
    window.setTimeout(() => {
      document.getElementById("reserve-done")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }

  function reset() {
    setDone(null);
    setCode("");
    setGuests(2);
    setDate(days[0]?.iso || "");
    setTime("");
    setSeating(SEATING_OPTIONS[0]);
    setOccasion(OCCASIONS[0]);
    setName("");
    setPhone("");
    setEmail("");
    setNote("");
    setError("");
  }

  const dayFull = date ? formatDayLong(date) : "Pick a day";
  const timeFull = time ? timeLabel(time) : "Pick a time";
  const waText = done
    ? waLink(
        `Hi The Coffee Lab! I requested a table on the website.\nRef: ${code}\nName: ${done.name}\nDay: ${formatDayLong(done.date)} at ${timeLabel(done.time)}\nParty: ${done.guests}\nSeating: ${done.seating}\nOccasion: ${done.occasion || "—"}`,
        state.settings.whatsapp,
      )
    : waLink("Hi The Coffee Lab! I'd like to reserve a table.", state.settings.whatsapp);

  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="phero-top" data-hero-fade>
            <span className="kicker">Reserve a table</span>
            <span className="pill">
              <span className={`dot-live ${openInfo.open ? "" : "is-closed"}`} /> {openInfo.label}
            </span>
          </div>
          <h1>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span style={{ display: "block" }}>Save your seat.</span>
            </span>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span className="outline" style={{ display: "block" }}>
                At the corner.
              </span>
            </span>
          </h1>
          <div className="phero-row" data-hero-fade>
            <p>
              Window seats, indoor tables, corner booths and the bar counter. Pick a day and a time — we hold tables for 15
              minutes, so arrive close to your slot. Walk-ins are always welcome when we have room.
            </p>
            <div className="phero-strip">
              <span className="pill">Party of 1–12</span>
              <span className="pill">Half-hour slots</span>
              <span className="pill">WhatsApp confirmation</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-tight" id="book">
        <div className="wrap">
          {done ? (
            <div id="reserve-done" className="rgrid" style={{ paddingTop: 8 }}>
              <div className="success-card" data-reveal>
                <span className="success-code">Table request received · {done.status}</span>
                <h3>Your table is requested.</h3>
                <div className="success-ref">
                  {code}
                  <span className="pill pill-dark" style={{ height: 24, padding: "0 9px", fontSize: 8.5 }}>
                    {done.seating}
                  </span>
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: "var(--color-muted)" }}>
                  We confirm tables by phone or WhatsApp. Give your reference at the door. If you are running late, message us
                  — we hold the table for 15 minutes.
                </p>
                <div className="success-meta">
                  <div>
                    <span>Day</span>
                    {formatDayLong(done.date)}
                  </div>
                  <div>
                    <span>Time</span>
                    {timeLabel(done.time)}
                  </div>
                  <div>
                    <span>Party</span>
                    {done.guests} {done.guests === 1 ? "guest" : "guests"}
                  </div>
                  <div>
                    <span>Seating</span>
                    {done.seating}
                  </div>
                  <div>
                    <span>Occasion</span>
                    {done.occasion || "Just coffee"}
                  </div>
                  <div>
                    <span>Name</span>
                    {done.name}
                  </div>
                  {done.note && (
                    <div style={{ gridColumn: "1 / -1" }}>
                      <span>Note</span>
                      {done.note}
                    </div>
                  )}
                </div>
                <div className="success-actions">
                  <a href={waText} target="_blank" rel="noreferrer" className="btn btn-ink btn-sm">
                    <WhatsAppIcon className="h-4 w-4" /> Confirm on WhatsApp
                  </a>
                  <Link href="/offers" className="btn btn-line btn-sm">
                    Add an offer to your visit
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button type="button" className="btn btn-line btn-sm" onClick={reset}>
                    Book another table
                  </button>
                </div>
              </div>

              <aside className="summary-card">
                <span className="kicker">Good to know</span>
                <h3>Table for {done.guests}</h3>
                <div className="summary-rows">
                  <div>
                    <span>When</span>
                    <span>
                      {formatDayLong(done.date)} · {timeLabel(done.time)}
                    </span>
                  </div>
                  <div>
                    <span>Where</span>
                    <span>{LAB.address}</span>
                  </div>
                  <div>
                    <span>Seating</span>
                    <span>{done.seating}</span>
                  </div>
                </div>
                <p className="small">
                  Large group (7+)? Send the reference on WhatsApp and we will block the long table for you. Brunch is served
                  all day, so you will not miss the kitchen.
                </p>
                <div className="summary-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/lab/cafe-window-wall.webp" alt="Window tables at The Coffee Lab" />
                </div>
              </aside>
            </div>
          ) : (
            <form className="rgrid" onSubmit={submit} noValidate>
              <div>
                {/* 01 party */}
                <div className="rcard">
                  <div className="rcard-step">
                    <span>01 · Party size</span>
                    <i />
                  </div>
                  <h2>How many seats?</h2>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                    <div className="stepper" style={{ height: 46 }}>
                      <button type="button" onClick={() => setGuests((value) => Math.max(1, value - 1))} aria-label="Fewer guests">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span style={{ minWidth: 36, fontSize: 15 }}>{guests}</span>
                      <button type="button" onClick={() => setGuests((value) => Math.min(12, value + 1))} aria-label="More guests">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="chips">
                      {[1, 2, 3, 4, 6, 8].map((value) => (
                        <button key={value} type="button" className={`chip ${guests === value ? "is-active" : ""}`} style={{ height: 36, padding: "0 13px" }} onClick={() => setGuests(value)}>
                          {value}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--color-muted)", lineHeight: 1.55 }}>
                    Parties over 12? Call <a href={LAB.phoneHref} style={{ textDecoration: "underline" }}>{LAB.phone}</a> or message us on WhatsApp and we will arrange the long table.
                  </p>
                </div>

                {/* 02 day & time */}
                <div className="rcard">
                  <div className="rcard-step">
                    <span>02 · Day &amp; time</span>
                    <i />
                  </div>
                  <h2>When should we hold it?</h2>
                  <div className="day-chips" style={{ marginBottom: 18 }}>
                    {days.map((day) => (
                      <button
                        key={day.iso}
                        type="button"
                        className={`day-chip ${date === day.iso ? "is-active" : ""}`}
                        onClick={() => {
                          setDate(day.iso);
                          setTime("");
                        }}
                        aria-pressed={date === day.iso}
                      >
                        <small>{day.weekday}</small>
                        <strong>{day.day}</strong>
                        <span>{day.month}</span>
                      </button>
                    ))}
                  </div>
                  {days.length === 0 ? (
                    <p style={{ fontSize: 13, color: "var(--color-muted)" }}>Loading available days…</p>
                  ) : (
                    <div className="slot-grid">
                      {RESERVE_SLOTS.map((slot) => {
                        const info = slotState(slot.value);
                        return (
                          <button
                            key={slot.value}
                            type="button"
                            className={`slot ${time === slot.value ? "is-active" : ""}`}
                            disabled={info.disabled}
                            onClick={() => setTime(slot.value)}
                            aria-pressed={time === slot.value}
                            aria-label={`${slot.label}${info.label ? ` · ${info.label}` : ""}`}
                          >
                            {slot.label}
                            {info.label && <small>{info.label}</small>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--color-muted)", lineHeight: 1.55 }}>
                    Each slot has {SEATS_PER_SLOT} seats. Greyed-out times are full or already past.
                  </p>
                </div>

                {/* 03 seating */}
                <div className="rcard">
                  <div className="rcard-step">
                    <span>03 · Seating &amp; occasion</span>
                    <i />
                  </div>
                  <h2>Where would you like to sit?</h2>
                  <div className="seat-grid">
                    {SEATING_OPTIONS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={`seat-opt ${seating === option ? "is-active" : ""}`}
                        onClick={() => setSeating(option)}
                        aria-pressed={seating === option}
                      >
                        {option}
                        <small>
                          {option === "Window" ? "Best light" : option === "Indoor table" ? "Room for 2–6" : option === "Corner booth" ? "Groups" : "Quick coffee"}
                        </small>
                      </button>
                    ))}
                  </div>
                  <div style={{ marginTop: 18 }}>
                    <span className="field-label">Occasion</span>
                    <div className="chips" style={{ marginTop: 8 }}>
                      {OCCASIONS.map((option) => (
                        <button key={option} type="button" className={`chip ${occasion === option ? "is-active" : ""}`} style={{ height: 36, padding: "0 13px" }} onClick={() => setOccasion(option)}>
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 04 details */}
                <div className="rcard">
                  <div className="rcard-step">
                    <span>04 · Your details</span>
                    <i />
                  </div>
                  <h2>Who is the table for?</h2>
                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="res-name">Name</label>
                      <input id="res-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" autoComplete="name" required />
                    </div>
                    <div className="field">
                      <label htmlFor="res-phone">Phone</label>
                      <input id="res-phone" className="input" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+1 (718) 555-0100" inputMode="tel" autoComplete="tel" required />
                    </div>
                    <div className="field">
                      <label htmlFor="res-email">Email (optional)</label>
                      <input id="res-email" type="email" className="input" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@email.com" autoComplete="email" />
                    </div>
                    <div className="field">
                      <label htmlFor="res-note">Anything we should know?</label>
                      <input id="res-note" className="input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="High chair, allergies, surprise…" />
                    </div>
                  </div>
                  {error && (
                    <p className="error-box" style={{ marginTop: 14 }} role="alert">
                      {error}
                    </p>
                  )}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18, alignItems: "center" }}>
                    <button type="submit" className="btn btn-ink">
                      <CalendarCheck className="h-4 w-4" /> Request this table
                      <span className="btn-ico">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </button>
                    <span style={{ fontSize: 12, color: "var(--color-muted)" }}>No card needed · free to book</span>
                  </div>
                </div>
              </div>

              <aside className="summary-card" aria-label="Reservation summary">
                <span className="kicker">Your table</span>
                <h3>
                  {guests} {guests === 1 ? "seat" : "seats"}
                  <br />
                  at the lab
                </h3>
                <div className="summary-rows">
                  <div>
                    <span>Day</span>
                    <span>{dayFull}</span>
                  </div>
                  <div>
                    <span>Time</span>
                    <span>{timeFull}</span>
                  </div>
                  <div>
                    <span>Seating</span>
                    <span>{seating}</span>
                  </div>
                  <div>
                    <span>Occasion</span>
                    <span>{occasion}</span>
                  </div>
                  <div>
                    <span>Status</span>
                    <span>Pending confirmation</span>
                  </div>
                </div>
                <p className="small">
                  <Info className="mr-1 inline h-3.5 w-3.5" /> Tables are held for 15 minutes. Walk-ins are welcome whenever we
                  have space.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
                  <a href={waText} target="_blank" rel="noreferrer" className="btn btn-white btn-sm">
                    <WhatsAppIcon className="h-4 w-4" /> Book on WhatsApp
                  </a>
                  <a href={LAB.directions} target="_blank" rel="noreferrer" className="btn btn-white-line btn-sm">
                    <MapPin className="h-4 w-4" /> Directions
                  </a>
                </div>
                <div className="summary-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/lab/cafe-corner.webp" alt="Corner tables inside The Coffee Lab" />
                </div>
              </aside>
            </form>
          )}
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 20 }}>
        <div className="info-grid" data-stagger>
          <div className="info-card" data-stagger-item>
            <span className="kicker">01 · Walk-ins</span>
            <h3>Just turn up</h3>
            <p>Most of the room is kept for walk-ins. A reservation simply makes sure the seat you want is waiting for you.</p>
          </div>
          <div className="info-card" data-stagger-item>
            <span className="kicker">02 · Going late?</span>
            <h3>Tell us early</h3>
            <p>
              Message us on WhatsApp at {LAB.phone}. We hold every table for 15 minutes, then release it to the room.
            </p>
          </div>
          <div className="info-card" data-stagger-item>
            <span className="kicker">03 · Getting here</span>
            <h3>Find the corner</h3>
            <p>
              {LAB.address}. Two blocks from the 30th Avenue N/W station. Street parking around 31st Ave and Broadway.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
