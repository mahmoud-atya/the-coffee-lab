"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarCheck, Star } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useLab } from "@/components/store-provider";
import { dishHref } from "@/lib/data/dish";
import { reviewsForDish } from "@/lib/reviews";
import { CATEGORY_META, LAB, dishIngredients, money, slugify, waLink } from "@/lib/site";
import type { MenuItem } from "@/lib/types";

export function DishFromQuery() {
  const params = useSearchParams();
  const id = params.get("id") || "";
  return <DishPage id={id} />;
}

export function DishPage({ id }: { id: string }) {
  const { state } = useLab();
  const item = state.menu.find((entry) => entry.id === id) ?? null;

  if (!item) {
    return (
      <section className="sec dish-page">
        <div className="wrap">
          <span className="kicker">Dish not found</span>
          <h1 className="dish-h1" style={{ margin: "14px 0 16px" }}>
            We couldn&apos;t find that dish.
          </h1>
          <p className="lead" style={{ maxWidth: 520 }}>
            It may have been removed from the menu. Browse the full menu to see what is on the counter today.
          </p>
          <div style={{ marginTop: 24 }}>
            <Link href="/menu" className="btn btn-ink">
              Browse the menu
              <span className="btn-ico">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <DishView item={item} />;
}

function DishView({ item }: { item: MenuItem }) {
  const { state } = useLab();
  const meta = CATEGORY_META[item.category];
  const ingredients = dishIngredients(item);
  const dishReviews = useMemo(() => {
    if (item.reviews && item.reviews.length) {
      return item.reviews.map((review) => ({
        id: review.id,
        name: review.name,
        initials: initialsOf(review.name),
        meta: review.meta || "Guest review",
        rating: review.rating,
        quote: review.quote,
        featured: false,
      }));
    }
    return reviewsForDish(item, state.reviews);
  }, [item, state.reviews]);

  const related = state.menu.filter((entry) => entry.category === item.category && entry.id !== item.id).slice(0, 4);
  const wa = waLink(
    `Hi The Coffee Lab! I'd like to ask about "${item.name}" (${money(item.price)}) from the menu.`,
    state.settings.whatsapp,
  );
  const openNow = state.settings.acceptingBookings;

  return (
    <div className="dish-page">
      <section className="dish-top">
        <div className="wrap">
          <nav className="dish-crumb" aria-label="Breadcrumb" data-hero-fade>
            <Link href="/menu">
              <ArrowLeft className="h-3.5 w-3.5" /> Menu
            </Link>
            <span>/</span>
            <Link href={`/menu#cat-${slugify(item.category)}`}>{item.category}</Link>
            <span>/</span>
            <span aria-current="page">{item.name}</span>
          </nav>

          <div className="dish-hero">
            <div className="dish-photo" data-hero-media>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.name} fetchPriority="high" />
              <div className="dish-photo-tags">
                {item.signature && <span className="pill pill-dark">House favourite</span>}
                {item.tag && !/^house favou?rite$/i.test(item.tag.trim()) && <span className="pill pill-white">{item.tag}</span>}
                {!item.available && <span className="pill pill-white">Sold out today</span>}
              </div>
            </div>

            <div className="dish-info" data-hero-fade>
              <span className="kicker" style={{ color: "var(--color-muted)" }}>
                {meta.num} · {item.category}
              </span>
              <h1 className="dish-h1">{item.name}</h1>
              <div className="dish-price-row">
                <strong className="dish-price">{money(item.price)}</strong>
                <span className="dish-price-note">Pay at the counter · no prepayment</span>
              </div>
              <p className="dish-lead">{item.description}</p>

              <div className="dish-actions">
                <Link href="/reserve" className="btn btn-ink">
                  <CalendarCheck className="h-4 w-4" /> Reserve a table
                </Link>
                <a href={wa} target="_blank" rel="noreferrer" className="btn btn-line">
                  <WhatsAppIcon className="h-4 w-4" /> Ask on WhatsApp
                </a>
              </div>
              {!openNow && (
                <p className="dish-flag">Online bookings are paused right now — message us on WhatsApp and the bar team will help.</p>
              )}

              <div className="dish-block">
                <h2 className="dish-sub">What&apos;s inside</h2>
                <ul className="dish-ingredients">
                  {ingredients.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>

              <dl className="dish-specs">
                <div>
                  <dt>Chapter</dt>
                  <dd>
                    {meta.num} · {item.category}
                  </dd>
                </div>
                <div>
                  <dt>Service</dt>
                  <dd>Dine-in, pickup, or inside an offer</dd>
                </div>
                <div>
                  <dt>Milk</dt>
                  <dd>Oat, almond or whole · no extra charge</dd>
                </div>
                {item.calories ? (
                  <div>
                    <dt>Energy</dt>
                    <dd>{item.calories} cal</dd>
                  </div>
                ) : (
                  <div>
                    <dt>Allergies</dt>
                    <dd>Tell the bar team before you order</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="dish-section">
        <div className="wrap">
          <div className="dish-rev-head">
            <div>
              <span className="kicker">Guest reviews</span>
              <h2 className="dish-h2">What people say about the bar.</h2>
            </div>
            <div className="dish-rev-score">
              <strong>{state.settings.googleRating.toFixed(1)}</strong>
              <div>
                <div className="rev-stars" aria-label={`${state.settings.googleRating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-4 w-4" fill={index < Math.round(state.settings.googleRating) ? "currentColor" : "none"} strokeWidth={1.4} />
                  ))}
                </div>
                <span>{state.settings.googleReviewCount} Google reviews · Astoria</span>
              </div>
              <a href={LAB.reviewsUrl} target="_blank" rel="noreferrer" className="link-u">
                Read on Google <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="dish-rev-grid">
            {dishReviews.map((review) => (
              <article className="dish-rev-card" key={review.id}>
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
      </section>

      {related.length > 0 && (
        <section className="dish-section">
          <div className="wrap">
            <div className="dish-related-head">
              <div>
                <span className="kicker">More from {item.category}</span>
                <h2 className="dish-h2">You may also like.</h2>
              </div>
              <Link href={`/menu#cat-${slugify(item.category)}`} className="link-u">
                See the chapter <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="dish-grid">
              {related.map((entry) => (
                <Link key={entry.id} href={dishHref(entry)} className={`dish-row ${entry.available ? "" : "sold-out"}`}>
                  <span className="dish-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={entry.image} alt={entry.name} loading="lazy" decoding="async" />
                  </span>
                  <span className="dish-main">
                    <span className="dish-name">{entry.name}</span>
                    <span className="dish-desc">{entry.description}</span>
                  </span>
                  <span className="dish-price">{money(entry.price)}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="dish-section">
        <div className="wrap">
          <div className="cta-band" data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cta-bg" src="/lab/cafe-neon-pastry.webp" alt="" aria-hidden="true" />
            <div>
              <span className="kicker" style={{ color: "rgba(255,255,255,.6)" }}>
                Ready when you are
              </span>
              <h2 style={{ marginTop: 12 }}>
                Book the offer.
                <br />
                <em>Or save a table.</em>
              </h2>
            </div>
            <div>
              <p>
                {item.name} is served all day at 34-20 31st Ave. Several menu regulars sit inside our offers at a lower price.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
                <Link href="/offers" className="btn btn-white">
                  See the offers
                </Link>
                <a href={wa} target="_blank" rel="noreferrer" className="btn btn-white-line">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
              </div>
              <p style={{ marginTop: 14, fontSize: 12, color: "rgba(255,255,255,.55)" }}>Open daily · 6:00 AM – 9:00 PM</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function initialsOf(name: string): string {
  const parts = name
    .replace(/[^a-zA-Z ]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "G";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
