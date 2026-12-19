import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { genericMetadata, siteOrigin } from "@/lib/site.server";

import { bismillah, display, names, sans, urdu, urduDisplay } from "./fonts";
import "./globals.css";

export function generateMetadata(): Metadata {
  return {
    ...genericMetadata(),
    metadataBase: new URL(siteOrigin()),
    // Private family site: keep it out of every search engine.
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: { index: false, follow: false, noimageindex: true },
    },
    referrer: "no-referrer",
    // Stop iPhones turning dates/numbers into blue links.
    formatDetection: { telephone: false, date: false, address: false, email: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#14302a",
  colorScheme: "only light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${names.variable} ${sans.variable} ${urdu.variable} ${urduDisplay.variable} ${bismillah.variable}`}>
      <body>{children}</body>
    </html>
  );
}
