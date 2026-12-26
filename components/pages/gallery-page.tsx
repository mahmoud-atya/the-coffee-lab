"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";
import { TikTokIcon } from "@/components/ui/icons";
import { GALLERY_ITEMS } from "@/lib/gallery";
import { LAB } from "@/lib/site";

type Filter = "all" | "instagram" | "tiktok";

export function GalleryPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const items = useMemo(() => (filter === "all" ? GALLERY_ITEMS : GALLERY_ITEMS.filter((item) => item.platform === filter)), [filter]);

  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="phero-top" data-hero-fade>
            <span className="kicker">Gallery</span>
            <span className="kicker" style={{ color: "var(--color-muted)" }}>
              {LAB.instagramHandle} · {LAB.tiktokHandle}
            </span>
          </div>
          <h1>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span style={{ display: "block" }}>Straight from</span>
            </span>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span className="outline" style={{ display: "block" }}>
                the counter.
              </span>
            </span>
          </h1>
          <div className="phero-row" data-hero-fade>
            <p>
              Real photos of the room, the bar and the pastry case — the same set we post to Instagram and TikTok. Hover any
              tile to bring the colour back.
            </p>
            <div className="phero-strip">
              <a href={LAB.instagram} target="_blank" rel="noreferrer" className="pill pill-dark">
                <Instagram className="h-3.5 w-3.5" /> Instagram
              </a>
              <a href={LAB.tiktok} target="_blank" rel="noreferrer" className="pill pill-dark">
                <TikTokIcon className="h-3.5 w-3.5" /> TikTok
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-tight">
        <div className="wrap">
          <div className="chips" style={{ marginBottom: 24 }} role="tablist" aria-label="Filter gallery">
            {(["all", "instagram", "tiktok"] as Filter[]).map((value) => (
              <button key={value} type="button" role="tab" aria-selected={filter === value} className={`chip ${filter === value ? "is-active" : ""}`} onClick={() => setFilter(value)}>
                {value === "all" ? "All photos" : value === "instagram" ? "Instagram" : "TikTok"}
                <small>{value === "all" ? GALLERY_ITEMS.length : GALLERY_ITEMS.filter((item) => item.platform === value).length}</small>
              </button>
            ))}
          </div>

          <div className="gal-grid" data-stagger key={filter}>
            {items.map((item) => (
              <a key={item.id} href={item.href} target="_blank" rel="noreferrer" className="gal-tile" data-stagger-item aria-label={`${item.caption} — open on ${item.platform}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
                <span className="gal-cap">
                  <small>
                    {item.platform === "instagram" ? "Instagram" : "TikTok"} · {item.format} · {item.tag}
                  </small>
                  <strong>{item.caption.split(".")[0]}</strong>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 20 }}>
        <div className="cta-band" data-reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cta-bg" src="/lab/cafe-neon-pastry.webp" alt="" aria-hidden="true" />
          <div>
            <span className="kicker" style={{ color: "rgba(255,255,255,.6)" }}>
              Tag us
            </span>
            <h2 style={{ marginTop: 12 }}>
              See it first
              <br />
              <em>on social.</em>
            </h2>
          </div>
          <div>
            <p>New drinks, seasonal bakes and sold-out pastry days go up on Instagram and TikTok before anywhere else.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
              <a href={LAB.instagram} target="_blank" rel="noreferrer" className="btn btn-white">
                <Instagram className="h-4 w-4" /> {LAB.instagramHandle}
              </a>
              <a href={LAB.tiktok} target="_blank" rel="noreferrer" className="btn btn-white-line">
                <TikTokIcon className="h-4 w-4" /> {LAB.tiktokHandle} <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
