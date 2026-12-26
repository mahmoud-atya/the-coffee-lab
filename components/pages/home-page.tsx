"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, ArrowUpRight, CalendarCheck, Clock, MapPin, Phone, Star } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { OfferCard } from "@/components/ui/offer-card";
import { Marquee } from "@/components/ui/marquee";
import { useBagUI } from "@/components/site/cart-ui";
import { useLab } from "@/components/store-provider";
import { dishHref } from "@/lib/data/dish";
import { GALLERY_ITEMS, PREVIEW_GALLERY_IDS } from "@/lib/gallery";
import { TOP_SELLER_UNITS } from "@/lib/seed";
import { CATEGORY_META, LAB, MENU_CATEGORIES, labOpenState, money, slugify, waLink } from "@/lib/site";
import type { MenuItem } from "@/lib/types";

const RAIL_WORDS = ["Espresso bar", "Ceremonial matcha", "Signature lattes", "All-day brunch", "The pastry case"];

export function HomePage() {
  const { state, addToCart, notify } = useLab();
  const { openBag } = useBagUI();
  const videoRef = useRef<HTMLVideoElement>(null);
  const wordsRef = useRef<HTMLSpanElement>(null);
  const [openInfo, setOpenInfo] = useState<{ open: boolean; label: string; short: string }>({
    open: true,
    label: "Open daily · 6 AM – 9 PM",
    short: "Open daily",
  });
  const [tab, setTab] = useState("top");

  useEffect(() => {
    const update = () => setOpenInfo(labOpenState());
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);

  /* Hero storefront film: force inline autoplay, retry, and start on the first tap if the browser blocked it. */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    let stopped = false;
    const play = () => {
      if (stopped || !video.paused) return;
      video.muted = true;
      const attempt = video.play();
      if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
    };
    play();
    let tries = 0;
    const timer = window.setInterval(() => {
      if (!video.paused && !video.ended) {
        window.clearInterval(timer);
        return;
      }
      if (tries++ > 30) {
        window.clearInterval(timer);
        return;
      }
      play();
    }, 650);
    const onGesture = () => play();
    const onVisible = () => {
      if (!document.hidden) play();
    };
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("touchstart", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture);
    window.addEventListener("scroll", onGesture, { passive: true });
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("touchstart", onGesture);
      window.removeEventListener("keydown", onGesture);
      window.removeEventListener("scroll", onGesture);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  /* "Today at the lab" word flip in the brand rail. */
  useEffect(() => {
    const track = wordsRef.current;
    if (!track) return;
    const count = track.children.length;
    if (count < 2) return;
    const tl = gsap.timeline({ repeat: -1, delay: 1.4, defaults: { ease: "power3.inOut", duration: 0.6 } });
    for (let i = 1; i < count; i++) {
      tl.to(track, { yPercent: -(100 / count) * i }).to({}, { duration: 1.9 });
    }
    tl.to(track, { yPercent: 0 });
    return () => {
      tl.kill();
      gsap.set(track, { clearProps: "transform" });
    };
  }, []);

  const featuredOffers = useMemo(() => state.offers.filter((offer) => offer.active && offer.featured).slice(0, 3), [state.offers]);

  const topItems = useMemo(
    () =>
      Object.entries(TOP_SELLER_UNITS)
        .map(([id, units]) => ({ item: state.menu.find((entry) => entry.id === id), units }))
        .filter((entry): entry is { item: MenuItem; units: number } => Boolean(entry.item))
        .sort((a, b) => b.units - a.units)
        .slice(0, 8),
    [state.menu],
  );

  const topCols = useMemo(() => {
    const cols: { item: MenuItem; units: number }[][] = [[], []];
    topItems.forEach((entry, index) => cols[index % 2].push(entry));
    return cols;
  }, [topItems]);

  const tabItems = useMemo(() => {
    if (tab === "top") {
      return state.menu.filter((item) => item.signature && item.available).slice(0, 8);
    }
    return state.menu.filter((item) => item.category === tab).slice(0, 8);
  }, [state.menu, tab]);

  const galleryItems = useMemo(
    () => PREVIEW_GALLERY_IDS.map((id) => GALLERY_ITEMS.find((entry) => entry.id === id)).filter(Boolean) as typeof GALLERY_ITEMS,
    [],
  );

  const wa = waLink("Hi The Coffee Lab! I'd like to book an offer.", state.settings.whatsapp);

  function quickAdd(item: MenuItem) {
    const offer = state.offers.find((entry) => entry.active && entry.title.toLowerCase().includes("pair"));
    if (offer) {
      addToCart(offer.id, 1);
      notify("Added The Lab Pair to your bag", `${item.name} is inside this week's offer.`);
      openBag();
    }
  }

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="hero" aria-label="The Coffee Lab, Astoria">
        <div className="hero-bg" aria-hidden="true" data-hero-media>
          <video
            ref={videoRef}
            className="hero-video"
            data-hero-video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={state.settings.heroImage && state.settings.heroImage !== "/lab/cafe-evening.webp" ? state.settings.heroImage : "/lab/storefront-poster.webp"}
            aria-label="The Coffee Lab storefront on 31st Avenue, Astoria"
            onCanPlay={(event) => {
              const el = event.currentTarget;
              el.muted = true;
              const attempt = el.play();
              if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
            }}
          >
            <source src="/lab/storefront-720.mp4" media="(max-width: 760px)" type="video/mp4" />
            <source src="/lab/storefront-1080.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="wrap hero-wrap">
          <div className="hero-copy">
            <div className="hero-kicker" data-hero-fade>
              <span className="pill pill-glass">
                <span className={`dot-live ${openInfo.open ? "" : "is-closed"}`} />
                {openInfo.label}
              </span>
              <span className="hero-est">Astoria, Queens · 34-20 31st Ave</span>
            </div>
            <h1 className="hero-title">
              <span className="line" data-hero-line>
                <span>Book it.</span>
              </span>
              <span className="line" data-hero-line>
                <span className="hero-accent">Pick it up</span>
              </span>
              <span className="line" data-hero-line>
                <span>or sit in.</span>
              </span>
            </h1>
            <p className="hero-sub" data-hero-fade>
              A Cup Above The Rest. Choose an offer, book it in half a minute, then collect it at the bar or take a seat and we
              bring it over.
            </p>
            <div className="hero-ctas" data-hero-fade>
              <Link href="/offers" className="btn btn-white">
                Book an offer
                <span className="btn-ico" style={{ background: "rgba(0,0,0,.1)" }}>
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <Link href="/menu" className="btn btn-white-line">
                Explore the menu
              </Link>
            </div>
            <div className="hero-stats" data-hero-fade>
              <div className="hero-stat">
                <strong data-count={state.settings.googleRating} data-decimals="1">
                  {state.settings.googleRating.toFixed(1)}
                </strong>
                <span>Google rating · {state.settings.googleReviewCount} reviews</span>
              </div>
              <div className="hero-stat">
                <strong data-count={state.menu.length} data-suffix="">
                  {state.menu.length}
                </strong>
                <span>Dishes &amp; drinks · 8 chapters</span>
              </div>
              <div className="hero-stat">
                <strong>15 hrs</strong>
                <span>Open daily · 6 AM – 9 PM</span>
              </div>
            </div>
          </div>

          <div className="hero-side" data-hero-fade>
            <span className="hero-seal" aria-hidden="true">
              <svg className="ring" viewBox="0 0 120 120">
                <defs>
                  <path id="seal-path" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <text>
                  <textPath href="#seal-path">BOOK · PICK UP · SIT IN · THE COFFEE LAB · </textPath>
                </text>
              </svg>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-circle.png" alt="" />
            </span>
            <Link href="/offers" className="hero-pick">
              <span className="hero-pick-label">
                <span className={`dot-live ${openInfo.open ? "" : "is-closed"}`} /> Today&apos;s pick
              </span>
              <strong>The Lab Pair</strong>
              <span className="hero-pick-foot">
                <span>2 signature lattes + a pastry</span>
                <b>$17</b>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Brand rail (replaces the old text ticker) ────────── */}
      <section className="labrail" aria-label="The Coffee Lab, Astoria">
        <div className="wrap labrail-in">
          <div className="labrail-seal" aria-hidden="true" data-rail-seal>
            <svg viewBox="0 0 120 120">
              <defs>
                <path id="rail-path" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
              </defs>
              <text>
                <textPath href="#rail-path">A CUP ABOVE THE REST · ASTORIA, QUEENS · </textPath>
              </text>
            </svg>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-circle.png" alt="" />
          </div>
          <div className="labrail-main" data-rail-item>
            <span className="labrail-kicker">From the corner of 31st Ave</span>
            <p className="labrail-tag">
              A Cup <em>Above The Rest.</em>
            </p>
          </div>
          <div className="labrail-flip" data-rail-item>
            <span className="labrail-flip-label">Today at the lab</span>
            <span className="labrail-flip-window">
              <span className="labrail-flip-track" ref={wordsRef} aria-hidden="true">
                {RAIL_WORDS.map((word) => (
                  <span key={word}>{word}</span>
                ))}
              </span>
            </span>
          </div>
          <div className="labrail-meta" data-rail-item>
            <span>34–20 31st Ave, Astoria</span>
            <i aria-hidden="true" />
            <span>{openInfo.label}</span>
          </div>
        </div>
      </section>

      {/* ── How it works: the house ritual ───────────────────── */}
      <section className="ritual" id="how">
        <div className="wrap">
          <div className="ritual-head" data-reveal>
            <span className="kicker">The house ritual</span>
            <h2 className="sec-title">
              Three steps to a<br />
              <em>better morning.</em>
            </h2>
            <p className="ritual-side">
              No delivery apps, no waiting in a queue. The offer is booked before you arrive — you just choose how you want it.
            </p>
          </div>

          <div className="ritual-grid">
            <article className="ritual-card" data-ritual-card>
              <div className="ritual-medal">
                <span>I</span>
              </div>
              <span className="ritual-kicker">Step one · Pick</span>
              <h3>Choose an offer</h3>
              <span className="ritual-rule" aria-hidden="true" />
              <p>Pairs, brunch tables and pastry boxes built around the menu regulars. Every offer shows exactly what is inside and what you save.</p>
              <div className="ritual-foot">
                <span>8 offers live</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </div>
            </article>
            <article className="ritual-card" data-ritual-card>
              <div className="ritual-medal">
                <span>II</span>
              </div>
              <span className="ritual-kicker">Step two · Book</span>
              <h3>Set day, time &amp; mode</h3>
              <span className="ritual-rule" aria-hidden="true" />
              <p>
                Pick <strong>Pickup</strong> to collect at the bar, or <strong>Dine-in</strong> to sit down with it. Add a note for allergies or a birthday and we will see it on the ticket.
              </p>
              <div className="ritual-foot">
                <span>Takes about 30 seconds</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </div>
            </article>
            <article className="ritual-card" data-ritual-card>
              <div className="ritual-medal">
                <span>III</span>
              </div>
              <span className="ritual-kicker">Step three · Enjoy</span>
              <h3>Show your code</h3>
              <span className="ritual-rule" aria-hidden="true" />
              <p>Give your booking code at the counter and pay there. Pickup is packed and waiting; Dine-in is brought to your table.</p>
              <div className="ritual-foot">
                <span>Or send the booking on WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ── Top sellers ──────────────────────────────────────── */}
      <section className="sec sec-tight topsellers-sec">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <div>
              <span className="kicker">Top sellers · this week</span>
              <h2 className="sec-title">
                What Astoria
                <br />
                <em>keeps ordering.</em>
              </h2>
            </div>
            <p className="sec-side">
              Ranked by real weekly sales at the counter. Tap any card to open the dish page with its photo, ingredients and
              guest reviews.
            </p>
          </div>
        </div>
        <div className="topslider">
          <div className="topslider-track">
            {[...topItems, ...topItems].map(({ item, units }, index) => {
              const rank = (index % topItems.length) + 1;
              return (
                <article className="top-card" key={`${item.id}-${index}`} aria-hidden={index >= topItems.length}>
                  <Link href={dishHref(item)} className="media" aria-label={`Open ${item.name}`} tabIndex={index >= topItems.length ? -1 : 0}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
                  </Link>
                  <div className="top-card-body">
                    <div className="top-rank">
                      <span>No. {String(rank).padStart(2, "0")}</span>
                      <span>{units} sold</span>
                    </div>
                    <h3>
                      <Link href={dishHref(item)} tabIndex={index >= topItems.length ? -1 : 0}>
                        {item.name}
                      </Link>
                    </h3>
                    <p>{item.description}</p>
                    <div className="top-foot">
                      <span className="top-price">{money(item.price)}</span>
                      <span className="top-actions">
                        <Link href={dishHref(item)} className="btn btn-line btn-sm" tabIndex={index >= topItems.length ? -1 : 0}>
                          View dish
                        </Link>
                        {state.offers.some((offer) => offer.active && offer.title === "The Lab Pair") && (
                          <button type="button" className="btn btn-ink btn-sm" onClick={() => quickAdd(item)} tabIndex={index >= topItems.length ? -1 : 0}>
                            Add to bag
                          </button>
                        )}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
        <div className="topsgrid" aria-label="Top sellers this week">
          {topCols.map((col, colIndex) => (
            <div className={`topcol ${colIndex === 1 ? "topcol-rev" : ""}`} key={colIndex}>
              <div className="topcol-track">
                {[...col, ...col].map(({ item, units }, index) => {
                  const dup = index >= col.length;
                  const original = index % col.length;
                  const rank = original * 2 + colIndex + 1;
                  return (
                    <article className="top-card is-compact" key={`${item.id}-${index}`} aria-hidden={dup || undefined}>
                      <Link href={dishHref(item)} className="media" aria-label={`Open ${item.name}`} tabIndex={dup ? -1 : 0}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image} alt={dup ? "" : item.name} loading="lazy" decoding="async" />
                      </Link>
                      <div className="top-card-body">
                        <div className="top-rank">
                          <span>No. {String(rank).padStart(2, "0")}</span>
                          <span>{units} sold</span>
                        </div>
                        <h3>
                          <Link href={dishHref(item)} tabIndex={dup ? -1 : 0}>
                            {item.name}
                          </Link>
                        </h3>
                        <div className="top-foot">
                          <span className="top-price">{money(item.price)}</span>
                          <Link href={dishHref(item)} className="top-view" tabIndex={dup ? -1 : 0}>
                            View dish <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Offers ───────────────────────────────────────────── */}
      <section className="sec" id="offers" style={{ paddingTop: 24 }}>
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <div>
              <span className="kicker">This week&apos;s offers</span>
              <h2 className="sec-title">
                Pick a deal.
                <br />
                <em>Book it now.</em>
              </h2>
            </div>
            <p className="sec-side">
              Each offer is a fixed bundle at a lower price. Book online or on WhatsApp, then pick it up or sit in with it.
            </p>
          </div>
          <div className="offer-grid" data-stagger>
            {featuredOffers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
          <div style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <Link href="/offers" className="link-u">
              See all offers <ArrowUpRight className="h-4 w-4" />
            </Link>
            <span className="kicker" style={{ color: "var(--color-muted)" }}>
              Pay at the counter · no prepayment
            </span>
          </div>
        </div>
      </section>

      {/* ── Menu preview ─────────────────────────────────────── */}
      <section className="sec sec-dark" id="menu-preview" style={{ borderRadius: 0 }}>
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <div>
              <span className="kicker" style={{ color: "rgba(255,255,255,.55)" }}>
                The menu · preview every item
              </span>
              <h2 className="sec-title">
                Eight chapters,
                <br />
                <em>one counter.</em>
              </h2>
            </div>
            <p className="sec-side" style={{ color: "rgba(255,255,255,.62)" }}>
              From the espresso bar to the pastry case. Tap a dish for its photo, full description and price.
            </p>
          </div>

          <div className="mtabs" role="tablist" aria-label="Menu chapters">
            <button type="button" role="tab" aria-selected={tab === "top"} className={`mtab ${tab === "top" ? "is-active" : ""}`} onClick={() => setTab("top")}>
              House favourites
            </button>
            {MENU_CATEGORIES.map((cat) => (
              <button key={cat} type="button" role="tab" aria-selected={tab === cat} className={`mtab ${tab === cat ? "is-active" : ""}`} onClick={() => setTab(cat)}>
                {cat}
              </button>
            ))}
          </div>

          <div className="menu-items is-dark" key={tab}>
            {tabItems.map((item) => (
              <Link key={item.id} href={dishHref(item)} className={`menu-item ${item.available ? "" : "sold-out"}`}>
                <span className="menu-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
                </span>
                <span className="menu-item-body">
                  <span className="menu-item-line">
                    <span className="menu-item-name">{item.name}</span>
                    <span className="menu-dots" aria-hidden="true" />
                    <span className="menu-item-price">{money(item.price)}</span>
                  </span>
                  <span className="menu-item-desc">
                    {item.description}
                    {item.tag ? <em className="menu-item-tag"> · {item.tag}</em> : null}
                  </span>
                </span>
              </Link>
            ))}
          </div>

          <div style={{ marginTop: 30, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
            <Link href="/menu" className="btn btn-white">
              Open the full menu · {state.menu.length} items
              <span className="btn-ico" style={{ background: "rgba(0,0,0,.1)" }}>
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            {tab !== "top" && (
              <span className="kicker" style={{ color: "rgba(255,255,255,.55)" }}>
                {CATEGORY_META[tab as keyof typeof CATEGORY_META].blurb}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ── Reviews ──────────────────────────────────────────── */}
      <section className="sec" id="reviews">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <div>
              <span className="kicker">Google reviews · real quotes</span>
              <h2 className="sec-title">
                Four point two,
                <br />
                <em>honestly.</em>
              </h2>
            </div>
            <p className="sec-side">
              Every quote below is from a public Google review on our Astoria listing. No edits, no stock testimonials.
            </p>
          </div>

          <div className="rev-wrap">
            <div className="rev-score" data-reveal>
              <strong>{state.settings.googleRating.toFixed(1)}</strong>
              <div className="rev-stars" aria-label={`${state.settings.googleRating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-5 w-5" fill={index < Math.round(state.settings.googleRating) ? "currentColor" : "none"} strokeWidth={1.4} />
                ))}
              </div>
              <p style={{ fontSize: 14, color: "var(--color-muted)", lineHeight: 1.6 }}>
                Based on <strong>{state.settings.googleReviewCount} reviews</strong> on Google Maps for The Coffee Lab, 34-20 31st Ave.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
                <a href={LAB.reviewsUrl} target="_blank" rel="noreferrer" className="btn btn-line btn-sm">
                  Read on Google <ArrowUpRight className="h-4 w-4" />
                </a>
                <a href={LAB.directions} target="_blank" rel="noreferrer" className="btn btn-ink btn-sm">
                  Get directions
                </a>
              </div>
            </div>

            <div className="rev-rail" aria-label="Recent Google reviews">
              <div className="rev-track">
                {[...state.reviews, ...state.reviews].map((review, index) => (
                  <article className="rev-card" key={`${review.id}-${index}`} aria-hidden={index >= state.reviews.length}>
                    <div className="rev-card-top">
                      <span className="rev-name">
                        <span className="rev-avatar">{review.initials}</span>
                        {review.name}
                      </span>
                      <span className="rev-stars" aria-label={`${review.rating} out of 5`} style={{ margin: 0 }}>
                        {Array.from({ length: 5 }).map((_, star) => (
                          <Star key={star} className="h-3.5 w-3.5" fill={star < review.rating ? "currentColor" : "none"} strokeWidth={1.4} />
                        ))}
                      </span>
                    </div>
                    <p>&ldquo;{review.quote}&rdquo;</p>
                    <span className="rev-meta">{review.meta}</span>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Gallery strip ────────────────────────────────────── */}
      <section className="sec sec-tight" style={{ paddingTop: 10 }}>
        <div className="wrap">
          <div className="sec-head" data-reveal style={{ marginBottom: 26 }}>
            <div>
              <span className="kicker">From the café</span>
              <h2 className="sec-title">
                Real photos, <em>every day.</em>
              </h2>
            </div>
            <p className="sec-side">
              Straight from the room, the bar and the pastry case — the same photos run on our Instagram and TikTok.
            </p>
          </div>
        </div>
        <Marquee className="gal-marquee" speed={58}>
          {galleryItems.map((item, index) => (
            <Link key={`${item.id}-${index}`} href="/gallery" className={`gal-tile ${index % 3 === 1 ? "wide" : ""}`} aria-hidden={index >= galleryItems.length} tabIndex={index >= galleryItems.length ? -1 : 0}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
              <span className="gal-cap">
                <small>{item.tag}</small>
                <strong>{item.caption.split(".")[0]}</strong>
              </span>
            </Link>
          ))}
        </Marquee>
        <div className="wrap" style={{ marginTop: 22, display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <Link href="/gallery" className="link-u">
            Open the gallery <ArrowUpRight className="h-4 w-4" />
          </Link>
          <span className="kicker" style={{ color: "var(--color-muted)" }}>
            {LAB.instagramHandle} · {LAB.tiktokHandle}
          </span>
        </div>
      </section>

      {/* ── Visit ────────────────────────────────────────────── */}
      <section className="sec" id="visit">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <div>
              <span className="kicker">Visit the lab</span>
              <h2 className="sec-title">
                Corner of
                <br />
                <em>31st Avenue.</em>
              </h2>
            </div>
            <p className="sec-side">
              Big corner windows, marble tables and the pastry case at the door. Two blocks from the 30th Avenue N/W station.
            </p>
          </div>

          <div className="visit-grid">
            <div data-reveal>
              <dl className="visit-list">
                <div className="visit-row">
                  <dt>Address</dt>
                  <dd>
                    <a href={LAB.directions} target="_blank" rel="noreferrer">
                      {LAB.address}
                    </a>
                  </dd>
                </div>
                <div className="visit-row">
                  <dt>Hours</dt>
                  <dd>
                    Every day · 6:00 AM – 9:00 PM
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
                      Book an offer or ask a question <WhatsAppIcon className="ml-1 inline h-3.5 w-3.5" />
                    </a>
                  </dd>
                </div>
                <div className="visit-row">
                  <dt>Seating</dt>
                  <dd>Window, indoor tables, corner booth and bar counter · reserve online</dd>
                </div>
              </dl>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 22 }}>
                <Link href="/reserve" className="btn btn-ink">
                  <CalendarCheck className="h-4 w-4" /> Reserve a table
                </Link>
                <a href={LAB.directions} target="_blank" rel="noreferrer" className="btn btn-line">
                  <MapPin className="h-4 w-4" /> Directions
                </a>
                <a href={LAB.phoneHref} className="btn btn-line">
                  <Phone className="h-4 w-4" /> Call
                </a>
              </div>
            </div>
            <div className="map-frame" data-reveal>
              <iframe title="Map of The Coffee Lab, 34-20 31st Ave, Astoria" src={LAB.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA band ─────────────────────────────────────────── */}
      <section className="wrap" style={{ paddingBottom: 10 }}>
        <div className="cta-band" data-reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cta-bg" src="/lab/cafe-evening.webp" alt="" aria-hidden="true" />
          <div>
            <span className="kicker" style={{ color: "rgba(255,255,255,.6)" }}>
              Ready when you are
            </span>
            <h2 style={{ marginTop: 12 }}>
              Hungry yet?
              <br />
              <em>Book the offer.</em>
            </h2>
          </div>
          <div>
            <p>Pick an offer, choose pickup or dine-in, and we will have it ready at your time. Prefer to talk? WhatsApp works too.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
              <Link href="/offers" className="btn btn-white">
                Book an offer
                <span className="btn-ico" style={{ background: "rgba(0,0,0,.1)" }}>
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <a href={wa} target="_blank" rel="noreferrer" className="btn btn-white-line">
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
