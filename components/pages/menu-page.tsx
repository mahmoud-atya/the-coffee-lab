"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useLab } from "@/components/store-provider";
import { dishHref } from "@/lib/data/dish";
import { CATEGORY_META, MENU_CATEGORIES, money, slugify } from "@/lib/site";
import type { MenuItem } from "@/lib/types";

export function MenuPage() {
  const { state } = useLab();
  const [query, setQuery] = useState("");

  const normalized = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!normalized) return [];
    return state.menu.filter(
      (item) =>
        item.name.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized),
    );
  }, [state.menu, normalized]);

  const totalItems = state.menu.length;

  return (
    <>
      {/* ── Menu cover ───────────────────────────────────────── */}
      <section className="menu-cover">
        <div className="wrap menu-cover-in">
          <span className="menu-cover-est" data-hero-fade>
            The Coffee Lab · Astoria, Queens · Est. 34–20 31st Ave
          </span>
          <h1 className="menu-cover-title">
            <span className="line" data-hero-line>
              <span>The</span>
            </span>
            <span className="line" data-hero-line>
              <span>
                <em>Menu</em>
              </span>
            </span>
          </h1>
          <div className="menu-orn" aria-hidden="true" data-hero-fade>
            <i />
            <b>✦</b>
            <i />
          </div>
          <p className="menu-cover-sub" data-hero-fade>
            Espresso bar, ceremonial matcha, all-day brunch and the pastry case. Every plate and cup is served from 6 AM to 9
            PM, seven days a week — {totalItems} items, eight chapters.
          </p>
          <div className="menu-search" data-hero-fade>
            <Search aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the menu…"
              aria-label="Search the menu"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                <X aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── The menu ─────────────────────────────────────────── */}
      <section className="sec menu-sec">
        <div className="wrap">
          {normalized ? (
            <div className="menu-results">
              <p className="menu-results-count">
                {results.length} {results.length === 1 ? "dish" : "dishes"} for &ldquo;{query.trim()}&rdquo;
              </p>
              {results.length === 0 ? (
                <div className="d-empty menu-empty">
                  Nothing on the menu matches that search. Try &ldquo;matcha&rdquo;, &ldquo;croissant&rdquo; or &ldquo;latte&rdquo;.
                </div>
              ) : (
                <div className="menu-items">
                  {results.map((item) => (
                    <MenuItemRow key={item.id} item={item} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="menu-book">
              {MENU_CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                const items = state.menu.filter((item) => item.category === cat);
                return (
                  <section className="menu-chapter" id={`cat-${slugify(cat)}`} key={cat}>
                    <header className="menu-chapter-head" data-reveal>
                      <span className="menu-chapter-num">— {meta.num} —</span>
                      <h2 className="menu-chapter-title">{cat}</h2>
                      <p className="menu-chapter-blurb">
                        <em>{meta.blurb}</em>
                      </p>
                    </header>
                    <div className="menu-items">
                      {items.map((item) => (
                        <MenuItemRow key={item.id} item={item} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          <div className="cta-band menu-cta" data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cta-bg" src="/lab/cafe-pastry-case.webp" alt="" aria-hidden="true" />
            <div>
              <span className="kicker" style={{ color: "rgba(255,255,255,.6)" }}>
                Found something you want?
              </span>
              <h2 style={{ marginTop: 12 }}>
                Book the offer.
                <br />
                <em>Or save a table.</em>
              </h2>
            </div>
            <div>
              <p>Several menu regulars sit inside our offers at a lower price. Book one and choose pickup or dine-in.</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
                <Link href="/offers" className="btn btn-white">
                  See the offers
                </Link>
                <Link href="/reserve" className="btn btn-white-line">
                  Reserve a table
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function MenuItemRow({ item }: { item: MenuItem }) {
  return (
    <Link href={dishHref(item)} className={`menu-item ${item.available ? "" : "sold-out"}`} data-menu-item>
      <span className="menu-thumb">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt="" loading="lazy" decoding="async" />
      </span>
      <span className="menu-item-body">
        <span className="menu-item-line">
          <span className="menu-item-name">
            {item.name}
            {item.tag && <em className="menu-item-badge">{item.tag}</em>}
            {!item.available && <em className="menu-item-badge">Sold out</em>}
          </span>
          <span className="menu-dots" aria-hidden="true" />
          <span className="menu-item-price">{money(item.price)}</span>
        </span>
        <span className="menu-item-desc">{item.description}</span>
      </span>
    </Link>
  );
}
