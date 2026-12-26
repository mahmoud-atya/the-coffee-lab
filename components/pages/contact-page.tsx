"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";
import { useLab } from "@/components/store-provider";
import { LAB, waLink } from "@/lib/site";

export function ContactPage() {
  const { state } = useLab();
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("General question");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState<string | null>(null);

  const wa = waLink("Hi The Coffee Lab! I have a question.", state.settings.whatsapp);

  function submit(event: FormEvent) {
    event.preventDefault();
    const text = `Hi The Coffee Lab! ${topic}.\nName: ${name || "—"}\n${message}`;
    const href = waLink(text, state.settings.whatsapp);
    setReady(href);
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="phero-top" data-hero-fade>
            <span className="kicker">Contact</span>
            <span className="kicker" style={{ color: "var(--color-muted)" }}>
              We answer on WhatsApp fastest
            </span>
          </div>
          <h1>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span style={{ display: "block" }}>Say hello.</span>
            </span>
            <span className="line" data-hero-line style={{ display: "block", overflow: "hidden" }}>
              <span className="outline" style={{ display: "block" }}>
                We&apos;re at the bar.
              </span>
            </span>
          </h1>
          <div className="phero-row" data-hero-fade>
            <p>
              Questions about an offer, a table, a birthday cake or a 20-person coffee run? Call, WhatsApp or send a message
              below — it opens WhatsApp with your note ready to send.
            </p>
            <div className="phero-strip">
              <span className="pill">Open daily · 6 AM – 9 PM</span>
              <span className="pill">{LAB.phone}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-tight">
        <div className="wrap">
          <div className="rgrid">
            <div className="rcard" data-reveal>
              <div className="rcard-step">
                <span>Message us</span>
                <i />
              </div>
              <h2>Send a note to the counter</h2>
              <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="c-name">Your name</label>
                    <input id="c-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" required />
                  </div>
                  <div className="field">
                    <label htmlFor="c-topic">Topic</label>
                    <select id="c-topic" className="select" value={topic} onChange={(event) => setTopic(event.target.value)}>
                      <option>General question</option>
                      <option>Offer booking</option>
                      <option>Table reservation</option>
                      <option>Catering / large group</option>
                      <option>Feedback</option>
                    </select>
                  </div>
                  <div className="field full">
                    <label htmlFor="c-msg">Message</label>
                    <textarea id="c-msg" className="textarea" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Tell us what you need — date, time, number of people…" required />
                  </div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                  <button type="submit" className="btn btn-ink">
                    <WhatsAppIcon className="h-4 w-4" /> Open WhatsApp with this message
                  </button>
                  <a href={LAB.phoneHref} className="btn btn-line">
                    <Phone className="h-4 w-4" /> Call instead
                  </a>
                </div>
                {ready && (
                  <p style={{ fontSize: 12.5, color: "var(--color-muted)", lineHeight: 1.5 }}>
                    WhatsApp should have opened in a new tab. If not,{" "}
                    <a href={ready} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
                      tap here to open it
                    </a>
                    .
                  </p>
                )}
              </form>
            </div>

            <aside className="summary-card" aria-label="Contact details">
              <span className="kicker">Direct lines</span>
              <h3>The Coffee Lab</h3>
              <div className="summary-rows">
                <div>
                  <span>Phone</span>
                  <a href={LAB.phoneHref}>{LAB.phone}</a>
                </div>
                <div>
                  <span>WhatsApp</span>
                  <a href={wa} target="_blank" rel="noreferrer">
                    Book / ask <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
                  </a>
                </div>
                <div>
                  <span>Email</span>
                  <a href={`mailto:${LAB.email}`}>{LAB.email}</a>
                </div>
                <div>
                  <span>Instagram</span>
                  <a href={LAB.instagram} target="_blank" rel="noreferrer">
                    {LAB.instagramHandle} <Instagram className="ml-1 inline h-3.5 w-3.5" />
                  </a>
                </div>
                <div>
                  <span>TikTok</span>
                  <a href={LAB.tiktok} target="_blank" rel="noreferrer">
                    {LAB.tiktokHandle} <TikTokIcon className="ml-1 inline h-3.5 w-3.5" />
                  </a>
                </div>
                <div>
                  <span>Address</span>
                  <a href={LAB.directions} target="_blank" rel="noreferrer">
                    {LAB.address} <MapPin className="ml-1 inline h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
              <p className="small">
                <Mail className="mr-1 inline h-3.5 w-3.5" /> For catering and large groups, include the date, headcount and
                time in your message and we will reply with a plan.
              </p>
              <div className="summary-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/lab/cafe-counter.webp" alt="The Coffee Lab counter" />
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
