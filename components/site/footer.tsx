"use client";

import Link from "next/link";
import { ArrowUpRight, Instagram } from "lucide-react";
import { TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";
import { useLab } from "@/components/store-provider";
import { LAB, waLink } from "@/lib/site";

export function Footer() {
  const { state } = useLab();
  const settings = state.settings;
  const wa = waLink("Hi The Coffee Lab! I'd like to book an offer / table.", settings.whatsapp);

  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="word" src="/brand/logo-wordmark-light.png" alt="The Coffee Lab" />
            <p>
              A Cup Above The Rest. Specialty coffee, artisanal pastries and all-day brunch on the corner of 31st Ave,
              Astoria.
            </p>
            <div className="foot-socials">
              <a href={settings.instagram} target="_blank" rel="noreferrer" className="foot-soc">
                <Instagram className="h-3.5 w-3.5" /> Instagram
              </a>
              <a href={settings.tiktok} target="_blank" rel="noreferrer" className="foot-soc">
                <TikTokIcon className="h-3.5 w-3.5" /> TikTok
              </a>
              <a href={wa} target="_blank" rel="noreferrer" className="foot-soc">
                <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h3 className="foot-h">Order</h3>
            <ul className="foot-list">
              <li>
                <Link href="/offers">Offers</Link>
              </li>
              <li>
                <Link href="/menu">Full menu</Link>
              </li>
              <li>
                <Link href="/reserve">Reserve a table</Link>
              </li>
              <li>
                <Link href="/gallery">Gallery</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="foot-h">The café</h3>
            <ul className="foot-list">
              <li>
                <Link href="/visit">Visit us</Link>
              </li>
              <li>
                <Link href="/about">Our story</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
              <li>
                <Link href="/dashboard" className="inline-flex items-center gap-1">
                  Staff dashboard <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="foot-h">Find us</h3>
            <ul className="foot-list">
              <li>
                <a href={LAB.directions} target="_blank" rel="noreferrer">
                  {LAB.address}
                </a>
              </li>
              <li>
                <a href={LAB.phoneHref}>{LAB.phone}</a>
              </li>
              <li>
                <span>{LAB.hours}</span>
              </li>
              <li>
                <a href={LAB.reviewsUrl} target="_blank" rel="noreferrer">
                  Google reviews · 4.2 (251)
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="foot-word" aria-hidden="true">
        COFFEE LAB
      </div>

      <div className="wrap">
        <div className="foot-bar">
          <span>© {new Date().getFullYear()} The Coffee Lab · Astoria, Queens</span>
          <span>A Cup Above The Rest</span>
          <span>
            <a href={wa} target="_blank" rel="noreferrer">
              Book on WhatsApp
            </a>{" "}
            · {LAB.instagramHandle}
          </span>
          <span className="foot-credit">Designed &amp; developed by Mahmoud Atya Kasem</span>
        </div>
      </div>
    </footer>
  );
}
