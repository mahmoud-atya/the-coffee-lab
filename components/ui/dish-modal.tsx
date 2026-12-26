"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useLab } from "@/components/store-provider";
import { CATEGORY_META, LAB, money, waLink } from "@/lib/site";
import type { MenuItem } from "@/lib/types";

export function DishModal({ item, onClose }: { item: MenuItem | null; onClose: () => void }) {
  const { state } = useLab();

  useEffect(() => {
    if (!item) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  if (!item) return null;
  const meta = CATEGORY_META[item.category];
  const wa = waLink(
    `Hi The Coffee Lab! I'd like to ask about "${item.name}" (${money(item.price)}) from the menu.`,
    state.settings.whatsapp,
  );

  return (
    <div className="modal-back" role="dialog" aria-modal="true" aria-label={item.name} onClick={onClose}>
      <div className="dish-modal" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="dish-modal-close" onClick={onClose} aria-label="Close preview">
          <X className="h-4 w-4" />
        </button>
        <span className="media media-color">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.image} alt={item.name} />
        </span>
        <div className="dish-modal-info">
          <span className="kicker" style={{ color: "var(--color-muted)" }}>
            {meta.num} · {item.category}
          </span>
          <h3>{item.name}</h3>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
            <span className="display" style={{ fontSize: 34 }}>
              {money(item.price)}
            </span>
            {item.tag && <span className="pill pill-dark">{item.tag}</span>}
            {item.signature && <span className="pill">House favourite</span>}
            {!item.available && <span className="pill">Sold out today</span>}
          </div>
          <p>{item.description}</p>
          <dl className="dish-specs">
            <div>
              <dt>Chapter</dt>
              <dd>
                {meta.num} · {item.category}
              </dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>{money(item.price)} · pay at the counter</dd>
            </div>
            <div>
              <dt>Milk</dt>
              <dd>Oat, almond or whole · no extra charge</dd>
            </div>
            <div>
              <dt>Service</dt>
              <dd>Dine-in, pickup, or inside an offer</dd>
            </div>
            {item.calories && (
              <div>
                <dt>Energy</dt>
                <dd>{item.calories} cal</dd>
              </div>
            )}
            <div>
              <dt>Allergies</dt>
              <dd>Tell the bar team before you order</dd>
            </div>
          </dl>
          <div className="dish-modal-foot">
            <Link href="/reserve" className="btn btn-ink btn-sm" onClick={onClose}>
              Reserve a table
            </Link>
            <a href={wa} target="_blank" rel="noreferrer" className="btn btn-line btn-sm">
              <WhatsAppIcon className="h-4 w-4" /> Ask on WhatsApp
            </a>
            <span style={{ fontSize: 11.5, color: "var(--color-muted)", lineHeight: 1.5 }}>
              Or order at the bar · {LAB.phone}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
