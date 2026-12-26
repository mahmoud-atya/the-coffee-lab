"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { OfferCard } from "@/components/ui/offer-card";
import { useLab } from "@/components/store-provider";
import { LAB, OFFER_CATEGORIES, waLink } from "@/lib/site";

export function OffersPage() {
  const { state } = useLab();
  const [filter, setFilter] = useState<string>("All");
  const active = useMemo(() => state.offers.filter((offer) => offer.active), [state.offers]);
  const shown = useMemo(() => (filter === "All" ? active : active.filter((offer) => offer.category === filter)), [active, filter]);
  const wa = waLink("Hi The Coffee Lab! I'd like help choosing an offer to book.", state.settings.whatsapp);

  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="phero-top" data-hero-fade>
            <span className="kicker">Offers</span>
            <span className="kicker" style={{ color: "var(--color-muted)" }}>
              Book it · pick it up · or sit in
            </span>
          </div>
          <h1>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span style={{ display: "block" }}>Pick a deal.</span>
            </span>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span className="outline" style={{ display: "block" }}>
                Book it now.
              </span>
            </span>
          </h1>
          <div className="phero-row" data-hero-fade>
            <p>
              Every offer is a fixed bundle at a lower price — built from the drinks and dishes people order most. Book online,
              pick it up at the bar or take a seat and we bring it over. Pay at the counter.
            </p>
            <div className="phero-strip">
              <span className="pill">
                <span className="dot-live" /> {active.length} offers live
              </span>
              <span className="pill">No prepayment</span>
              <span className="pill">Pickup or dine-in</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-tight">
        <div className="wrap">
          <div className="chips" style={{ marginBottom: 26 }} role="tablist" aria-label="Filter offers">
            <button type="button" role="tab" aria-selected={filter === "All"} className={`chip ${filter === "All" ? "is-active" : ""}`} onClick={() => setFilter("All")}>
              All <small>{active.length}</small>
            </button>
            {OFFER_CATEGORIES.map((cat) => {
              const count = active.filter((offer) => offer.category === cat).length;
              if (!count) return null;
              return (
                <button key={cat} type="button" role="tab" aria-selected={filter === cat} className={`chip ${filter === cat ? "is-active" : ""}`} onClick={() => setFilter(cat)}>
                  {cat} <small>{count}</small>
                </button>
              );
            })}
          </div>

          <div className="offer-grid cols-2" data-stagger key={filter}>
            {shown.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>

          {shown.length === 0 && (
            <div className="d-empty" style={{ border: "1px dashed var(--color-line)", borderRadius: 6 }}>
              No live offers in this category right now. Check back soon or ask us on WhatsApp.
            </div>
          )}
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <div>
              <span className="kicker">How booking works</span>
              <h2 className="sec-title">
                Book first.
                <br />
                <em>Decide later.</em>
              </h2>
            </div>
            <p className="sec-side">One booking covers the whole offer. You can add more than one offer to the same booking.</p>
          </div>
          <div className="steps" data-stagger>
            <div className="step" data-stagger-item>
              <span className="step-num">01 — ADD</span>
              <h3 className="step-title">Add offers to your bag</h3>
              <p>Tap &ldquo;Book this offer&rdquo; and the bag opens. Change quantities there — mix a coffee offer with a pastry box if you like.</p>
            </div>
            <div className="step" data-stagger-item>
              <span className="step-num">02 — CHOOSE</span>
              <h3 className="step-title">Pickup or Dine-in</h3>
              <p>Pickup: collect at the bar, we hold it 30 minutes. Dine-in: give your code at the counter and we bring the offer to your table.</p>
            </div>
            <div className="step" data-stagger-item>
              <span className="step-num">03 — CONFIRM</span>
              <h3 className="step-title">Get your code</h3>
              <p>You get a booking code like LAB-2101 instantly. Send it to us on WhatsApp if you want to double-check anything.</p>
            </div>
          </div>

          <div className="cta-band" style={{ marginTop: 54 }} data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cta-bg" src="/lab/spread-trio.webp" alt="" aria-hidden="true" />
            <div>
              <span className="kicker" style={{ color: "rgba(255,255,255,.6)" }}>
                Prefer to chat?
              </span>
              <h2 style={{ marginTop: 12 }}>
                Book it on
                <br />
                <em>WhatsApp.</em>
              </h2>
            </div>
            <div>
              <p>Send us the offer name and the time — we reply from the counter and hold it for you. Same offers, same prices.</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
                <a href={wa} target="_blank" rel="noreferrer" className="btn btn-white">
                  <WhatsAppIcon className="h-4 w-4" /> {LAB.phone}
                </a>
                <Link href="/menu" className="btn btn-white-line">
                  Browse the menu <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 26 }}>
            <Link href="/reserve" className="link-u">
              Want a table too? Reserve one here <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
