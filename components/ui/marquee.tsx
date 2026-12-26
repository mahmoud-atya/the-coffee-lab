import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** CSS marquee: the track holds two copies of the children so the loop is seamless. */
export function Marquee({
  children,
  className,
  reverse = false,
  slow = false,
  speed,
  label,
}: {
  children: ReactNode;
  className?: string;
  reverse?: boolean;
  slow?: boolean;
  speed?: number;
  label?: string;
}) {
  const trackStyle = speed ? ({ "--marquee-speed": `${speed}s` } as React.CSSProperties) : undefined;
  return (
    <div className={cx("marquee", reverse && "marquee-reverse", slow && "marquee-slow", className)} aria-label={label}>
      <div className="marquee-track" style={trackStyle}>
        <div className="flex shrink-0 items-stretch" aria-hidden={label ? undefined : true}>
          {children}
        </div>
        <div className="flex shrink-0 items-stretch" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
