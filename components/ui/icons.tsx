import Link from "next/link";
import { cx } from "@/lib/cx";

export function TikTokIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.76 5.76 0 0 0-.77-.05 5.69 5.69 0 1 0 5.69 5.69V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.25 4.25 0 0 1-3.25-1.48Z" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.16-1.5A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 0 1 0 16.2 8 8 0 0 1-4.1-1.12l-.3-.18-3.06.9.88-3-.19-.31A8.1 8.1 0 0 1 12.04 3.8Zm-3.2 4.02c-.17 0-.45.06-.68.32-.24.26-.9.88-.9 2.15 0 1.26.92 2.48 1.05 2.65.13.17 1.8 2.87 4.42 3.9 2.18.86 2.62.69 3.1.65.47-.04 1.52-.62 1.74-1.23.21-.6.21-1.12.15-1.23-.06-.11-.24-.17-.5-.3-.27-.13-1.52-.75-1.76-.84-.24-.08-.41-.13-.58.13-.17.26-.67.84-.82 1.01-.15.17-.3.19-.56.06-.26-.13-1.1-.4-2.1-1.29-.78-.69-1.3-1.54-1.45-1.8-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.46.13-.15.17-.26.26-.43.08-.17.04-.32-.02-.45-.07-.13-.58-1.4-.8-1.92-.2-.5-.42-.43-.58-.44h-.5Z" />
    </svg>
  );
}

/** The client's original wordmark. `light` flips it for dark surfaces. */
export function Logo({
  href = "/",
  className,
  light = false,
  mark = false,
}: {
  href?: string;
  className?: string;
  light?: boolean;
  mark?: boolean;
}) {
  if (mark) {
    return (
      <Link href={href} aria-label="The Coffee Lab home" className={cx("inline-flex items-center gap-3", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-circle.png" alt="The Coffee Lab" className="h-11 w-11 rounded-full" />
        <span className="sr-only">The Coffee Lab</span>
      </Link>
    );
  }
  return (
    <Link href={href} aria-label="The Coffee Lab home" className={cx("brand", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={light ? "/brand/logo-wordmark-light.png" : "/brand/logo-wordmark-dark.png"} alt="The Coffee Lab" />
    </Link>
  );
}
