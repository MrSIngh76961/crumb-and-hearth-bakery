import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/common/Providers";
import { StorefrontShell } from "@/components/layout/StorefrontShell";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Crumb & Hearth | Artisan European Bakery & Patisserie",
    template: "%s | Crumb & Hearth",
  },
  description:
    "Freshly Baked, Always Made with Love. Crumb & Hearth is a modern European artisan bakery crafting 36-hour wild sourdough, French cultured-butter viennoiserie, and seasonal celebration cakes.",
  keywords: [
    "artisan bakery",
    "sourdough bread",
    "French croissants",
    "patisserie",
    "Crumb & Hearth",
    "custom cakes",
  ],
  openGraph: {
    title: "Crumb & Hearth | Artisan European Bakery & Patisserie",
    description:
      "Freshly Baked, Always Made with Love. Slow-fermented sourdough, laminated pastries, and seasonal patisserie baked fresh every morning.",
    type: "website",
    locale: "en_US",
    siteName: "Crumb & Hearth",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#f8f3ea] text-[#29221f]">
        <Providers>
          <StorefrontShell>{children}</StorefrontShell>
        </Providers>
      </body>
    </html>
  );
}
