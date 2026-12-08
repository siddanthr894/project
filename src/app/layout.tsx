import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Dancing_Script,
  Outfit,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { getStoreSettings, listCategories } from "@/lib/repository";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { StorefrontChrome } from "@/components/layout/StorefrontChrome";

const editorialFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

const scriptFont = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-script",
  display: "swap",
});

const headingFont = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "SAHELI MEMSAAB FASHION — SINCE 1980 | Suit & Dupatta — Sipri Bazar, Jhansi",
    template: "%s | SAHELI MEMSAAB FASHION — SINCE 1980",
  },
  description:
    "Saheli Memsaab Fashion — Since 1980 (Suit & Dupatta) in Chaman Ganj / Azad Ganj, Sipri Bazar, Jhansi offers affordable women's readymade kurtis, suits, dupattas, leggings, casual tops, trousers, and dress materials.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "SAHELI MEMSAAB FASHION — SINCE 1980",
    title:
      "SAHELI MEMSAAB FASHION — SINCE 1980 | Timeless Ethnic Style. Everyday Affordable.",
    description:
      "Women's readymade clothing retail store in Sipri Bazar, Jhansi since 1980. Explore suits, kurtis, dupattas, leggings, casual tops, trousers, and dress materials.",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, categories] = await Promise.all([
    getStoreSettings(),
    listCategories(false),
  ]);

  return (
    <html
      lang="en"
      className={`${editorialFont.variable} ${scriptFont.variable} ${headingFont.variable} ${sansFont.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-cream font-sans text-ebony antialiased">
        <ToastProvider>
          <StorefrontChrome settings={settings} categories={categories}>
            {children}
          </StorefrontChrome>
        </ToastProvider>
      </body>
    </html>
  );
}
