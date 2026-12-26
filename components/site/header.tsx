"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarCheck, ChevronDown, Instagram, Menu, Phone, ShoppingBag, X } from "lucide-react";
import { Logo, TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";
import { useBagUI } from "@/components/site/cart-ui";
import { useLab } from "@/components/store-provider";
import { CATEGORY_META, LAB, MENU_CATEGORIES, NAV_LINKS, slugify, waLink } from "@/lib/site";

const MEGA_CARDS = [
  {
    href: "/offers",
    img: "/lab/spread-trio.webp",
    alt: "Three Coffee Lab drinks and three pastries on a tray",
    kicker: "Book it · Pick up or sit in",
    title: "The Lab Pair",
  },
  {
    href: "/menu#cat-matcha-chai",
    img: "/lab/drink-strawberry-matcha.webp",
    alt: "Strawberry Matcha in a branded Coffee Lab cup",
    kicker: "Whisked when you order",
    title: "Matcha Hour",
  },
];

export function Header() {
  const pathname = usePathname();
  const { state, cartCount } = useLab();
  const { openBag } = useBagUI();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const settings = state.settings;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setMega(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMega(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (menuOpen) {
      root.style.overflow = "hidden";
    } else {
      root.style.overflow = "";
    }
    return () => {
      root.style.overflow = "";
    };
  }, [menuOpen]);

  function openMega() {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setMega(true);
  }
  function scheduleCloseMega() {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(false), 140);
  }

  const wa = waLink("Hi The Coffee Lab! I'd like to ask about your offers and booking.", settings.whatsapp);

  return (
    <>
      <div className="announce" aria-label="Announcement">
        <div className="announce-track">
          <span>{settings.announcement}</span>
          <span>{LAB.hours}</span>
          <span>
            34-20 31st Ave, Astoria ·{" "}
            <a href={wa} target="_blank" rel="noreferrer">
              WhatsApp us
            </a>
          </span>
          <span aria-hidden="true">{settings.announcement}</span>
          <span aria-hidden="true">{LAB.hours}</span>
          <span aria-hidden="true">34-20 31st Ave, Astoria · WhatsApp us</span>
        </div>
      </div>

      <header className={`site-head ${scrolled ? "is-scrolled" : ""}`} onMouseLeave={scheduleCloseMega}>
        <div className="wrap">
          <div className="head-inner">
            <Logo />
            <span className="brand-tag">
              Specialty coffee
              <br />
              Astoria · NYC
            </span>

            <nav className="nav" aria-label="Main navigation">
              {NAV_LINKS.map((link) => {
                const isMenu = link.href === "/menu";
                const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <div
                    key={link.href}
                    onMouseEnter={() => (isMenu ? openMega() : scheduleCloseMega())}
                    onFocus={() => (isMenu ? openMega() : scheduleCloseMega())}
                  >
                    <Link
                      href={link.href}
                      className="nav-link"
                      data-active={active}
                      aria-haspopup={isMenu ? "true" : undefined}
                      aria-expanded={isMenu ? mega : undefined}
                      onClick={() => setMega(false)}
                    >
                      {link.label}
                      {isMenu && <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />}
                    </Link>
                  </div>
                );
              })}
            </nav>

            <div className="head-actions">
              <button type="button" className="icon-btn" onClick={openBag} aria-label={`Open your offer bag, ${cartCount} items`}>
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.9} />
                {cartCount > 0 && <span className="bag-count">{cartCount > 99 ? "99+" : cartCount}</span>}
              </button>
              <Link href="/offers" className="btn btn-ink btn-sm head-cta">
                Book an offer
                <span className="btn-ico">
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.3} />
                </span>
              </Link>
              <button type="button" className="icon-btn burger" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
                <Menu className="h-5 w-5" strokeWidth={1.9} />
              </button>
            </div>

            <div
              className={`mega ${mega ? "is-open" : ""}`}
              role="region"
              aria-label="Menu chapters"
              onMouseEnter={openMega}
              onMouseLeave={scheduleCloseMega}
              aria-hidden={!mega}
            >
              <div className="mega-grid">
                <div>
                  <div className="mega-head">
                    <span>Eight chapters · {state.menu.length} items</span>
                    <span>Pick a chapter, land straight on it</span>
                  </div>
                  <div className="mega-links">
                    {MENU_CATEGORIES.map((cat) => {
                      const meta = CATEGORY_META[cat];
                      const total = state.menu.filter((item) => item.category === cat).length;
                      return (
                        <Link key={cat} href={`/menu#cat-${slugify(cat)}`} className="mega-link" onClick={() => setMega(false)} tabIndex={mega ? 0 : -1}>
                          <span className="mega-num">{meta.num}</span>
                          <span className="mega-name">{cat}</span>
                          <span className="mega-count">{total}</span>
                          <ArrowUpRight className="mega-arrow" strokeWidth={2.2} aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
                <div className="mega-cards">
                  {MEGA_CARDS.map((card) => (
                    <Link key={card.href} href={card.href} className="mega-card" onClick={() => setMega(false)} tabIndex={mega ? 0 : -1}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={card.img} alt={card.alt} loading="lazy" decoding="async" />
                      <span className="mega-card-copy">
                        <small>{card.kicker}</small>
                        <strong>{card.title}</strong>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="mega-foot">
                <Link href="/menu" onClick={() => setMega(false)} tabIndex={mega ? 0 : -1}>
                  Open the full menu <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/offers" onClick={() => setMega(false)} tabIndex={mega ? 0 : -1}>
                  This week&apos;s offers <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/reserve" onClick={() => setMega(false)} tabIndex={mega ? 0 : -1}>
                  <CalendarCheck className="h-3.5 w-3.5" /> Reserve a table
                </Link>
                <span className="mega-note">Oat &amp; almond milk at no extra charge</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className={`mnav ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen} data-lenis-prevent>
        <div className="mnav-top">
          <Logo light />
          <button type="button" className="icon-btn" style={{ borderColor: "rgba(255,255,255,.28)", color: "#fff" }} aria-label="Close menu" onClick={() => setMenuOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="mnav-links" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="mnav-link" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
              <span>{link.num}</span>
              <span>{link.label}</span>
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          ))}
          <div className="mnav-chips">
            {MENU_CATEGORIES.map((cat) => (
              <Link key={cat} href={`/menu#cat-${slugify(cat)}`} className="mnav-chip" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
                {cat}
              </Link>
            ))}
          </div>
        </nav>
        <div className="mnav-actions">
          <Link href="/offers" className="btn btn-white btn-sm" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
            Book an offer
          </Link>
          <Link href="/reserve" className="btn btn-white-line btn-sm" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
            <CalendarCheck className="h-4 w-4" /> Reserve
          </Link>
        </div>
        <button
          type="button"
          className="btn btn-white-line btn-sm"
          style={{ marginTop: 8 }}
          onClick={() => {
            setMenuOpen(false);
            openBag();
          }}
          tabIndex={menuOpen ? 0 : -1}
        >
          <ShoppingBag className="h-4 w-4" /> Your offer bag {cartCount > 0 ? `(${cartCount})` : ""}
        </button>
        <div className="mnav-social">
          <a href={settings.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5" tabIndex={menuOpen ? 0 : -1}>
            <Instagram className="h-3.5 w-3.5" /> {LAB.instagramHandle}
          </a>
          <a href={settings.tiktok} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5" tabIndex={menuOpen ? 0 : -1}>
            <TikTokIcon className="h-3.5 w-3.5" /> {LAB.tiktokHandle}
          </a>
          <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5" tabIndex={menuOpen ? 0 : -1}>
            <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp
          </a>
          <a href={LAB.phoneHref} className="inline-flex items-center gap-1.5" tabIndex={menuOpen ? 0 : -1}>
            <Phone className="h-3.5 w-3.5" /> {LAB.phone}
          </a>
        </div>
      </div>
    </>
  );
}
