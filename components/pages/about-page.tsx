"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { LAB } from "@/lib/site";

export function AboutPage() {
  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="phero-top" data-hero-fade>
            <span className="kicker">Our story</span>
            <span className="kicker" style={{ color: "var(--color-muted)" }}>
              Astoria, Queens · Est. on the corner of 31st Ave
            </span>
          </div>
          <h1>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span style={{ display: "block" }}>A cup above</span>
            </span>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span className="outline" style={{ display: "block" }}>
                the rest.
              </span>
            </span>
          </h1>
          <div className="phero-row" data-hero-fade>
            <p>
              We are a specialty coffee bar and all-day brunch room on a brick corner in Astoria. One espresso blend, a pastry
              case baked fresh every morning and a menu built like a lab — measured, tested and worth repeating.
            </p>
            <div className="phero-strip">
              <span className="pill">Specialty coffee</span>
              <span className="pill">All-day brunch</span>
              <span className="pill">Pastries baked daily</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="story-grid">
            <div className="story-photos" data-reveal>
              <span className="media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/lab/cafe-facade.webp" alt="The Coffee Lab brick corner façade in Astoria" loading="lazy" />
              </span>
              <span className="media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/lab/cafe-window-wall.webp" alt="Window wall seating inside The Coffee Lab" loading="lazy" />
              </span>
            </div>
            <div className="story-copy" data-reveal>
              <span className="kicker" style={{ color: "var(--color-muted)" }}>
                The idea
              </span>
              <h2 className="sec-title" style={{ fontSize: "clamp(2.2rem, 4.4vw, 3.8rem)", margin: "12px 0 22px" }}>
                Coffee, treated like<br />
                <em>an experiment.</em>
              </h2>
              <p>
                The name is not a gimmick. Our bar runs like a lab bench: one blend dialled in every morning, recipes written
                down, and a menu that gets tested with regulars before it ever reaches the board.
              </p>
              <p>
                It started with the drinks people now cross the neighbourhood for — Pistachio Cream Latte, Biscoff Iced Latte,
                the Strawberry Matcha layered with real fruit, and the Chagaccino that regulars order with banana milk.
              </p>
              <p>
                The kitchen followed the same rule. The Lab Crossandwich, all-day brunch plates, açaí bowls and the pastry case
                are made fresh in-house every morning, so the case is fullest right when we open at 6 AM.
              </p>
              <p>
                The room is a brick corner with tall windows, marble tables and an electric blue neon sign. Come for a quick
                pickup, stay to work by the window, or book an offer and let us bring it to your table.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 22 }}>
                <Link href="/menu" className="btn btn-ink">
                  See the menu
                  <span className="btn-ico">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
                <Link href="/offers" className="btn btn-line">
                  Book an offer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 30 }}>
        <div className="quote-strip" data-stagger>
          <div className="quote-cell" data-stagger-item>
            <strong>4.2 / 5</strong>
            <span>Average rating from 251 public Google reviews for The Coffee Lab, Astoria.</span>
          </div>
          <div className="quote-cell" data-stagger-item>
            <strong>154 items</strong>
            <span>Across eight chapters, from the espresso bar to the gourmet cookie case.</span>
          </div>
          <div className="quote-cell" data-stagger-item>
            <strong>6 AM – 9 PM</strong>
            <span>Open every single day, including weekends and holidays, on 31st Ave.</span>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 30 }}>
        <div className="cta-band" data-reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cta-bg" src="/lab/cafe-evening.webp" alt="" aria-hidden="true" />
          <div>
            <span className="kicker" style={{ color: "rgba(255,255,255,.6)" }}>
              Come say hi
            </span>
            <h2 style={{ marginTop: 12 }}>
              The lab is
              <br />
              <em>open.</em>
            </h2>
          </div>
          <div>
            <p>{LAB.address}. Open every day, 6 AM to 9 PM. Two blocks from the 30th Avenue N/W station.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
              <a href={LAB.directions} target="_blank" rel="noreferrer" className="btn btn-white">
                Get directions <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link href="/reserve" className="btn btn-white-line">
                Reserve a table
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
