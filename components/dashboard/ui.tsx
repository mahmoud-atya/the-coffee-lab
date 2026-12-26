"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export function Badge({ tone = "neutral", children, dot = false }: { tone?: string; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`badge tone-${tone}`}>
      {dot && <i />}
      {children}
    </span>
  );
}

export function statusTone(status: string): string {
  switch (status) {
    case "Ready":
    case "Confirmed":
      return "blue";
    case "Accepted":
      return "amber";
    case "New":
    case "Pending":
      return "violet";
    case "Completed":
    case "Seated":
      return "green";
    case "Cancelled":
      return "red";
    default:
      return "neutral";
  }
}

export function DashHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 14, marginBottom: 20 }}>
      <div>
        <h1 className="dash-title">{title}</h1>
        {sub && <p className="dash-sub">{sub}</p>}
      </div>
      {actions && <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>{actions}</div>}
    </div>
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  wide = false,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="d-modal-back" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="d-modal" style={wide ? { width: "min(760px, 100%)" } : undefined} onClick={(event) => event.stopPropagation()}>
        <div className="d-modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="d-ico-btn" onClick={onClose} aria-label="Close dialog">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="d-modal-body">{children}</div>
        {footer && <div className="d-modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (next: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="d-toggle" onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}
