/**
 * Currency model. All stored prices are in INR (the destinations' local
 * currency); the UI converts to a user-chosen currency using live rates from a
 * keyless API, with a static fallback so it always works offline.
 */
export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

export const CURRENCIES: Record<
  CurrencyCode,
  { symbol: string; label: string; locale: string }
> = {
  INR: { symbol: "₹", label: "Indian Rupee", locale: "en-IN" },
  USD: { symbol: "$", label: "US Dollar", locale: "en-US" },
  EUR: { symbol: "€", label: "Euro", locale: "en-IE" },
  GBP: { symbol: "£", label: "British Pound", locale: "en-GB" },
};

/** Units of each currency per 1 INR. Fallback used if the rates API is down. */
export const FALLBACK_RATES: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.0119,
  EUR: 0.011,
  GBP: 0.0094,
};

/** Convert an INR amount to `code` using a rates table, and format it. */
export function formatMoney(
  inrAmount: number,
  code: CurrencyCode,
  rates: Record<CurrencyCode, number>,
): string {
  const rate = rates[code] ?? FALLBACK_RATES[code];
  const value = inrAmount * rate;
  const { locale } = CURRENCIES[code];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(value);
}
