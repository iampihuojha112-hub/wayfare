"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCurrency } from "@/components/shared/currency-provider";
import { CURRENCIES, type CurrencyCode } from "@/lib/currency";

const CODES: CurrencyCode[] = ["INR", "USD", "EUR", "GBP"];

export function CurrencySelect() {
  const { currency, setCurrency } = useCurrency();
  return (
    <Select value={currency} onValueChange={(v) => setCurrency(v as CurrencyCode)}>
      <SelectTrigger
        className="h-9 w-[4.6rem] rounded-full border-border bg-card px-3 text-xs font-medium"
        aria-label="Currency"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {CODES.map((c) => (
          <SelectItem key={c} value={c}>
            {CURRENCIES[c].symbol} {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
