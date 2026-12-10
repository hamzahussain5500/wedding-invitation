import "server-only";

import type { Metadata } from "next";

import { getConfiguredSiteUrl, getCouple, getDateLine, getUi } from "./content.server";

/** Absolute origin for links and link-preview images. */
export function siteOrigin(): string {
  const configured = getConfiguredSiteUrl();
  if (configured) return configured;
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:${process.env.PORT ?? 3000}`;
}

/** The 1200×630 preview image (app/og-image.png/route.tsx), shared by every page. */
export function ogImage() {
  const couple = getCouple();
  return {
    url: "/og-image.png",
    width: 1200,
    height: 630,
    type: "image/png",
    alt: `${couple.groom.en} & ${couple.bride.en}: wedding invitation`,
  };
}

/** Metadata for pages that must reveal nothing (home, wrong links, sender page). */
export function genericMetadata(): Metadata {
  const ui = getUi();
  const title = ui.genericTitle.en;
  const description = getDateLine().en;
  return {
    title,
    description,
    openGraph: { type: "website", title, description, images: [ogImage()] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage().url] },
  };
}
