import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ButtonLight } from "@/components/ButtonLight";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { SmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/content";
import { INTRO_SCRIPT } from "@/lib/intro";
import { origin } from "@/lib/origin";
import "./globals.css";

const outfit = localFont({ src: "../fonts/Outfit.ttf", weight: "100 900", variable: "--font-outfit", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: `${site.name} | Car audio, interiors and wheels in Dallas, TX`, template: `%s | ${site.name}` },
  description: `${site.tagline} Based in ${site.city}.`,
  openGraph: { type: "website", siteName: site.name, locale: "en_US" },
};
export const viewport: Viewport = { themeColor: "#060404", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <noscript><style>{".intro{display:none}.site-logo{opacity:1!important}"}</style></noscript>
      </head>
      <body>
        <Header />
        {children}
        <Intro />
        <SmoothScroll />
        <ButtonLight />
      </body>
    </html>
  );
}
