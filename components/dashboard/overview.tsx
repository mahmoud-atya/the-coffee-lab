"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, DollarSign, ReceiptText, Tag, TrendingUp } from "lucide-react";
import { Badge, DashHead, statusTone } from "@/components/dashboard/ui";
import { AreaTrend, BarTrend, Donut } from "@/components/dashboard/chart";
import { WhatsAppIcon } from "@/components/ui/icons";
import { bookingWhatsApp, useLab } from "@/components/store-provider";
import { daySeries } from "@/lib/dash";
import { formatDayShort, money, timeLabel, todayISO, waLink } from "@/lib/site";
import type { BookingStatus } from "@/lib/types";

export function Overview() {
  const { state, hydrated, updateBookingStatus } = useLab();
  const settings = state.settings;

  const data = useMemo(() => {
    const today = todayISO();
    const series = daySeries(state.bookings, 7);
    const live = state.bookings.filter((booking) => booking.status !== "Cancelled");
    const todayList = live.filter((booking) => booking.date === today);
    const week = live.filter((booking) => series.some((point) => point.iso === booking.date));
    const weekRevenue = week.reduce((sum, booking) => sum + booking.total, 0);
    const pickup = live.filter((booking) => booking.mode === "Pickup").length;
    const dinein = live.filter((booking) => booking.mode === "Dine-in").length;
    const pendingTables = state.reservations.filter((reservation) => reservation.status === "Pending").length;
    const activeOffers = state.offers.filter((offer) => offer.active).length;
    const avg = live.length ? weekRevenue / Math.max(1, week.length) : 0;
    const topOffers = [...state.offers].sort((a, b) => b.sold - a.sold).slice(0, 5);
    const upcoming = [...state.reservations]
      .filter((reservation) => reservation.date >= today && reservation.status !== "Cancelled")
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
      .slice(0, 5);
    return { today, series, live, todayList, week, weekRevenue, pickup, dinein, pendingTables, activeOffers, avg, topOffers, upcoming };
  }, [state.bookings, state.offers, state.reservations]);

  if (!hydrated) {
    return (
      <>
        <DashHead title="Overview" sub="Loading today's numbers…" />
      </>
    );
  }

  const maxSold = Math.max(1, ...data.topOffers.map((offer) => offer.sold));

  return (
    <>
      <DashHead
        title="Overview"
        sub="Today at the café: offer bookings, table requests and the offers that are pulling people in."
        actions={
          <>
            <Link href="/dashboard/offers" className="d-btn d-btn-ghost d-btn-sm">
              <Tag className="h-3.5 w-3.5" /> Manage offers
            </Link>
            <Link href="/dashboard/bookings" className="d-btn d-btn-primary d-btn-sm">
              <ReceiptText className="h-3.5 w-3.5" /> All bookings
            </Link>
          </>
        }
      />

      <div className="dash-kpis">
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Bookings today</span>
            <span className="kpi-ico tone-blue">
              <ReceiptText className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-val">{data.todayList.length}</p>
          <div className="kpi-foot">
            <span className="kpi-chip tone-blue">
              <TrendingUp className="h-3 w-3" /> {data.todayList.filter((booking) => booking.status === "New").length} new
            </span>
            <span>{data.todayList.filter((booking) => booking.mode === "Dine-in").length} dine-in</span>
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Revenue · 7 days</span>
            <span className="kpi-ico tone-green">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-val">{money(data.weekRevenue)}</p>
          <div className="kpi-foot">
            <span className="kpi-chip tone-green">avg {money(data.week.length ? data.weekRevenue / data.week.length : 0)}</span>
            <span>per booking</span>
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Tables to confirm</span>
            <span className="kpi-ico tone-amber">
              <CalendarDays className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-val">{data.pendingTables}</p>
          <div className="kpi-foot">
            <span className="kpi-chip tone-amber">{data.upcoming.length} upcoming</span>
            <span>next 14 days</span>
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Live offers</span>
            <span className="kpi-ico tone-violet">
              <Tag className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-val">{data.activeOffers}</p>
          <div className="kpi-foot">
            <span className="kpi-chip tone-violet">{state.offers.length - data.activeOffers} archived</span>
            <span>on the website</span>
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Revenue · last 7 days</h3>
              <p>Offer bookings only, cancelled bookings excluded</p>
            </div>
            <Badge tone="green" dot>
              Live
            </Badge>
          </div>
          <AreaTrend data={data.series} xKey="day" series={[{ key: "revenue", color: "#2f9e6b", name: "Revenue ($)" }]} />
        </div>
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Pickup vs dine-in</h3>
              <p>How guests choose to take their offer</p>
            </div>
          </div>
          <Donut
            data={[
              { name: "Pickup", value: data.pickup, color: "#2f5bff" },
              { name: "Dine-in", value: data.dinein, color: "#7558f0" },
            ]}
          />
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Bookings by day</h3>
              <p>Pickup and dine-in, last 7 days</p>
            </div>
            <div style={{ display: "flex", gap: 12, fontSize: 11.5, color: "var(--d-muted)" }}>
              <span className="inline-flex items-center gap-1.5">
                <i style={{ width: 8, height: 8, borderRadius: 2, background: "#2f5bff" }} /> Pickup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i style={{ width: 8, height: 8, borderRadius: 2, background: "#7558f0" }} /> Dine-in
              </span>
            </div>
          </div>
          <BarTrend
            data={data.series}
            xKey="day"
            stacked
            series={[
              { key: "pickup", color: "#2f5bff", name: "Pickup" },
              { key: "dinein", color: "#7558f0", name: "Dine-in" },
            ]}
          />
        </div>
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Top offers</h3>
              <p>Total bookings since launch</p>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 15, marginTop: 4 }}>
            {data.topOffers.map((offer, index) => (
              <div key={offer.id}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 6 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 9, fontSize: 12.5, fontWeight: 700, minWidth: 0 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={offer.image} alt="" className="dash-thumb" style={{ width: 30, height: 30, borderRadius: 8 }} />
                    <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{offer.title}</span>
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: "var(--d-muted)" }}>{offer.sold}</span>
                </div>
                <div style={{ height: 7, borderRadius: 99, background: "#f0ede6", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.max(8, (offer.sold / maxSold) * 100)}%`, borderRadius: 99, background: ["#2f5bff", "#2f9e6b", "#e89a2c", "#7558f0", "#159a9c"][index % 5] }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Latest offer bookings</h3>
              <p>Change the status as the bar works through them</p>
            </div>
            <Link href="/dashboard/bookings" className="d-btn d-btn-ghost d-btn-sm">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Guest</th>
                  <th>Offer</th>
                  <th>Mode</th>
                  <th>When</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {state.bookings.slice(0, 6).map((booking) => (
                  <tr key={booking.id}>
                    <td className="strong">{booking.code}</td>
                    <td>
                      {booking.name}
                      <div className="muted">{booking.phone}</div>
                    </td>
                    <td>
                      {booking.lines.map((line) => `${line.qty} × ${line.title}`).join(", ")}
                      <div className="muted">{money(booking.total)}</div>
                    </td>
                    <td>
                      <Badge tone={booking.mode === "Pickup" ? "blue" : "violet"}>{booking.mode}</Badge>
                    </td>
                    <td>
                      {formatDayShort(booking.date)}
                      <div className="muted">{timeLabel(booking.time)}</div>
                    </td>
                    <td>
                      <select className="dash-select" value={booking.status} aria-label={`Status for ${booking.code}`} onChange={(event) => updateBookingStatus(booking.id, event.target.value as BookingStatus)}>
                        {["New", "Accepted", "Ready", "Completed", "Cancelled"].map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <a href={bookingWhatsApp(booking, settings.whatsapp)} target="_blank" rel="noreferrer" className="d-ico-btn" aria-label={`Message ${booking.name} on WhatsApp`} title="Open WhatsApp chat">
                        <WhatsAppIcon className="h-4 w-4" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Upcoming tables</h3>
              <p>Next reservations from the website</p>
            </div>
            <Link href="/dashboard/reservations" className="d-btn d-btn-ghost d-btn-sm">
              Manage <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="dash-list">
            {data.upcoming.length === 0 && <p className="d-empty">No upcoming table requests.</p>}
            {data.upcoming.map((reservation) => (
              <div className="dash-item" key={reservation.id}>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: "var(--d-amber-soft)", color: "#a86a10", display: "grid", placeItems: "center", flex: "none", textAlign: "center", lineHeight: 1.05 }}>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 19 }}>{reservation.guests}</span>
                </div>
                <div className="dash-item-main">
                  <strong>
                    {reservation.name} · {reservation.guests} {reservation.guests === 1 ? "guest" : "guests"}
                  </strong>
                  <small>
                    {formatDayShort(reservation.date)} · {timeLabel(reservation.time)} · {reservation.seating}
                    {reservation.occasion ? ` · ${reservation.occasion}` : ""}
                  </small>
                </div>
                <Badge tone={statusTone(reservation.status)}>{reservation.status}</Badge>
              </div>
            ))}
          </div>
          <a
            href={waLink("Hi The Coffee Lab! Quick update on your staff dashboard.", settings.whatsapp)}
            target="_blank"
            rel="noreferrer"
            className="d-btn d-btn-ghost d-btn-sm"
            style={{ marginTop: 14, width: "100%" }}
          >
            <WhatsAppIcon className="h-4 w-4" /> Open the café WhatsApp
          </a>
        </div>
      </div>
    </>
  );
}
