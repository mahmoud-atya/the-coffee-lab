"use client";

import Link from "next/link";
import { Eye } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useLab } from "@/components/store-provider";
import { dishHref } from "@/lib/data/dish";
import { money, waLink } from "@/lib/site";
import type { MenuItem } from "@/lib/types";

/**
 * Product card used on the home menu preview and the full menu page.
 * Photo + name + price in front, with a preview link and a WhatsApp order button.
 */
export function MenuCard({ item, tone = "light" }: { item: MenuItem; tone?: "light" | "dark" }) {
  const { state } = useLab();
  const wa = waLink(
    `Hi The Coffee Lab! I'd like to order ${item.name} (${money(item.price)}) from the menu. Pickup please.`,
    state.settings.whatsapp,
  );

  return (
    <article className={`menu-card menu-card-${tone} ${item.available ? "" : "is-soldout"}`} data-menu-item>
      <Link href={dishHref(item)} className="menu-card-media" aria-label={`Preview ${item.name}`} tabIndex={-1}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt="" loading="lazy" decoding="async" />
        <span className="menu-card-hint" aria-hidden="true">
          <Eye /> Preview
        </span>
        {item.tag && <span className="menu-card-tag">{item.tag}</span>}
        {!item.available && <span className="menu-card-tag is-off">Sold out</span>}
      </Link>

      <div className="menu-card-body">
        <h3 className="menu-card-name">
          <Link href={dishHref(item)}>{item.name}</Link>
        </h3>
        <p className="menu-card-desc">{item.description}</p>
        <div className="menu-card-foot">
          <span className="menu-card-price">{money(item.price)}</span>
          {item.available ? (
            <a href={wa} target="_blank" rel="noreferrer" className="menu-card-order" aria-label={`Order ${item.name} on WhatsApp`}>
              <WhatsAppIcon />
              <span>Order</span>
            </a>
          ) : (
            <span className="menu-card-order is-off">Sold out</span>
          )}
        </div>
      </div>
    </article>
  );
}
