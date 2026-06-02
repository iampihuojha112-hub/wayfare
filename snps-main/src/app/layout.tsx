import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { CurrencyProvider } from "@/components/shared/currency-provider";
import { ConciergeWidget } from "@/components/concierge/concierge-widget";
import { Toaster } from "@/components/ui/sonner";
import { BRAND } from "@/lib/constants";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz", "SOFT", "WONK"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    "Wayfare is an adaptive trip OS. Set a vibe, get a geo-optimized itinerary, and watch it re-plan itself live when reality changes — weather, crowds, time, budget.",
  applicationName: BRAND.name,
  authors: [{ name: BRAND.name }],
  keywords: ["travel", "itinerary", "trip planner", "adaptive", "Wayfare"],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#1A1A18" },
    { media: "(prefers-color-scheme: light)", color: "#FAF8F4" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable} font-sans`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <CurrencyProvider>
            {children}
            <ConciergeWidget />
            <Toaster />
          </CurrencyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
