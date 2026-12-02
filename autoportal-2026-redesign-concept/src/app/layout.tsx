import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Manrope, Unbounded } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CompareBar } from "@/components/compare";
import { getBrands } from "@/lib/data";
import { getUser } from "@/lib/auth";

const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope", display: "swap" });
const unbounded = Unbounded({ subsets: ["latin", "cyrillic"], variable: "--font-unbounded", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://autoportal.ua"),
  title: { default: "Autoportal.ua — Каталог авто, огляди, відгуки, калькулятори", template: "%s · Autoportal.ua" },
  description: "Український автопортал із 2007 року: каталог нових авто з комплектаціями та цінами, тест-драйви, новини, відгуки власників, калькулятори розмитнення й автокредиту.",
  openGraph: { siteName: "Autoportal.ua", locale: "uk_UA", type: "website" },
};

export const viewport: Viewport = { themeColor: "#f5f3ee", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [brands, user] = await Promise.all([getBrands(), getUser()]);
  const top = brands.filter((b) => !b.archive).slice(0, 12).map((b) => ({ slug: b.slug, name: b.name, logo: b.logo }));
  const popular = ["audi", "bmw", "volkswagen", "toyota", "mercedesbenz", "renault", "hyundai", "ford", "kia", "nissan", "peugeot", "skoda"];
  const ordered = popular.map((s) => brands.find((b) => b.slug === s)).filter(Boolean) as typeof brands;
  const mega = (ordered.length ? ordered : top).map((b) => ({ slug: b.slug, name: b.name, logo: b.logo }));
  return (
    <html lang="uk" className={`${manrope.variable} ${unbounded.variable}`}>
      <body className="min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ember focus:px-4 focus:py-2 focus:text-white">
          До змісту
        </a>
        <Header brands={mega} user={user ? { nick: user.nick } : null} />
        <main id="main">{children}</main>
        <Footer />
        <CompareBar />
      </body>
    </html>
  );
}
