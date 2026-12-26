"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Clock, MapPin, Phone, TrainFront } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useLab } from "@/components/store-provider";
import { LAB, labOpenState, waLink } from "@/lib/site";

export function VisitPage() {
  const { state } = useLab();
  const [openInfo, setOpenInfo] = useState({ open: true, label: "Open daily · 6 AM – 9 PM", short: "Open daily" });
  useEffect(() => {
    const update = () => setOpenInfo(labOpenState());
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const wa = waLink("Hi The Coffee Lab! I'm planning a visit — quick question.", state.settings.whatsapp);

  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="phero-top" data-hero-fade>
            <span className="kicker">Visit</span>
            <span className="pill">
              <span className={`dot-live ${openInfo.open ? "" : "is-closed"}`} /> {openInfo.label}
            </span>
          </div>
          <h1>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span style={{ display: "block" }}>Find the lab.</span>
            </span>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span className="outline" style={{ display: "block" }}>
                On the corner.
              </span>
            </span>
          </h1>
          <div className="phero-row" data-hero-fade>
            <p>
              A brick corner café in the heart of Astoria, Queens — big windows, marble tables and the pastry case at the door.
              Open every day from 6 in the morning until 9 at night.
            </p>
            <div className="phero-strip">
              <span className="pill">Dine-in</span>
              <span className="pill">Pickup</span>
              <span className="pill">Offers</span>
              <span className="pill">Table reservations</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-tight">
        <div className="wrap">
          <div className="visit-grid">
            <div data-reveal>
              <dl className="visit-list">
                <div className="visit-row">
                  <dt>Address</dt>
                  <dd>
                    <a href={LAB.directions} target="_blank" rel="noreferrer">
                      {LAB.address}
                    </a>
                    <br />
                    <span style={{ fontSize: 13, color: "var(--color-muted)" }}>{LAB.city}</span>
                  </dd>
                </div>
                <div className="visit-row">
                  <dt>Hours</dt>
                  <dd>
                    Monday – Sunday · 6:00 AM – 9:00 PM
                    <br />
                    <span style={{ fontSize: 13, color: "var(--color-muted)" }}>{openInfo.label}</span>
                  </dd>
                </div>
                <div className="visit-row">
                  <dt>Phone</dt>
                  <dd>
                    <a href={LAB.phoneHref}>{LAB.phone}</a>
                  </dd>
                </div>
                <div className="visit-row">
                  <dt>WhatsApp</dt>
                  <dd>
                    <a href={wa} target="_blank" rel="noreferrer">
                      Book an offer, a table or ask a question <WhatsAppIcon className="ml-1 inline h-3.5 w-3.5" />
                    </a>
                  </dd>
                </div>
                <div className="visit-row">
                  <dt>Subway</dt>
                  <dd>N / W to 30th Avenue — two blocks away</dd>
                </div>
                <div className="visit-row">
                  <dt>Price</dt>
                  <dd>$10–20 per person · cards &amp; contactless accepted</dd>
                </div>
              </dl>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 22 }}>
                <Link href="/reserve" className="btn btn-ink">
                  <CalendarCheck className="h-4 w-4" /> Reserve a table
                </Link>
                <Link href="/offers" className="btn btn-line">
                  Book an offer
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={LAB.directions} target="_blank" rel="noreferrer" className="btn btn-line">
                  <MapPin className="h-4 w-4" /> Directions
                </a>
              </div>
            </div>
            <div className="map-frame" data-reveal>
              <iframe title="Map of The Coffee Lab, 34-20 31st Ave, Astoria" src={LAB.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 30 }}>
        <div className="info-grid" data-stagger>
          <div className="info-card" data-stagger-item>
            <span className="kicker">Getting here</span>
            <Clock className="mt-3 h-5 w-5" aria-hidden="true" />
            <h3>Subway &amp; bus</h3>
            <p>N / W to 30th Avenue, then walk two blocks along 31st Ave. The Q18 and Q102 stop on Broadway, three minutes away.</p>
          </div>
          <div className="info-card" data-stagger-item>
            <span className="kicker">Sit in</span>
            <TrainFront className="mt-3 h-5 w-5" aria-hidden="true" />
            <h3>The room</h3>
            <p>Window seats, indoor tables, corner booths and a bar counter. Laptops welcome on weekdays; weekends get busy.</p>
          </div>
          <div className="info-card" data-stagger-item>
            <span className="kicker">Talk to us</span>
            <Phone className="mt-3 h-5 w-5" aria-hidden="true" />
            <h3>Catering &amp; groups</h3>
            <p>
              Office coffee runs, birthdays and large tables — call <a href={LAB.phoneHref} style={{ textDecoration: "underline" }}>{LAB.phone}</a> or message us on WhatsApp.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
