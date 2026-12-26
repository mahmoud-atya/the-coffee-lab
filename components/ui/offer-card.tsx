"use client";

import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { offerWhatsApp, useLab } from "@/components/store-provider";
import { useBagUI } from "@/components/site/cart-ui";
import { money } from "@/lib/site";
import type { Offer } from "@/lib/types";

export function OfferCard({ offer }: { offer: Offer }) {
  const { addToCart, notify, state } = useLab();
  const { openBag } = useBagUI();

  function book() {
    addToCart(offer.id, 1);
    notify("Added to your bag", `${offer.title} · ${money(offer.price)}`);
    openBag();
  }

  return (
    <article className="offer-card" data-stagger-item>
      {offer.badge && <span className="offer-badge">{offer.badge}</span>}
      <span className="offer-save">Save {money(offer.compareAt - offer.price)}</span>
      <span className="media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={offer.image} alt={offer.title} loading="lazy" decoding="async" />
      </span>
      <div className="offer-body">
        <span className="offer-kicker">
          {offer.category} · ready in {offer.prepMinutes} min
        </span>
        <h3 className="offer-title">{offer.title}</h3>
        <p className="offer-desc">{offer.description}</p>
        <ul className="offer-includes">
          {offer.includes.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <div className="offer-foot">
          <div className="offer-price">
            <strong>{money(offer.price)}</strong>
            <s>{money(offer.compareAt)}</s>
          </div>
          <span className="kicker" style={{ color: "var(--color-muted)" }}>
            {offer.sold} booked
          </span>
        </div>
        <div className="offer-actions">
          <button type="button" className="btn btn-ink" onClick={book}>
            Book this offer
            <span className="btn-ico">
              <ArrowRight className="h-4 w-4" />
            </span>
          </button>
          <a
            href={offerWhatsApp(offer, "Pickup")}
            target="_blank"
            rel="noreferrer"
            className="wa-btn"
            aria-label={`Book ${offer.title} on WhatsApp`}
            title="Book on WhatsApp"
          >
            <WhatsAppIcon className="h-[19px] w-[19px]" />
          </a>
        </div>
      </div>
    </article>
  );
}
