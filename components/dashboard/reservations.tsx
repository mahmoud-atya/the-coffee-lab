"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge, DashHead, Modal } from "@/components/dashboard/ui";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useLab } from "@/components/store-provider";
import { OCCASIONS, RESERVE_SLOTS, SEATING_OPTIONS, formatDayShort, timeLabel, todayISO, waLink } from "@/lib/site";
import type { ReservationStatus } from "@/lib/types";

export function ReservationsAdmin() {
  const { state, hydrated, addReservation, updateReservationStatus, removeReservation, notify } = useLab();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    date: "",
    time: "12:00",
    guests: 2,
    seating: SEATING_OPTIONS[0],
    occasion: OCCASIONS[0],
    note: "",
  });

  const rows = useMemo(() => [...state.reservations].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), [state.reservations]);

  function openNew() {
    setForm({ name: "", phone: "", email: "", date: todayISO(), time: "12:00", guests: 2, seating: SEATING_OPTIONS[0], occasion: OCCASIONS[0], note: "" });
    setError("");
    setOpen(true);
  }

  function submit() {
    if (form.name.trim().length < 2) {
      setError("Add the guest's name.");
      return;
    }
    if (form.phone.replace(/[^\d]/g, "").length < 7) {
      setError("Add a phone number.");
      return;
    }
    if (!form.date) {
      setError("Pick a date.");
      return;
    }
    const created = addReservation({ ...form, guests: Math.max(1, Math.min(12, Number(form.guests) || 1)) });
    setOpen(false);
    notify("Table added", `${created.name} · ${formatDayShort(created.date)} · ${timeLabel(created.time)}`);
  }

  function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete the reservation for ${name}?`)) return;
    removeReservation(id);
    notify("Reservation deleted", name);
  }

  if (!hydrated) return <DashHead title="Table reservations" sub="Loading reservations…" />;

  return (
    <>
      <DashHead
        title="Table reservations"
        sub="Reservations requested from the website. Confirm them, mark guests as seated, or add a phone booking yourself."
        actions={
          <button type="button" className="d-btn d-btn-blue" onClick={openNew}>
            <Plus className="h-4 w-4" /> Add table booking
          </button>
        }
      />

      <div className="dash-card">
        <div className="dash-table-wrap">
          <table className="dash-table" style={{ minWidth: 900 }}>
            <thead>
              <tr>
                <th>Ref</th>
                <th>Guest</th>
                <th>Day &amp; time</th>
                <th>Party</th>
                <th>Seating</th>
                <th>Occasion</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((reservation) => (
                <tr key={reservation.id}>
                  <td className="strong">{reservation.id.replace("rsv-", "RSV-")}</td>
                  <td>
                    {reservation.name}
                    <div className="muted">{reservation.phone}</div>
                    {reservation.note && <div className="muted" style={{ color: "#a86a10" }}>Note: {reservation.note}</div>}
                  </td>
                  <td>
                    {formatDayShort(reservation.date)}
                    <div className="muted">{timeLabel(reservation.time)}</div>
                  </td>
                  <td>
                    <Badge tone="amber">{reservation.guests}</Badge>
                  </td>
                  <td>{reservation.seating}</td>
                  <td>{reservation.occasion || "—"}</td>
                  <td>
                    <select
                      className="dash-select"
                      value={reservation.status}
                      aria-label={`Status for ${reservation.name}`}
                      onChange={(event) => {
                        const next = event.target.value as ReservationStatus;
                        updateReservationStatus(reservation.id, next);
                        notify("Reservation updated", `${reservation.name} → ${next}`);
                      }}
                    >
                      {["Pending", "Confirmed", "Seated", "Cancelled"].map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div className="d-actions">
                      <a
                        href={waLink(
                          `Hi ${reservation.name}! This is The Coffee Lab. Your table for ${reservation.guests} on ${formatDayShort(reservation.date)} at ${timeLabel(reservation.time)} is ${reservation.status === "Confirmed" ? "confirmed" : "being confirmed"}. See you on 31st Ave!`,
                          state.settings.whatsapp,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="d-ico-btn"
                        aria-label={`Message ${reservation.name} on WhatsApp`}
                        title="Message guest on WhatsApp"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                      </a>
                      <button type="button" className="d-ico-btn is-danger" onClick={() => handleDelete(reservation.id, reservation.name)} aria-label={`Delete reservation for ${reservation.name}`} title="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add table booking"
        subtitle="For phone and walk-in requests taken at the counter."
        footer={
          <>
            <button type="button" className="d-btn d-btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="button" className="d-btn d-btn-blue" onClick={submit}>
              Add reservation
            </button>
          </>
        }
      >
        <div className="d-form-grid">
          <div className="d-field">
            <label htmlFor="rv-name">Guest name</label>
            <input id="rv-name" className="d-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Full name" />
          </div>
          <div className="d-field">
            <label htmlFor="rv-phone">Phone</label>
            <input id="rv-phone" className="d-input" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+1 (718) 555-0100" />
          </div>
          <div className="d-field">
            <label htmlFor="rv-date">Date</label>
            <input id="rv-date" type="date" className="d-input" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
          </div>
          <div className="d-field">
            <label htmlFor="rv-time">Time</label>
            <select id="rv-time" className="d-input" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })}>
              {RESERVE_SLOTS.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label htmlFor="rv-guests">Party size</label>
            <input id="rv-guests" type="number" min="1" max="12" className="d-input" value={form.guests} onChange={(event) => setForm({ ...form, guests: Number(event.target.value) })} />
          </div>
          <div className="d-field">
            <label htmlFor="rv-seat">Seating</label>
            <select id="rv-seat" className="d-input" value={form.seating} onChange={(event) => setForm({ ...form, seating: event.target.value })}>
              {SEATING_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label htmlFor="rv-occ">Occasion</label>
            <select id="rv-occ" className="d-input" value={form.occasion} onChange={(event) => setForm({ ...form, occasion: event.target.value })}>
              {OCCASIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label htmlFor="rv-note">Note (optional)</label>
            <input id="rv-note" className="d-input" value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="High chair, allergies…" />
          </div>
        </div>
        {error && (
          <p style={{ background: "var(--d-red-soft)", color: "#a83622", borderRadius: 10, padding: "9px 12px", fontSize: 12.5, marginTop: 12 }} role="alert">
            {error}
          </p>
        )}
      </Modal>
    </>
  );
}
