"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge, DashHead } from "@/components/dashboard/ui";
import { WhatsAppIcon } from "@/components/ui/icons";
import { bookingWhatsApp, useLab } from "@/components/store-provider";
import { formatDayShort, money, timeLabel } from "@/lib/site";
import type { BookingStatus } from "@/lib/types";

const STATUSES: (BookingStatus | "All")[] = ["All", "New", "Accepted", "Ready", "Completed", "Cancelled"];

export function BookingsAdmin() {
  const { state, hydrated, updateBookingStatus, notify } = useLab();
  const [status, setStatus] = useState<BookingStatus | "All">("All");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.bookings
      .filter((booking) => status === "All" || booking.status === status)
      .filter((booking) => !q || booking.code.toLowerCase().includes(q) || booking.name.toLowerCase().includes(q) || booking.phone.toLowerCase().includes(q))
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  }, [state.bookings, status, query]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: state.bookings.length };
    for (const booking of state.bookings) map[booking.status] = (map[booking.status] || 0) + 1;
    return map;
  }, [state.bookings]);

  if (!hydrated) return <DashHead title="Offer bookings" sub="Loading bookings…" />;

  return (
    <>
      <DashHead
        title="Offer bookings"
        sub="Every offer guests booked on the website. Move each one along as it is prepared and collected — or message the guest on WhatsApp."
      />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div className="chips">
          {STATUSES.map((value) => (
            <button key={value} type="button" className={`d-btn d-btn-sm ${status === value ? "d-btn-primary" : "d-btn-ghost"}`} style={{ borderRadius: 999 }} onClick={() => setStatus(value)}>
              {value} <span style={{ opacity: 0.6 }}>{counts[value] || 0}</span>
            </button>
          ))}
        </div>
        <div style={{ position: "relative", flex: "1 1 220px", maxWidth: 300 }}>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" style={{ color: "var(--d-muted)" }} aria-hidden="true" />
          <input className="d-input" style={{ paddingLeft: 34, height: 38, borderRadius: 999 }} placeholder="Search code, name, phone…" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search bookings" />
        </div>
      </div>

      <div className="dash-card">
        {shown.length === 0 ? (
          <p className="d-empty">No bookings match this filter.</p>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table" style={{ minWidth: 940 }}>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Guest</th>
                  <th>Offer</th>
                  <th>Mode</th>
                  <th>Pickup / visit</th>
                  <th>Total</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>WhatsApp</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((booking) => (
                  <tr key={booking.id}>
                    <td className="strong">{booking.code}</td>
                    <td>
                      {booking.name}
                      <div className="muted">{booking.phone}</div>
                      {booking.note && <div className="muted" style={{ color: "#a86a10" }}>Note: {booking.note}</div>}
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={booking.lines[0]?.image} alt="" className="dash-thumb" style={{ width: 36, height: 36 }} />
                        <div>
                          {booking.lines.map((line) => (
                            <div key={line.offerId}>
                              {line.qty} × {line.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone={booking.mode === "Pickup" ? "blue" : "violet"} dot>
                        {booking.mode}
                      </Badge>
                    </td>
                    <td>
                      {formatDayShort(booking.date)}
                      <div className="muted">{timeLabel(booking.time)}</div>
                    </td>
                    <td>
                      <strong>{money(booking.total)}</strong>
                      {booking.savings > 0 && <div className="muted">saved {money(booking.savings)}</div>}
                    </td>
                    <td>
                      <Badge tone={booking.source === "WhatsApp" ? "green" : "neutral"}>{booking.source}</Badge>
                    </td>
                    <td>
                      <select
                        className="dash-select"
                        value={booking.status}
                        aria-label={`Status for ${booking.code}`}
                        onChange={(event) => {
                          const next = event.target.value as BookingStatus;
                          updateBookingStatus(booking.id, next);
                          notify("Booking updated", `${booking.code} → ${next}`);
                        }}
                      >
                        {["New", "Accepted", "Ready", "Completed", "Cancelled"].map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <a href={bookingWhatsApp(booking, state.settings.whatsapp)} target="_blank" rel="noreferrer" className="d-ico-btn" aria-label={`Message ${booking.name} on WhatsApp`} title="Message the guest on WhatsApp">
                        <WhatsAppIcon className="h-4 w-4" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
