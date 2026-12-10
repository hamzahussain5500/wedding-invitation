import type { MetadataRoute } from "next";

// Search engines: keep out. Link-preview fetchers (WhatsApp, Facebook/Meta, X, Telegram)
// are allowed so the invitation card still shows in chats; they do not index pages,
// and every page also sends "noindex" in a header and a meta tag.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: ["WhatsApp", "facebookexternalhit", "Facebot", "Twitterbot", "TelegramBot"], allow: "/" },
      { userAgent: "*", disallow: "/" },
    ],
  };
}
