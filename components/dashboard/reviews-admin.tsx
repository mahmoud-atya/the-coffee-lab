"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Pencil, Plus, Save, Star, Trash2 } from "lucide-react";
import { Badge, DashHead, Modal, Toggle } from "@/components/dashboard/ui";
import { useLab } from "@/components/store-provider";
import { LAB } from "@/lib/site";
import type { SiteReview } from "@/lib/types";

interface ReviewDraft {
  id: string;
  name: string;
  meta: string;
  rating: number;
  quote: string;
  featured: boolean;
}

const BLANK: ReviewDraft = {
  id: "",
  name: "",
  meta: "Google review",
  rating: 5,
  quote: "",
  featured: false,
};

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

export function ReviewsAdmin() {
  const { state, hydrated, saveReview, removeReview, updateSettings, notify } = useLab();
  const [open, setOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [draft, setDraft] = useState<ReviewDraft>(BLANK);
  const [error, setError] = useState("");
  const [rating, setRating] = useState("4.2");
  const [count, setCount] = useState("251");

  useEffect(() => {
    if (!hydrated) return;
    setRating(String(state.settings.googleRating));
    setCount(String(state.settings.googleReviewCount));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  function openNew() {
    setDraft({ ...BLANK, id: `r-${Date.now().toString(36)}` });
    setIsNew(true);
    setError("");
    setOpen(true);
  }

  function openEdit(review: SiteReview) {
    setDraft({
      id: review.id,
      name: review.name,
      meta: review.meta,
      rating: review.rating,
      quote: review.quote,
      featured: Boolean(review.featured),
    });
    setIsNew(false);
    setError("");
    setOpen(true);
  }

  function set<K extends keyof ReviewDraft>(key: K, value: ReviewDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function submit() {
    if (draft.name.trim().length < 2) {
      setError("Add the guest name shown on the review.");
      return;
    }
    if (draft.quote.trim().length < 12) {
      setError("Add the review quote.");
      return;
    }
    const review: SiteReview = {
      id: draft.id,
      name: draft.name.trim(),
      initials: initialsOf(draft.name),
      meta: draft.meta.trim() || "Google review",
      rating: Math.min(5, Math.max(1, Math.round(Number(draft.rating) || 5))),
      quote: draft.quote.trim(),
      featured: draft.featured || undefined,
    };
    saveReview(review);
    setOpen(false);
    notify(isNew ? "Review added" : "Review updated", `${review.name} · ${review.rating}★`);
  }

  function handleDelete(review: SiteReview) {
    if (!window.confirm(`Delete the review from ${review.name}? It will disappear from the website immediately.`)) return;
    removeReview(review.id);
    notify("Review deleted", review.name);
  }

  function saveNumbers() {
    const nextRating = Math.min(5, Math.max(1, Number(rating) || 0));
    const nextCount = Math.max(0, Math.round(Number(count) || 0));
    updateSettings({ googleRating: Math.round(nextRating * 10) / 10, googleReviewCount: nextCount });
    notify("Google numbers saved", `${nextRating.toFixed(1)} · ${nextCount} reviews`);
  }

  if (!hydrated) return <DashHead title="Reviews" sub="Loading reviews…" />;

  const featuredCount = state.reviews.filter((review) => review.featured).length;

  return (
    <>
      <DashHead
        title="Reviews"
        sub="Full control of the reviews on the home page and the Google numbers shown across the site. Add, edit, feature or delete any quote."
        actions={
          <>
            <a href={LAB.reviewsUrl} target="_blank" rel="noreferrer" className="d-btn d-btn-primary d-btn-sm">
              Open Google listing <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button type="button" className="d-btn d-btn-blue" onClick={openNew}>
              <Plus className="h-4 w-4" /> New review
            </button>
          </>
        }
      />

      <div className="dash-kpis">
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Google rating</span>
            <span className="kpi-ico tone-amber">
              <Star className="h-4 w-4" fill="currentColor" />
            </span>
          </div>
          <p className="kpi-val">{state.settings.googleRating.toFixed(1)}</p>
          <div className="kpi-foot">out of 5 on Google Maps</div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Total reviews</span>
          </div>
          <p className="kpi-val">{state.settings.googleReviewCount}</p>
          <div className="kpi-foot">public Google reviews</div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Quoted on site</span>
          </div>
          <p className="kpi-val">{state.reviews.length}</p>
          <div className="kpi-foot">{featuredCount} featured first</div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Price range</span>
          </div>
          <p className="kpi-val" style={{ fontSize: "1.6rem" }}>
            $10–20
          </p>
          <div className="kpi-foot">per person · Google listing</div>
        </div>
      </div>

      <div className="dash-card" style={{ marginBottom: 14 }}>
        <div className="dash-card-h">
          <div>
            <h3>Google listing numbers</h3>
            <p>The rating and review count shown in the hero, the reviews section and every dish page.</p>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <div className="d-field" style={{ width: 150 }}>
            <label htmlFor="rv-rating">Rating (1–5)</label>
            <input id="rv-rating" className="d-input" type="number" step="0.1" min="1" max="5" value={rating} onChange={(event) => setRating(event.target.value)} />
          </div>
          <div className="d-field" style={{ width: 170 }}>
            <label htmlFor="rv-count">Total reviews</label>
            <input id="rv-count" className="d-input" type="number" min="0" step="1" value={count} onChange={(event) => setCount(event.target.value)} />
          </div>
          <button type="button" className="d-btn d-btn-blue" onClick={saveNumbers}>
            <Save className="h-4 w-4" /> Save numbers
          </button>
        </div>
      </div>

      <div className="dash-grid-2">
        {state.reviews.map((review) => (
          <div className="dash-card" key={review.id}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 38, height: 38, borderRadius: 99, background: "#15161a", color: "#fff", display: "grid", placeItems: "center", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700 }}>{review.initials}</span>
                <div>
                  <strong style={{ display: "block", fontSize: 13.5 }}>{review.name}</strong>
                  <span style={{ fontSize: 11, color: "var(--d-muted)" }}>{review.meta}</span>
                </div>
              </div>
              <span style={{ display: "inline-flex", gap: 2, color: "#e89a2c" }} aria-label={`${review.rating} out of 5`}>
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-3.5 w-3.5" fill={index < review.rating ? "currentColor" : "none"} strokeWidth={1.4} />
                ))}
              </span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "#3a3a3a" }}>&ldquo;{review.quote}&rdquo;</p>
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <Badge tone={review.featured ? "green" : "neutral"} dot={review.featured}>
                {review.featured ? "Featured first" : "In review rail"}
              </Badge>
              <div className="d-actions">
                <button type="button" className="d-ico-btn" onClick={() => openEdit(review)} aria-label={`Edit the review from ${review.name}`} title="Edit">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button type="button" className="d-ico-btn is-danger" onClick={() => handleDelete(review)} aria-label={`Delete the review from ${review.name}`} title="Delete">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {state.reviews.length === 0 && <p className="d-empty">No reviews yet. Add the first one with “New review”.</p>}

      <div className="dash-card" style={{ marginTop: 14 }}>
        <div className="dash-card-h">
          <div>
            <h3>How reviews reach the website</h3>
            <p>Nothing here is invented — the starting quotes are copied from the public Google listing and kept short.</p>
          </div>
        </div>
        <p style={{ fontSize: 13, lineHeight: 1.65, color: "var(--d-muted)", maxWidth: 820 }}>
          Featured reviews appear first in the home page rail and are used to fill dish pages when a dish has no matching review.
          Each dish can also carry its own reviews — edit them from the Menu → Edit dish dialog.
        </p>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={isNew ? "New review" : "Edit review"}
        subtitle="Shown in the home page review rail and on dish pages."
        footer={
          <>
            <button type="button" className="d-btn d-btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="button" className="d-btn d-btn-blue" onClick={submit}>
              {isNew ? "Add review" : "Save changes"}
            </button>
          </>
        }
      >
        <div className="d-form-grid">
          <div className="d-field">
            <label htmlFor="rv-name">Guest name</label>
            <input id="rv-name" className="d-input" value={draft.name} onChange={(event) => set("name", event.target.value)} placeholder="e.g. Briannie J." />
          </div>
          <div className="d-field">
            <label htmlFor="rv-meta">Source line</label>
            <input id="rv-meta" className="d-input" value={draft.meta} onChange={(event) => set("meta", event.target.value)} placeholder="Google review" />
          </div>
          <div className="d-field">
            <label htmlFor="rv-stars">Rating</label>
            <select id="rv-stars" className="d-input" value={draft.rating} onChange={(event) => set("rating", Number(event.target.value))}>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} ★
                </option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label>Placement</label>
            <div style={{ display: "flex", alignItems: "center", gap: 10, height: 42, fontSize: 12.5, fontWeight: 600 }}>
              <Toggle checked={draft.featured} label="Feature this review first" onChange={(next) => set("featured", next)} /> Feature first on home
            </div>
          </div>
          <div className="d-field full">
            <label htmlFor="rv-quote">Quote</label>
            <textarea id="rv-quote" className="d-input" value={draft.quote} onChange={(event) => set("quote", event.target.value)} placeholder="What did the guest say?" />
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
