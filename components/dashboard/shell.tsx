"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ReceiptText,
  Settings as SettingsIcon,
  Star,
  Tag,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useLab } from "@/components/store-provider";

const AUTH_KEY = "lab-dash-auth";
const DEMO_EMAIL = "demo@thecoffeelabnyc.com";
const DEMO_PASSWORD = "coffeelab123";

const GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Service",
    items: [
      { href: "/dashboard/bookings", label: "Offer bookings", icon: ReceiptText, badge: "bookings" },
      { href: "/dashboard/reservations", label: "Table reservations", icon: CalendarDays, badge: "reservations" },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/dashboard/offers", label: "Offers", icon: Tag },
      { href: "/dashboard/menu", label: "Menu", icon: UtensilsCrossed },
      { href: "/dashboard/reviews", label: "Reviews", icon: Star },
    ],
  },
  {
    label: "System",
    items: [{ href: "/dashboard/settings", label: "Settings", icon: SettingsIcon }],
  },
];

const ALL_ITEMS = GROUPS.flatMap((group) => group.items);

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state } = useLab();
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    try {
      setAuthed(window.localStorage.getItem(AUTH_KEY) === "1");
    } catch {
      setAuthed(false);
    }
    setReady(true);
    setToday(new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }).format(new Date()));
  }, []);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  function signIn() {
    try {
      window.localStorage.setItem(AUTH_KEY, "1");
    } catch {
      // ignore
    }
    setAuthed(true);
  }
  function signOut() {
    try {
      window.localStorage.removeItem(AUTH_KEY);
    } catch {
      // ignore
    }
    setAuthed(false);
  }

  if (!ready) {
    return (
      <div className="dlogin">
        <div className="dlogin-card" style={{ textAlign: "center", padding: 40 }}>
          <p style={{ fontSize: 13, color: "#6f6c66" }}>Opening the staff dashboard…</p>
        </div>
      </div>
    );
  }

  if (!authed) return <DashboardLogin onSuccess={signIn} />;

  const badges: Record<string, number> = {
    bookings: state.bookings.filter((booking) => booking.status === "New" || booking.status === "Accepted").length,
    reservations: state.reservations.filter((reservation) => reservation.status === "Pending").length,
  };
  const current = ALL_ITEMS.find((item) => ("exact" in item && item.exact ? pathname === item.href : pathname.startsWith(item.href))) ?? ALL_ITEMS[0];

  return (
    <div className="dash">
      <div className="dash-mobile-bar">
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-wordmark-light.png" alt="The Coffee Lab" />
          <span className="dash-mobile-tag" style={{ fontFamily: "var(--font-mono)", fontSize: 8.5, letterSpacing: ".16em", color: "#8f96ff" }}>STAFF</span>
        </Link>
        <div style={{ display: "flex", gap: 8 }}>
          {badges.bookings + badges.reservations > 0 && (
            <span className="badge" style={{ background: "#2f5bff", color: "#fff", alignSelf: "center" }}>
              {badges.bookings + badges.reservations} open
            </span>
          )}
          <button type="button" onClick={() => setNavOpen(true)} aria-label="Open dashboard navigation">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className={`dash-overlay ${navOpen ? "is-open" : ""}`} onClick={() => setNavOpen(false)} aria-hidden="true" />

      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <aside className={`dash-side ${navOpen ? "is-open" : ""}`}>
          <div className="dash-logo">
            <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-wordmark-light.png" alt="The Coffee Lab" />
            </Link>
            <button type="button" className="d-ico-btn" style={{ marginLeft: "auto", display: "none", background: "rgba(255,255,255,.08)", borderColor: "transparent", color: "#fff" }} onClick={() => setNavOpen(false)} aria-label="Close navigation" data-close-nav>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div style={{ padding: "0 20px 12px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8.5, fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", color: "#8f96ff" }}>Staff dashboard · Astoria</span>
          </div>

          <nav className="dash-nav" aria-label="Dashboard navigation">
            {GROUPS.map((group) => (
              <div key={group.label} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <span className="dash-nav-label">{group.label}</span>
                {group.items.map((item) => {
                  const active = "exact" in item && item.exact ? pathname === item.href : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  const count = "badge" in item && item.badge ? badges[item.badge as string] : 0;
                  return (
                    <Link key={item.href} href={item.href} className={`dash-link ${active ? "is-active" : ""}`}>
                      <Icon strokeWidth={1.9} />
                      <span style={{ flex: 1 }}>{item.label}</span>
                      {count > 0 && <span className="count">{count}</span>}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="dash-side-foot">
            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "4px 6px 8px" }}>
              <span style={{ width: 32, height: 32, borderRadius: 99, background: "#2f5bff", display: "grid", placeItems: "center", fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700 }}>CL</span>
              <div>
                <p style={{ fontSize: 12, fontWeight: 700 }}>Coffee Lab team</p>
                <p style={{ fontSize: 10, color: "rgba(255,255,255,.45)" }}>Store manager access</p>
              </div>
            </div>
            <Link href="/" target="_blank">
              <ArrowUpRight className="h-4 w-4" /> View live website
            </Link>
            <button type="button" onClick={signOut}>
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </aside>

        <div className="dash-main">
          <header className="dash-top">
            <div className="crumb">
              <strong>Lab dashboard</strong>
              <span>/</span>
              <span>{current.label}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 12, color: "var(--d-muted)" }} suppressHydrationWarning>
                {today || "Today"}
              </span>
              <span style={{ width: 1, height: 20, background: "var(--d-line)" }} />
              <Link href="/" target="_blank" className="d-btn d-btn-ghost d-btn-sm">
                Open website <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </header>
          <main className="dash-content">{children}</main>
        </div>
      </div>
    </div>
  );
}

function DashboardLogin({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (email.trim().toLowerCase() === DEMO_EMAIL && password.trim() === DEMO_PASSWORD) {
      setError("");
      onSuccess();
      return;
    }
    setError("Wrong email or password. Use the demo account shown below.");
  }

  return (
    <div className="dlogin">
      <div style={{ position: "relative", zIndex: 1, width: "min(440px, 100%)" }}>
        <div className="dlogin-card">
          <div className="dlogin-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-circle.png" alt="" />
            <div>
              <strong>THE COFFEE LAB</strong>
              <small>Staff dashboard · Astoria</small>
            </div>
          </div>
          <h1>Lab dashboard</h1>
          <p className="dsub">For the team behind the counter: publish offers, manage bookings and tables, edit the menu and watch the numbers.</p>

          <div className="dlogin-demo">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8.5, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#6f6c66" }}>Demo account</span>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span style={{ color: "#6f6c66" }}>Email</span> <code>{DEMO_EMAIL}</code>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span style={{ color: "#6f6c66" }}>Password</span> <code>{DEMO_PASSWORD}</code>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail(DEMO_EMAIL);
                setPassword(DEMO_PASSWORD);
                setError("");
              }}
            >
              Fill the demo account
            </button>
          </div>

          <form onSubmit={submit}>
            <div className="d-field">
              <label htmlFor="dl-email">Email</label>
              <input id="dl-email" type="email" className="d-input" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
            </div>
            <div className="d-field">
              <label htmlFor="dl-pass">Password</label>
              <input id="dl-pass" type="password" className="d-input" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
            </div>
            {error && (
              <p style={{ background: "#fce6e0", color: "#a83622", borderRadius: 10, padding: "9px 12px", fontSize: 12 }} role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="d-btn d-btn-blue" style={{ height: 46, marginTop: 4 }}>
              Sign in <LogIn className="h-4 w-4" />
            </button>
          </form>

          <p style={{ marginTop: 14, textAlign: "center", fontSize: 11, color: "#8a877f" }}>
            Demo data is saved in this browser only.
          </p>
        </div>
        <Link href="/" className="dlogin-back" style={{ color: "rgba(255,255,255,.6)" }}>
          ← Back to the website
        </Link>
      </div>
    </div>
  );
}
