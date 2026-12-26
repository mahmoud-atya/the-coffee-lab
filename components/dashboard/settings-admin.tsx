"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { DashHead, Toggle } from "@/components/dashboard/ui";
import { useLab } from "@/components/store-provider";
import { PHOTO_LIBRARY } from "@/lib/menu-images";
import type { Settings } from "@/lib/types";

export function SettingsAdmin() {
  const { state, hydrated, updateSettings, resetDemo, notify } = useLab();
  const [draft, setDraft] = useState<Settings>(state.settings);

  useEffect(() => {
    if (hydrated) setDraft(state.settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function save() {
    updateSettings({
      ...draft,
      whatsapp: draft.whatsapp.replace(/[^\d]/g, ""),
      leadMinutes: Math.max(0, Number(draft.leadMinutes) || 0),
    });
    notify("Settings saved", "The website is using the new details.");
  }

  function reset() {
    if (!window.confirm("Reset all demo data? Offers, bookings, reservations, menu edits and settings go back to the sample state.")) return;
    resetDemo();
    notify("Demo data reset", "Everything is back to the starting state.");
  }

  if (!hydrated) return <DashHead title="Settings" sub="Loading settings…" />;

  return (
    <>
      <DashHead
        title="Settings"
        sub="The café details that power the banner, the WhatsApp booking links and the booking rules on the website."
        actions={
          <button type="button" className="d-btn d-btn-blue" onClick={save}>
            <Save className="h-4 w-4" /> Save settings
          </button>
        }
      />

      <div className="dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Booking rules</h3>
              <p>How the offer bag and reservations behave</p>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, padding: "12px 14px", borderRadius: 12, background: "#f7f5f0" }}>
              <div>
                <strong style={{ display: "block", fontSize: 13 }}>Accept online bookings</strong>
                <span style={{ fontSize: 11.5, color: "var(--d-muted)" }}>When off, guests are asked to book on WhatsApp instead.</span>
              </div>
              <Toggle checked={draft.acceptingBookings} label="Accept online bookings" onChange={(next) => set("acceptingBookings", next)} />
            </div>
            <div className="d-field">
              <label htmlFor="st-announce">Announcement bar</label>
              <input id="st-announce" className="d-input" value={draft.announcement} onChange={(event) => set("announcement", event.target.value)} />
            </div>
            <div className="d-field">
              <label htmlFor="st-lead">Minimum notice for bookings (minutes)</label>
              <input id="st-lead" className="d-input" type="number" min="0" value={draft.leadMinutes} onChange={(event) => set("leadMinutes", Number(event.target.value))} />
            </div>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-h">
            <div>
              <h3>Contact &amp; social</h3>
              <p>Shown in the header, footer and every WhatsApp button</p>
            </div>
          </div>
          <div className="d-form-grid">
            <div className="d-field">
              <label htmlFor="st-phone">Phone</label>
              <input id="st-phone" className="d-input" value={draft.phone} onChange={(event) => set("phone", event.target.value)} />
            </div>
            <div className="d-field">
              <label htmlFor="st-wa">WhatsApp number (digits, with country code)</label>
              <input id="st-wa" className="d-input" value={draft.whatsapp} onChange={(event) => set("whatsapp", event.target.value)} />
            </div>
            <div className="d-field full">
              <label htmlFor="st-email">Email</label>
              <input id="st-email" className="d-input" value={draft.email} onChange={(event) => set("email", event.target.value)} />
            </div>
            <div className="d-field full">
              <label htmlFor="st-ig">Instagram URL</label>
              <input id="st-ig" className="d-input" value={draft.instagram} onChange={(event) => set("instagram", event.target.value)} />
            </div>
            <div className="d-field full">
              <label htmlFor="st-tt">TikTok URL</label>
              <input id="st-tt" className="d-input" value={draft.tiktok} onChange={(event) => set("tiktok", event.target.value)} />
            </div>
            <div className="d-field full">
              <label htmlFor="st-map">Google Maps URL</label>
              <input id="st-map" className="d-input" value={draft.mapUrl} onChange={(event) => set("mapUrl", event.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="dash-card" style={{ marginTop: 14 }}>
        <div className="dash-card-h">
          <div>
            <h3>Home hero background</h3>
            <p>The full-width café photo behind the headline at the top of the home page.</p>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-start" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={draft.heroImage || "/lab/cafe-evening.webp"}
            alt=""
            style={{ width: 240, height: 140, objectFit: "cover", borderRadius: 12, flex: "none", border: "1px solid var(--d-line)" }}
          />
          <div style={{ flex: "1 1 320px", minWidth: 0 }}>
            <div className="d-field">
              <label htmlFor="st-hero">Background image URL</label>
              <input
                id="st-hero"
                className="d-input"
                value={draft.heroImage.startsWith("data:") ? "" : draft.heroImage}
                placeholder={draft.heroImage.startsWith("data:") ? "Uploaded photo — paste a URL to replace it" : "/lab/cafe-evening.webp or https://…"}
                onChange={(event) => set("heroImage", event.target.value)}
              />
            </div>
            <div className="d-photo-grid" style={{ marginTop: 10, maxHeight: 168, overflowY: "auto", paddingRight: 4 }}>
              {PHOTO_LIBRARY.map((photo) => (
                <button
                  key={photo.src}
                  type="button"
                  className={`d-photo ${draft.heroImage === photo.src ? "is-active" : ""}`}
                  onClick={() => set("heroImage", photo.src)}
                  title={photo.label}
                  aria-label={`Use hero photo: ${photo.label}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="dash-card" style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <strong style={{ display: "block", fontSize: 13 }}>Demo data</strong>
          <span style={{ fontSize: 12, color: "var(--d-muted)" }}>
            Bookings, offers and menu edits in this demo are stored in this browser (localStorage). Reset to start clean.
          </span>
        </div>
        <button type="button" className="d-btn d-btn-danger" onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Reset demo data
        </button>
      </div>
    </>
  );
}
