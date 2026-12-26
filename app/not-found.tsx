import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-6 py-20 text-center text-paper">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-circle.png" alt="The Coffee Lab" className="mb-8 h-20 w-20 rounded-full" />
      <span className="pill pill-white mb-6">404 · Experiment not found</span>
      <h1 className="display" style={{ fontSize: "clamp(3rem, 9vw, 7rem)" }}>
        This cup
        <br />
        <span style={{ color: "transparent", WebkitTextStroke: "1.4px #fff" }}>went missing.</span>
      </h1>
      <p className="mt-6 max-w-[440px] text-[15px] leading-relaxed text-white/65">
        The page you were looking for has moved or never existed. The coffee, luckily, is still hot.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn btn-white">
          Back to home
          <span className="btn-ico" style={{ background: "rgba(0,0,0,.1)" }}>
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
        <Link href="/offers" className="btn btn-white-line">
          See this week&apos;s offers
        </Link>
      </div>
    </main>
  );
}
