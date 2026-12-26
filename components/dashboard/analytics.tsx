"use client";

import { useMemo } from "react";
import { CalendarX2, DollarSign, ReceiptText, Target } from "lucide-react";
import { DashHead } from "@/components/dashboard/ui";
import { AreaTrend, BarTrend, Donut, HBar } from "@/components/dashboard/chart";
import { useLab } from "@/components/store-provider";
import { daySeries, sumRevenue } from "@/lib/dash";
import { TOP_SELLER_UNITS } from "@/lib/seed";
import { money } from "@/lib/site";

const CATEGORY_COLORS: Record<string, string> = {
  Coffee: "#2f5bff",
  Matcha: "#2f9e6b",
  Brunch: "#e89a2c",
  Iced: "#159a9c",
  Sweet: "#7558f0",
};

const HOURS = [
  { hour: "7–9 AM", key: "early" },
  { hour: "9–12", key: "morning" },
  { hour: "12–3 PM", key: "midday" },
  { hour: "3–6 PM", key: "afternoon" },
  { hour: "6–9 PM", key: "evening" },
];

function hourBucket(time: string): string {
  const hour = Number(time.split(":")[0]);
  if (hour < 9) return "early";
  if (hour < 12) return "morning";
  if (hour < 15) return "midday";
  if (hour < 18) return "afternoon";
  return "evening";
}

export function Analytics() {
  const { state, hydrated } = useLab();

  const data = useMemo(() => {
    const live = state.bookings.filter((booking) => booking.status !== "Cancelled");
    const revenue = sumRevenue(state.bookings);
    const cancelled = state.bookings.length - live.length;
    const series = daySeries(state.bookings, 7);

    const offerMap = Object.fromEntries(state.offers.map((offer) => [offer.id, offer]));
    const byOffer = new Map<string, number>();
    const byCategory = new Map<string, number>();
    for (const booking of live) {
      for (const line of booking.lines) {
        byOffer.set(line.title, (byOffer.get(line.title) || 0) + line.qty * line.price);
        const category = offerMap[line.offerId]?.category || "Other";
        byCategory.set(category, (byCategory.get(category) || 0) + line.qty * line.price);
      }
    }
    const topOffers = [...byOffer.entries()]
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    const byCategoryList = [...byCategory.entries()]
      .map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] || "#8a877f" }))
      .sort((a, b) => b.value - a.value);

    const byHour = HOURS.map((bucket) => ({
      hour: bucket.hour,
      bookings: live.filter((booking) => hourBucket(booking.time) === bucket.key).length,
    }));

    const topMenu = Object.entries(TOP_SELLER_UNITS)
      .map(([id, units]) => ({ name: state.menu.find((item) => item.id === id)?.name || id, units }))
      .sort((a, b) => b.units - a.units)
      .slice(0, 6);

    const tableConfirmed = state.reservations.filter((reservation) => reservation.status === "Confirmed" || reservation.status === "Seated").length;

    return {
      series,
      revenue,
      live,
      cancelled,
      topOffers,
      byCategoryList,
      byHour,
      topMenu,
      avg: live.length ? revenue / live.length : 0,
      cancelRate: state.bookings.length ? Math.round((cancelled / state.bookings.length) * 100) : 0,
      topOffer: topOffers[0]?.name || "—",
      tableConfirmed,
    };
  }, [state.bookings, state.offers, state.menu, state.reservations]);

  if (!hydrated) return <DashHead title="Analytics" sub="Crunching the numbers…" />;

  const maxMenu = Math.max(1, ...data.topMenu.map((item) => item.units));

  return (
    <>
      <DashHead title="Analytics" sub="A closer look at how offers, categories and times of day are performing." />

      <div className="dash-kpis">
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Total revenue</span>
            <span className="kpi-ico tone-green">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-val">{money(data.revenue)}</p>
          <div className="kpi-foot">
            <span className="kpi-chip tone-green">{data.live.length} live bookings</span>
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Average booking</span>
            <span className="kpi-ico tone-blue">
              <ReceiptText className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-val">{money(data.avg)}</p>
          <div className="kpi-foot">
            <span className="kpi-chip tone-blue">offers only</span>
            <span>pay at counter</span>
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Best offer</span>
            <span className="kpi-ico tone-violet">
              <Target className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-val" style={{ fontSize: "1.55rem", lineHeight: 1.08 }}>
            {data.topOffer}
          </p>
          <div className="kpi-foot">
            <span className="kpi-chip tone-violet">top revenue</span>
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Cancelled rate</span>
            <span className="kpi-ico tone-red">
              <CalendarX2 className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-val">{data.cancelRate}%</p>
          <div className="kpi-foot">
            <span className="kpi-chip tone-red">{data.cancelled} cancelled</span>
            <span>{data.tableConfirmed} tables confirmed</span>
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Revenue trend</h3>
              <p>Last 7 days</p>
            </div>
          </div>
          <AreaTrend data={data.series} xKey="day" series={[{ key: "revenue", color: "#2f5bff", name: "Revenue ($)" }]} />
        </div>
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Revenue by offer category</h3>
              <p>Share of offer revenue</p>
            </div>
          </div>
          <Donut data={data.byCategoryList} centerValue={money(data.revenue)} centerLabel="revenue · 7 days" />
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Top offers by revenue</h3>
              <p>From live bookings in this demo</p>
            </div>
          </div>
          <HBar data={data.topOffers} color="#2f9e6b" />
        </div>
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Bookings by time of day</h3>
              <p>When guests pick up or sit in</p>
            </div>
          </div>
          <BarTrend data={data.byHour} xKey="hour" series={[{ key: "bookings", color: "#e89a2c", name: "Bookings" }]} />
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Top menu items · this week</h3>
              <p>Units sold at the counter</p>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {data.topMenu.map((item, index) => (
              <div key={item.name}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 12.5, marginBottom: 5 }}>
                  <span style={{ fontWeight: 700 }}>
                    <span style={{ fontFamily: "var(--font-mono)", color: "var(--d-muted)", marginRight: 8 }}>{String(index + 1).padStart(2, "0")}</span>
                    {item.name}
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>{item.units}</span>
                </div>
                <div style={{ height: 7, borderRadius: 99, background: "#f0ede6", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(item.units / maxMenu) * 100}%`, borderRadius: 99, background: ["#2f5bff", "#2f9e6b", "#e89a2c", "#7558f0", "#159a9c", "#dd5238"][index % 6] }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Bookings · last 7 days</h3>
              <p>Count per day</p>
            </div>
          </div>
          <BarTrend data={data.series} xKey="day" series={[{ key: "bookings", color: "#7558f0", name: "Bookings" }]} />
        </div>
      </div>
    </>
  );
}
