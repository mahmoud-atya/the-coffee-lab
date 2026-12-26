"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, DashHead, Modal, Toggle } from "@/components/dashboard/ui";
import { useLab } from "@/components/store-provider";
import { PHOTO_LIBRARY } from "@/lib/menu-images";
import { OFFER_CATEGORIES, money, slugify } from "@/lib/site";
import type { Offer, OfferCategory } from "@/lib/types";

interface OfferDraft {
  id: string;
  title: string;
  kicker: string;
  description: string;
  includesText: string;
  price: string;
  compareAt: string;
  image: string;
  badge: string;
  category: OfferCategory;
  prepMinutes: string;
  active: boolean;
  featured: boolean;
  sold: number;
}

const BLANK: OfferDraft = {
  id: "",
  title: "",
  kicker: "",
  description: "",
  includesText: "",
  price: "",
  compareAt: "",
  image: "/lab/spread-trio.webp",
  badge: "",
  category: "Coffee",
  prepMinutes: "10",
  active: true,
  featured: false,
  sold: 0,
};

export function OffersAdmin() {
  const { state, hydrated, saveOffer, removeOffer, toggleOffer, notify } = useLab();
  const [open, setOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [draft, setDraft] = useState<OfferDraft>(BLANK);
  const [error, setError] = useState("");

  function openNew() {
    setDraft({ ...BLANK, id: `off-${Date.now()}` });
    setIsNew(true);
    setError("");
    setOpen(true);
  }

  function openEdit(offer: Offer) {
    setDraft({
      id: offer.id,
      title: offer.title,
      kicker: offer.kicker,
      description: offer.description,
      includesText: offer.includes.join("\n"),
      price: String(offer.price),
      compareAt: String(offer.compareAt),
      image: offer.image,
      badge: offer.badge || "",
      category: offer.category,
      prepMinutes: String(offer.prepMinutes),
      active: offer.active,
      featured: offer.featured,
      sold: offer.sold,
    });
    setIsNew(false);
    setError("");
    setOpen(true);
  }

  function set<K extends keyof OfferDraft>(key: K, value: OfferDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function submit() {
    const price = Number(draft.price);
    const compareAt = Number(draft.compareAt || draft.price);
    if (draft.title.trim().length < 3) {
      setError("Give the offer a title of at least 3 characters.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a valid offer price.");
      return;
    }
    if (!Number.isFinite(compareAt) || compareAt < price) {
      setError("The compare-at price should be the same as or higher than the offer price.");
      return;
    }
    const includes = draft.includesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (!includes.length) {
      setError("Add at least one line describing what is inside the offer.");
      return;
    }
    const offer: Offer = {
      id: draft.id,
      slug: slugify(draft.title),
      title: draft.title.trim(),
      kicker: draft.kicker.trim() || "House offer",
      description: draft.description.trim(),
      includes,
      price,
      compareAt,
      image: draft.image,
      badge: draft.badge.trim() || undefined,
      category: draft.category,
      prepMinutes: Math.max(1, Number(draft.prepMinutes) || 10),
      active: draft.active,
      featured: draft.featured,
      sold: draft.sold,
    };
    saveOffer(offer);
    setOpen(false);
    notify(isNew ? "Offer published" : "Offer updated", `${offer.title} · ${money(offer.price)}`);
  }

  function handleDelete(offer: Offer) {
    if (!window.confirm(`Delete "${offer.title}"? Guests will no longer see it on the website.`)) return;
    removeOffer(offer.id);
    notify("Offer deleted", offer.title);
  }

  if (!hydrated) return <DashHead title="Offers" sub="Loading offers…" />;

  return (
    <>
      <DashHead
        title="Offers"
        sub="Publish, pause, edit or remove the offers guests can book on the website. Anything switched off disappears from the site instantly."
        actions={
          <button type="button" className="d-btn d-btn-blue" onClick={openNew}>
            <Plus className="h-4 w-4" /> New offer
          </button>
        }
      />

      <div className="dash-card">
        <div className="dash-table-wrap">
          <table className="dash-table" style={{ minWidth: 860 }}>
            <thead>
              <tr>
                <th>Offer</th>
                <th>Category</th>
                <th>Price</th>
                <th>Prep</th>
                <th>Booked</th>
                <th>Featured</th>
                <th>Live</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.offers.map((offer) => (
                <tr key={offer.id} style={offer.active ? undefined : { opacity: 0.6 }}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={offer.image} alt="" className="dash-thumb" />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                          {offer.title}
                          {offer.badge && <Badge tone="violet">{offer.badge}</Badge>}
                        </div>
                        <div className="muted">{offer.kicker}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Badge tone={offer.category === "Coffee" ? "blue" : offer.category === "Matcha" ? "green" : offer.category === "Brunch" ? "amber" : offer.category === "Iced" ? "teal" : "violet"}>{offer.category}</Badge>
                  </td>
                  <td>
                    <strong>{money(offer.price)}</strong>
                    <div className="muted">
                      <s>{money(offer.compareAt)}</s>
                    </div>
                  </td>
                  <td>{offer.prepMinutes} min</td>
                  <td>{offer.sold}</td>
                  <td>
                    <Badge tone={offer.featured ? "amber" : "neutral"}>{offer.featured ? "On home" : "—"}</Badge>
                  </td>
                  <td>
                    <Toggle
                      checked={offer.active}
                      label={`${offer.title} live on website`}
                      onChange={(next) => {
                        toggleOffer(offer.id, next);
                        notify(next ? "Offer is live" : "Offer paused", offer.title);
                      }}
                    />
                  </td>
                  <td>
                    <div className="d-actions">
                      <button type="button" className="d-ico-btn" onClick={() => openEdit(offer)} aria-label={`Edit ${offer.title}`} title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" className="d-ico-btn is-danger" onClick={() => handleDelete(offer)} aria-label={`Delete ${offer.title}`} title="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        wide
        title={isNew ? "New offer" : "Edit offer"}
        subtitle="Shown on the home page, the offers page and in the booking bag."
        footer={
          <>
            <button type="button" className="d-btn d-btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="button" className="d-btn d-btn-blue" onClick={submit}>
              {isNew ? "Publish offer" : "Save changes"}
            </button>
          </>
        }
      >
        <div className="d-form-grid">
          <div className="d-field">
            <label htmlFor="of-title">Title</label>
            <input id="of-title" className="d-input" value={draft.title} onChange={(event) => set("title", event.target.value)} placeholder="e.g. The Study Break" />
          </div>
          <div className="d-field">
            <label htmlFor="of-kicker">Kicker (small line)</label>
            <input id="of-kicker" className="d-input" value={draft.kicker} onChange={(event) => set("kicker", event.target.value)} placeholder="For two · weekday mornings" />
          </div>
          <div className="d-field">
            <label htmlFor="of-cat">Category</label>
            <select id="of-cat" className="d-input" value={draft.category} onChange={(event) => set("category", event.target.value as OfferCategory)}>
              {OFFER_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label htmlFor="of-badge">Badge (optional)</label>
            <input id="of-badge" className="d-input" value={draft.badge} onChange={(event) => set("badge", event.target.value)} placeholder="Most booked" />
          </div>
          <div className="d-field">
            <label htmlFor="of-price">Offer price ($)</label>
            <input id="of-price" className="d-input" type="number" step="0.25" min="0" value={draft.price} onChange={(event) => set("price", event.target.value)} placeholder="17" />
          </div>
          <div className="d-field">
            <label htmlFor="of-compare">Compare-at price ($)</label>
            <input id="of-compare" className="d-input" type="number" step="0.25" min="0" value={draft.compareAt} onChange={(event) => set("compareAt", event.target.value)} placeholder="20.75" />
          </div>
          <div className="d-field">
            <label htmlFor="of-prep">Prep time (minutes)</label>
            <input id="of-prep" className="d-input" type="number" min="1" value={draft.prepMinutes} onChange={(event) => set("prepMinutes", event.target.value)} />
          </div>
          <div className="d-field">
            <label>Visibility</label>
            <div style={{ display: "flex", alignItems: "center", gap: 18, height: 42 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 600 }}>
                <Toggle checked={draft.active} label="Live on website" onChange={(next) => set("active", next)} /> Live on website
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 600 }}>
                <Toggle checked={draft.featured} label="Feature on home" onChange={(next) => set("featured", next)} /> Feature on home
              </span>
            </div>
          </div>
          <div className="d-field full">
            <label htmlFor="of-desc">Short description</label>
            <textarea id="of-desc" className="d-input" value={draft.description} onChange={(event) => set("description", event.target.value)} placeholder="What makes this offer worth booking?" />
          </div>
          <div className="d-field full">
            <label htmlFor="of-inc">What is included (one line each)</label>
            <textarea id="of-inc" className="d-input" value={draft.includesText} onChange={(event) => set("includesText", event.target.value)} placeholder={"2 signature lattes\n1 butter croissant or banana bread"} />
          </div>
          <div className="d-field full">
            <label>Photo · pick from the real café archive</label>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={draft.image} alt="" style={{ width: 96, height: 96, borderRadius: 12, objectFit: "cover", flex: "none", border: "1px solid var(--d-line)" }} />
              <div className="d-photo-grid" style={{ flex: 1, maxHeight: 168, overflowY: "auto", paddingRight: 4 }}>
                {PHOTO_LIBRARY.map((photo) => (
                  <button key={photo.src} type="button" className={`d-photo ${draft.image === photo.src ? "is-active" : ""}`} onClick={() => set("image", photo.src)} title={photo.label} aria-label={`Use photo: ${photo.label}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        {error && (
          <p style={{ background: "var(--d-red-soft)", color: "#a83622", borderRadius: 10, padding: "9px 12px", fontSize: 12.5, marginTop: 12 }} role="alert">
            {error}
          </p>
        )}
      </Modal>
    </>
  );
}
