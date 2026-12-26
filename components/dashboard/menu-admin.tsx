"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Badge, DashHead, Modal, Toggle } from "@/components/dashboard/ui";
import { useLab } from "@/components/store-provider";
import { dishHref } from "@/lib/data/dish";
import { CATEGORY_FALLBACK_IMAGE, PHOTO_LIBRARY } from "@/lib/menu-images";
import { CATEGORY_META, MENU_CATEGORIES, money } from "@/lib/site";
import type { DishReview, MenuCategory, MenuItem } from "@/lib/types";

interface DishReviewDraft {
  id: string;
  name: string;
  rating: number;
  quote: string;
  meta: string;
}

interface DishDraft {
  id: string;
  name: string;
  category: MenuCategory;
  price: string;
  description: string;
  ingredientsText: string;
  image: string;
  tag: string;
  calories: string;
  signature: boolean;
  available: boolean;
  reviews: DishReviewDraft[];
}

const BLANK: DishDraft = {
  id: "",
  name: "",
  category: "Signature Lattes",
  price: "",
  description: "",
  ingredientsText: "",
  image: "/lab/drinks-counter-duo.webp",
  tag: "",
  calories: "",
  signature: false,
  available: true,
  reviews: [],
};

function toDraft(item: MenuItem): DishDraft {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    price: String(item.price),
    description: item.description,
    ingredientsText: (item.ingredients ?? []).join("\n"),
    image: item.image || CATEGORY_FALLBACK_IMAGE[item.category] || "/lab/cafe-pastry-display.webp",
    tag: item.tag || "",
    calories: item.calories ? String(item.calories) : "",
    signature: Boolean(item.signature),
    available: item.available,
    reviews: (item.reviews ?? []).map((review) => ({
      id: review.id,
      name: review.name,
      rating: review.rating,
      quote: review.quote,
      meta: review.meta || "",
    })),
  };
}

/** Reads an uploaded photo, scales it to 1200px max and returns a compact JPEG data URL. */
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1200;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not prepare the image."));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("That file is not a valid image."));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function MenuAdmin() {
  const { state, hydrated, addMenuItem, updateMenuItem, removeMenuItem, notify } = useLab();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<MenuCategory | "All">("All");
  const [open, setOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [draft, setDraft] = useState<DishDraft>(BLANK);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.menu.filter(
      (item) => (cat === "All" || item.category === cat) && (!q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)),
    );
  }, [state.menu, cat, query]);

  function openNew() {
    setDraft({ ...BLANK, id: `m-custom-${Date.now().toString(36)}`, reviews: [] });
    setIsNew(true);
    setError("");
    setOpen(true);
  }

  function openEdit(item: MenuItem) {
    setDraft(toDraft(item));
    setIsNew(false);
    setError("");
    setOpen(true);
  }

  function set<K extends keyof DishDraft>(key: K, value: DishDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function setCategory(category: MenuCategory) {
    setDraft((prev) => ({
      ...prev,
      category,
      image: !prev.image || PHOTO_LIBRARY.some((photo) => photo.src === prev.image) ? prev.image : CATEGORY_FALLBACK_IMAGE[category] || prev.image,
    }));
  }

  function addReview() {
    setDraft((prev) => ({
      ...prev,
      reviews: [...prev.reviews, { id: `rev-${Date.now().toString(36)}`, name: "", rating: 5, quote: "", meta: "Google review" }],
    }));
  }

  function updateReview(id: string, patch: Partial<DishReviewDraft>) {
    setDraft((prev) => ({ ...prev, reviews: prev.reviews.map((review) => (review.id === id ? { ...review, ...patch } : review)) }));
  }

  function removeReview(id: string) {
    setDraft((prev) => ({ ...prev, reviews: prev.reviews.filter((review) => review.id !== id) }));
  }

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImage(file);
      set("image", dataUrl);
      setError("");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not read the image.");
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    const price = Number(draft.price);
    if (draft.name.trim().length < 2) {
      setError("Give the dish a name of at least 2 characters.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a valid price for this dish.");
      return;
    }
    if (draft.description.trim().length < 3) {
      setError("Add a short description for the dish.");
      return;
    }
    const ingredients = draft.ingredientsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const reviews: DishReview[] = draft.reviews
      .filter((review) => review.name.trim() && review.quote.trim())
      .map((review) => ({
        id: review.id,
        name: review.name.trim(),
        rating: Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5))),
        quote: review.quote.trim(),
        meta: review.meta.trim() || "Google review",
      }));
    const calories = Number(draft.calories);
    const item: MenuItem = {
      id: draft.id,
      name: draft.name.trim(),
      description: draft.description.trim(),
      price,
      category: draft.category,
      available: draft.available,
      signature: draft.signature || undefined,
      calories: draft.calories.trim() && Number.isFinite(calories) && calories > 0 ? Math.round(calories) : undefined,
      tag: draft.tag.trim() || undefined,
      image: draft.image.trim() || CATEGORY_FALLBACK_IMAGE[draft.category],
      ingredients: ingredients.length ? ingredients : undefined,
      reviews: reviews.length ? reviews : undefined,
    };
    if (isNew) {
      addMenuItem(item);
    } else {
      updateMenuItem(item.id, item);
    }
    setOpen(false);
    notify(isNew ? "Dish added to the menu" : "Dish updated", `${item.name} · ${money(item.price)}`);
  }

  function handleDelete(item: MenuItem) {
    if (!window.confirm(`Delete "${item.name}" from the menu? It will disappear from the website immediately.`)) return;
    removeMenuItem(item.id);
    notify("Dish deleted", item.name);
  }

  if (!hydrated) return <DashHead title="Menu" sub="Loading the menu…" />;

  const unavailable = state.menu.filter((item) => !item.available).length;

  return (
    <>
      <DashHead
        title="Menu"
        sub="Full control of every dish: add or delete items, edit names, descriptions, ingredients, photos, prices, tags, reviews and availability. Changes go live on the website immediately."
        actions={
          <>
            <Badge tone="green" dot>
              {state.menu.length - unavailable} available
            </Badge>
            <button type="button" className="d-btn d-btn-blue" onClick={openNew}>
              <Plus className="h-4 w-4" /> New dish
            </button>
          </>
        }
      />

      <div className="dash-kpis" style={{ marginBottom: 14 }}>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Menu items</span>
          </div>
          <p className="kpi-val">{state.menu.length}</p>
          <div className="kpi-foot">across {MENU_CATEGORIES.length} chapters</div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Sold out today</span>
          </div>
          <p className="kpi-val">{unavailable}</p>
          <div className="kpi-foot">hidden as sold out on the site</div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">House favourites</span>
          </div>
          <p className="kpi-val">{state.menu.filter((item) => item.signature).length}</p>
          <div className="kpi-foot">shown in the home preview</div>
        </div>
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Average price</span>
          </div>
          <p className="kpi-val">{money(state.menu.reduce((sum, item) => sum + item.price, 0) / Math.max(1, state.menu.length))}</p>
          <div className="kpi-foot">across the full menu</div>
        </div>
      </div>

      <div className="dash-card">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div className="chips">
            <button type="button" className={`d-btn d-btn-sm ${cat === "All" ? "d-btn-primary" : "d-btn-ghost"}`} style={{ borderRadius: 999 }} onClick={() => setCat("All")}>
              All <span style={{ opacity: 0.6 }}>{state.menu.length}</span>
            </button>
            {MENU_CATEGORIES.map((category) => (
              <button key={category} type="button" className={`d-btn d-btn-sm ${cat === category ? "d-btn-primary" : "d-btn-ghost"}`} style={{ borderRadius: 999 }} onClick={() => setCat(category)}>
                {category}
              </button>
            ))}
          </div>
          <div style={{ position: "relative", flex: "1 1 200px", maxWidth: 260 }}>
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" style={{ color: "var(--d-muted)" }} aria-hidden="true" />
            <input className="d-input" style={{ paddingLeft: 34, height: 38, borderRadius: 999 }} placeholder="Search dishes…" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search menu" />
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="d-empty">No menu items match that search.</p>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table" style={{ minWidth: 980 }}>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Chapter</th>
                  <th>Price ($)</th>
                  <th>Tag</th>
                  <th>Available</th>
                  <th>Page</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((item) => (
                  <tr key={item.id} style={item.available ? undefined : { opacity: 0.6 }}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image} alt="" className="dash-thumb" />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            {item.name}
                            {item.signature && <Badge tone="violet">Favourite</Badge>}
                          </div>
                          <div className="muted" style={{ maxWidth: 340, whiteSpace: "normal" }}>
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone="neutral">{item.category}</Badge>
                    </td>
                    <td>
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        className="d-input"
                        style={{ width: 92, height: 36 }}
                        value={item.price}
                        aria-label={`Price for ${item.name}`}
                        onChange={(event) => updateMenuItem(item.id, { price: Math.max(0, Number(event.target.value) || 0) })}
                        onBlur={() => notify("Price updated", `${item.name} · ${money(item.price)}`)}
                      />
                    </td>
                    <td>{item.tag ? <Badge tone="amber">{item.tag}</Badge> : <span className="muted">—</span>}</td>
                    <td>
                      <Toggle
                        checked={item.available}
                        label={`${item.name} available`}
                        onChange={(next) => {
                          updateMenuItem(item.id, { available: next });
                          notify(next ? "Back on the menu" : "Marked as sold out", item.name);
                        }}
                      />
                    </td>
                    <td>
                      <Link href={dishHref(item)} target="_blank" className="d-ico-btn" aria-label={`Open the ${item.name} page`} title="Open dish page">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                    <td>
                      <div className="d-actions">
                        <button type="button" className="d-ico-btn" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`} title="Edit">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" className="d-ico-btn is-danger" onClick={() => handleDelete(item)} aria-label={`Delete ${item.name}`} title="Delete">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        wide
        title={isNew ? "New dish" : "Edit dish"}
        subtitle="Shown on the menu page, the home preview and its own product page with photo, ingredients and reviews."
        footer={
          <>
            <button type="button" className="d-btn d-btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="button" className="d-btn d-btn-blue" onClick={submit}>
              {isNew ? "Add dish to menu" : "Save changes"}
            </button>
          </>
        }
      >
        <div className="d-form-grid">
          <div className="d-field">
            <label htmlFor="di-name">Dish name</label>
            <input id="di-name" className="d-input" value={draft.name} onChange={(event) => set("name", event.target.value)} placeholder="e.g. Honey Lavender Latte" />
          </div>
          <div className="d-field">
            <label htmlFor="di-cat">Chapter</label>
            <select id="di-cat" className="d-input" value={draft.category} onChange={(event) => setCategory(event.target.value as MenuCategory)}>
              {MENU_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_META[category].num} · {category}
                </option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label htmlFor="di-price">Price ($)</label>
            <input id="di-price" className="d-input" type="number" step="0.25" min="0" value={draft.price} onChange={(event) => set("price", event.target.value)} placeholder="6.50" />
          </div>
          <div className="d-field">
            <label htmlFor="di-tag">Tag (optional)</label>
            <input id="di-tag" className="d-input" value={draft.tag} onChange={(event) => set("tag", event.target.value)} placeholder="Best seller" />
          </div>
          <div className="d-field">
            <label htmlFor="di-cal">Calories (optional)</label>
            <input id="di-cal" className="d-input" type="number" min="0" value={draft.calories} onChange={(event) => set("calories", event.target.value)} placeholder="220" />
          </div>
          <div className="d-field">
            <label>Visibility</label>
            <div style={{ display: "flex", alignItems: "center", gap: 18, height: 42, flexWrap: "wrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 600 }}>
                <Toggle checked={draft.available} label="Available on the menu" onChange={(next) => set("available", next)} /> Available
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 600 }}>
                <Toggle checked={draft.signature} label="House favourite" onChange={(next) => set("signature", next)} /> House favourite
              </span>
            </div>
          </div>
          <div className="d-field full">
            <label htmlFor="di-desc">Short description</label>
            <textarea id="di-desc" className="d-input" value={draft.description} onChange={(event) => set("description", event.target.value)} placeholder="Double espresso · pistachio cream · steamed milk" />
          </div>
          <div className="d-field full">
            <label htmlFor="di-ing">Ingredients (one per line)</label>
            <textarea
              id="di-ing"
              className="d-input"
              value={draft.ingredientsText}
              onChange={(event) => set("ingredientsText", event.target.value)}
              placeholder={"Double espresso\nPistachio cream\nSteamed milk\nCrushed pistachio"}
            />
            <span style={{ fontSize: 11.5, color: "var(--d-muted)" }}>Leave empty to split the description into ingredient lines automatically.</span>
          </div>
          <div className="d-field full">
            <label>Photo · pick from the café archive or upload your own</label>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={draft.image} alt="" style={{ width: 110, height: 110, borderRadius: 12, objectFit: "cover", flex: "none", border: "1px solid var(--d-line)" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                  <button type="button" className="d-btn d-btn-ghost d-btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                    {uploading ? "Preparing…" : "Upload photo"}
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} aria-label="Upload dish photo" />
                  <input
                    className="d-input"
                    style={{ flex: "1 1 180px", height: 36 }}
                    value={draft.image.startsWith("data:") ? "" : draft.image}
                    placeholder={draft.image.startsWith("data:") ? "Uploaded photo — paste a URL to replace it" : "/lab/photo.webp or https://…"}
                    aria-label="Dish photo URL"
                    onChange={(event) => set("image", event.target.value)}
                  />
                </div>
                <div className="d-photo-grid" style={{ maxHeight: 168, overflowY: "auto", paddingRight: 4 }}>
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
          <div className="d-field full">
            <label>Guest reviews on this dish page</label>
            {draft.reviews.length === 0 && (
              <p style={{ fontSize: 12, color: "var(--d-muted)", lineHeight: 1.55 }}>
                No custom reviews yet. The dish page shows the real Google reviews that match this dish automatically.
              </p>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {draft.reviews.map((review, index) => (
                <div key={review.id} style={{ border: "1px solid var(--d-line)", borderRadius: 12, padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 92px auto", gap: 8 }}>
                    <input className="d-input" value={review.name} onChange={(event) => updateReview(review.id, { name: event.target.value })} placeholder="Guest name" aria-label={`Review ${index + 1} guest name`} />
                    <select className="d-input" value={review.rating} onChange={(event) => updateReview(review.id, { rating: Number(event.target.value) })} aria-label={`Review ${index + 1} rating`}>
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value} ★
                        </option>
                      ))}
                    </select>
                    <button type="button" className="d-ico-btn is-danger" onClick={() => removeReview(review.id)} aria-label={`Remove review ${index + 1}`} title="Remove review">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea className="d-input" rows={2} value={review.quote} onChange={(event) => updateReview(review.id, { quote: event.target.value })} placeholder="Short review quote" aria-label={`Review ${index + 1} quote`} />
                  <input className="d-input" value={review.meta} onChange={(event) => updateReview(review.id, { meta: event.target.value })} placeholder="Source — e.g. Google review" aria-label={`Review ${index + 1} source`} />
                </div>
              ))}
              <button type="button" className="d-btn d-btn-ghost d-btn-sm" onClick={addReview} style={{ alignSelf: "flex-start" }}>
                <Plus className="h-3.5 w-3.5" /> Add review
              </button>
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
