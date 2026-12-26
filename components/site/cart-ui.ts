"use client";

import { createContext, useContext } from "react";

export interface BagUIValue {
  openBag: () => void;
  closeBag: () => void;
}

export const BagUIContext = createContext<BagUIValue>({ openBag: () => {}, closeBag: () => {} });

export function useBagUI(): BagUIValue {
  return useContext(BagUIContext);
}
