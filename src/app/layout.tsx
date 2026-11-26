import type { Metadata, Viewport } from "next";
import { PrePaintScript } from "@/components/intro/PrePaintScript";
import { BRAND } from "@/data/brand";
import { HAS_PLACEHOLDERS, SITE_URL } from "@/data/seo";
import { anton, bricolage, shrikhand } from "@/lib/fonts";
import { PALETTE } from "@/lib/palette";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: BRAND.name, template: `%s · ${BRAND.name}` },
  description: BRAND.tagline,
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: BRAND.name,
    description: BRAND.tagline,
  },
  twitter: { card: "summary_large_image" },
  // Search engines are kept away until sample and placeholder content has been replaced.
  robots: HAS_PLACEHOLDERS ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = { themeColor: PALETTE.cream };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${anton.variable} ${bricolage.variable} ${shrikhand.variable}`}
    >
      <head>
        <PrePaintScript />
      </head>
      <body>
        {/* Without JavaScript the intro cannot run or be dismissed, so hide it. */}
        <noscript>
          <style>{`.intro{display:none}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
