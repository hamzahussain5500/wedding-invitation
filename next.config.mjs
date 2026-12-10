// Next.js configuration. Nothing in here needs editing for content changes (see content.js).

const isDev = process.env.NODE_ENV === "development";
const isPreview = process.env.VERCEL_ENV === "preview";
const VERCEL_LIVE = "https://vercel.live"; // Vercel's toolbar on preview deployments only

const csp = [
  "default-src 'self'",
  // Next.js needs inline bootstrap scripts; dev mode also needs eval for error overlays.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${isPreview ? ` ${VERCEL_LIVE}` : ""}`,
  `style-src 'self' 'unsafe-inline'${isPreview ? ` ${VERCEL_LIVE}` : ""}`,
  `img-src 'self' data: blob:${isPreview ? ` ${VERCEL_LIVE} https://vercel.com` : ""}`,
  `font-src 'self' data:${isPreview ? ` ${VERCEL_LIVE} https://assets.vercel.com` : ""}`,
  "media-src 'self'",
  `connect-src 'self'${isPreview ? ` ${VERCEL_LIVE} wss://ws-us3.pusher.com` : ""}`,
  `frame-src ${isPreview ? VERCEL_LIVE : "'none'"}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Keep the whole site out of search engines (link previews still work).
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" },
          // Never pass the guest's personal link (with their name) on to Maps, WhatsApp, etc.
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
      {
        source: "/music/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
    ];
  },
};

export default nextConfig;
