"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useLab } from "@/components/store-provider";
import { MenuCard } from "@/components/ui/menu-card";
import { CATEGORY_META, MENU_CATEGORIES, slugify } from "@/lib/site";
import type { MenuCategory } from "@/lib/types";

type Chapter = "all" | MenuCategory;

export function MenuPage() {
  const { state } = useLab();
  const [query, setQuery] = useState("");
  const [chapter, setChapter] = useState<Chapter>("all");
  const firstRender = useRef(true);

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

  /* After a filter or search change, show the cards that are in the page right away.
     The scroll reveal already ran for the old list, so new cards must not stay hidden. */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.querySelectorAll<HTMLElement>(".menu-card").forEach((card) => {
      card.style.opacity = "1";
      card.style.transform = "none";
    });
    document.querySelectorAll<HTMLElement>(".menu-book [data-reveal]").forEach((block) => {
      block.style.opacity = "1";
      block.style.transform = "none";
    });
  }, [chapter, normalized]);

  const chapters = MENU_CATEGORIES.filter((cat) => chapter === "all" || cat === chapter);
  const totalItems = state.menu.length;
  const countFor = (cat: MenuCategory) => state.menu.filter((item) => item.category === cat).length;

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
          <div className="menu-filter-bar" role="tablist" aria-label="Filter the menu by chapter">
            <button
              type="button"
              role="tab"
              aria-selected={chapter === "all"}
              className={`menu-filter ${chapter === "all" ? "is-active" : ""}`}
              onClick={(event) => {
                setChapter("all");
                event.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
              }}
            >
              Everything <span>{totalItems}</span>
            </button>
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={chapter === cat}
                className={`menu-filter ${chapter === cat ? "is-active" : ""}`}
                onClick={(event) => {
                  setChapter(cat);
                  event.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                }}
              >
                {cat} <span>{countFor(cat)}</span>
              </button>
            ))}
          </div>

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
                <div className="menu-grid">
                  {results.map((item) => (
                    <MenuCard key={item.id} item={item} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="menu-book">
              {chapters.map((cat) => {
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
                    <div className="menu-grid">
                      {items.map((item) => (
                        <MenuCard key={item.id} item={item} />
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
