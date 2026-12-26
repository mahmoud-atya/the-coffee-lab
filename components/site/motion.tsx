"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

let registered = false;

/**
 * One place for all scroll + entrance motion.
 * Markup opts in with data attributes:
 *  - data-hero-line > span   : hero title lines (slide up)
 *  - data-hero-fade          : hero supporting elements (fade + lift)
 *  - data-hero-media         : hero visual (clip + scale)
 *  - data-hero-video         : storefront film (slow scrubbed zoom while scrolling out of the hero)
 *  - data-rail-item          : brand rail lines (fade up after the hero)
 *  - data-reveal             : section fade-up on scroll
 *  - data-stagger            : parent; animates [data-stagger-item] children
 *  - data-ritual-card        : house ritual cards (3D lift in sequence)
 *  - data-menu-item          : classic menu rows (batched fade-up on scroll)
 *  - data-parallax="8"       : subtle scrubbed drift
 *  - data-count="251"        : animated number
 */
export function MotionRoot() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }
    /* Smooth wheel scrolling on desktop only, kept in step with ScrollTrigger. */
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let lenis: Lenis | null = null;
    const onTick = (time: number) => lenis?.raf(time * 1000);
    if (finePointer) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.4 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      const heroLines = gsap.utils.toArray<HTMLElement>("[data-hero-line] > span");
      const heroFades = gsap.utils.toArray<HTMLElement>("[data-hero-fade]");
      const heroMedia = gsap.utils.toArray<HTMLElement>("[data-hero-media]");
      const railItems = gsap.utils.toArray<HTMLElement>("[data-rail-item]");

      if (heroLines.length || heroFades.length || heroMedia.length || railItems.length) {
        const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.9 }, delay: 0.08 });
        if (heroLines.length) tl.fromTo(heroLines, { yPercent: 112 }, { yPercent: 0, duration: 1.1, stagger: 0.09 }, "start");
        if (heroMedia.length) {
          tl.fromTo(heroMedia, { clipPath: "inset(0 0 100% 0)", scale: 1.06 }, { clipPath: "inset(0 0 0% 0)", scale: 1, duration: 1.35 }, "start+=0.1");
        }
        if (heroFades.length) tl.fromTo(heroFades, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, "start+=0.35");
        if (railItems.length) tl.fromTo(railItems, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08 }, "start+=0.55");
      }

      /* Storefront film drifts in slowly as the hero scrolls away. */
      const heroVideo = document.querySelector<HTMLElement>("[data-hero-video]");
      if (heroVideo) {
        const heroSection = heroVideo.closest(".hero") || heroVideo;
        gsap.fromTo(
          heroVideo,
          { scale: 1.02, yPercent: -1 },
          {
            scale: 1.15,
            yPercent: 5,
            ease: "none",
            scrollTrigger: { trigger: heroSection, start: "top top", end: "bottom top", scrub: 0.6 },
          },
        );
      }

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 34 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-stagger-item]");
        if (!items.length) return;
        gsap.fromTo(
          items,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: { trigger: group, start: "top 88%", once: true },
          },
        );
      });

      /* House ritual cards: lift in with a slight tilt, medals pop after them. */
      const ritualCards = gsap.utils.toArray<HTMLElement>("[data-ritual-card]");
      if (ritualCards.length) {
        const grid = ritualCards[0].parentElement || ritualCards[0];
        const tl = gsap.timeline({
          scrollTrigger: { trigger: grid, start: "top 84%", once: true },
          defaults: { ease: "power3.out" },
        });
        tl.fromTo(
          ritualCards,
          { opacity: 0, y: 72, rotateX: 9, transformPerspective: 900 },
          { opacity: 1, y: 0, rotateX: 0, duration: 1.05, stagger: 0.14, clearProps: "transform" },
        );
        const medals = grid.querySelectorAll<HTMLElement>(".ritual-medal");
        if (medals.length) {
          tl.fromTo(medals, { scale: 0.5, rotate: -35, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.75, stagger: 0.14, ease: "back.out(1.8)", clearProps: "transform" }, "-=0.75");
        }
        const ghost = grid.closest(".ritual")?.querySelector<HTMLElement>(".ritual-head");
        if (ghost) {
          tl.fromTo(ghost, { y: 18 }, { y: 0, duration: 0.8, clearProps: "transform" }, 0);
        }
      }

      /* Product cards: fade up in batches as they enter the viewport.
         They are never pre-hidden, so a missed trigger can never leave a card invisible. */
      const menuItems = gsap.utils.toArray<HTMLElement>("[data-menu-item]");
      if (menuItems.length) {
        ScrollTrigger.batch(menuItems, {
          start: "top 94%",
          once: true,
          onEnter: (batch) => {
            gsap.fromTo(
              batch,
              { opacity: 0, y: 22 },
              { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.045, clearProps: "opacity,transform" },
            );
          },
        });
      }

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || "6");
        gsap.fromTo(
          el,
          { yPercent: -speed },
          {
            yPercent: speed,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = parseFloat(el.dataset.count || "0");
        const suffix = el.dataset.suffix || "";
        const prefix = el.dataset.prefix || "";
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        const state = { value: 0 };
        gsap.to(state, {
          value: target,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = prefix + state.value.toFixed(decimals) + suffix;
          },
        });
      });
    });

    /* Keep #anchor links accurate after fonts and images settle the page height. */
    const fixHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      const nav = document.querySelector<HTMLElement>(".site-head")?.getBoundingClientRect().height ?? 90;
      const top = el.getBoundingClientRect().top + window.scrollY - nav - 18;
      if (Math.abs(window.scrollY - top) < 80) return;
      if (lenis) lenis.scrollTo(top, { immediate: true });
      else window.scrollTo({ top, behavior: "auto" });
    };

    const refresh1 = window.setTimeout(() => ScrollTrigger.refresh(), 320);
    const refresh2 = window.setTimeout(() => ScrollTrigger.refresh(), 1200);
    const hash1 = window.setTimeout(fixHash, 500);
    const hash2 = window.setTimeout(fixHash, 1500);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    window.addEventListener("hashchange", fixHash);

    return () => {
      window.clearTimeout(refresh1);
      window.clearTimeout(refresh2);
      window.clearTimeout(hash1);
      window.clearTimeout(hash2);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("hashchange", fixHash);
      ctx.revert();
      if (lenis) {
        gsap.ticker.remove(onTick);
        lenis.destroy();
      }
    };
  }, [pathname]);

  return null;
}
