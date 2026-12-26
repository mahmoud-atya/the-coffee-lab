"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import { useLab } from "@/components/store-provider";
import { BagUIContext, type BagUIValue } from "@/components/site/cart-ui";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { BookDrawer } from "@/components/site/book-drawer";
import { MotionRoot } from "@/components/site/motion";

export function SiteShell({ children }: { children: ReactNode }) {
  const { toast, dismissToast } = useLab();
  const [bagOpen, setBagOpen] = useState(false);
  const openBag = useCallback(() => setBagOpen(true), []);
  const closeBag = useCallback(() => setBagOpen(false), []);
  const value = useMemo<BagUIValue>(() => ({ openBag, closeBag }), [openBag, closeBag]);

  return (
    <BagUIContext.Provider value={value}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <BookDrawer open={bagOpen} onClose={closeBag} />
      <MotionRoot />
      <div className="grain" aria-hidden="true" />

      <div aria-live="polite" aria-atomic="true">
        {toast && (
          <div className="toast" role="status" key={toast.id}>
            <span className="toast-icon">
              <Check className="h-4 w-4" strokeWidth={2.6} />
            </span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <p className="t">{toast.title}</p>
              {toast.body && <p className="b">{toast.body}</p>}
            </div>
            <button type="button" onClick={dismissToast} className="toast-x" aria-label="Dismiss notification">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </BagUIContext.Provider>
  );
}
