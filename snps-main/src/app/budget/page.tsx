import type { Metadata } from "next";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { BudgetAnalyzer } from "@/components/budget/budget-analyzer";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Budget analyzer",
  description:
    "Estimate a trip budget for any destination — by days, stay quality and party size — in multiple currencies. Deterministic, no API key.",
};

export default function BudgetPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container py-10 md:py-14">
          <div className="mb-8 max-w-2xl">
            <Badge variant="muted">Budget analyzer</Badge>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight">
              What will the trip actually cost?
            </h1>
            <p className="mt-2 text-muted-foreground">
              Type any destination, set your days, comfort level and group size,
              and get an itemised estimate — shown in as many currencies as you
              like. No account, no database, works offline.
            </p>
          </div>

          <BudgetAnalyzer />
        </div>
      </main>
      <Footer />
    </div>
  );
}
