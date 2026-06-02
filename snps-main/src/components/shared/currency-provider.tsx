"use client";

import * as React from "react";
import {
  CURRENCIES,
  FALLBACK_RATES,
  formatMoney,
  type CurrencyCode,
} from "@/lib/currency";

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  rates: Record<CurrencyCode, number>;
  live: boolean;
  /** Format an INR amount into the active currency. */
  format: (inrAmount: number) => string;
}

const CurrencyContext = React.createContext<CurrencyContextValue | null>(null);

const STORAGE_KEY = "wf_currency";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = React.useState<CurrencyCode>("INR");
  const [rates, setRates] = React.useState(FALLBACK_RATES);
  const [live, setLive] = React.useState(false);

  // Restore preference + fetch live rates once on mount.
  React.useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
    if (saved && saved in CURRENCIES) setCurrencyState(saved);

    let active = true;
    fetch("/api/rates")
      .then((r) => r.json())
      .then((j) => {
        if (active && j?.ok) {
          setRates(j.data.rates);
          setLive(Boolean(j.data.live));
        }
      })
      .catch(() => {
        /* keep fallback rates */
      });
    return () => {
      active = false;
    };
  }, []);

  const setCurrency = React.useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    localStorage.setItem(STORAGE_KEY, c);
  }, []);

  const format = React.useCallback(
    (inr: number) => formatMoney(inr, currency, rates),
    [currency, rates],
  );

  const value = React.useMemo(
    () => ({ currency, setCurrency, rates, live, format }),
    [currency, setCurrency, rates, live, format],
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const ctx = React.useContext(CurrencyContext);
  if (!ctx) {
    // Safe fallback if used outside the provider (e.g. isolated tests).
    return {
      currency: "INR",
      setCurrency: () => {},
      rates: FALLBACK_RATES,
      live: false,
      format: (inr: number) => formatMoney(inr, "INR", FALLBACK_RATES),
    };
  }
  return ctx;
}

/** Inline price that re-renders when the user switches currency. */
export function Price({
  inr,
  className,
  free = false,
}: {
  inr: number;
  className?: string;
  free?: boolean;
}) {
  const { format } = useCurrency();
  if (free && inr <= 0) return <span className={className}>Free</span>;
  return <span className={className}>{format(inr)}</span>;
}
