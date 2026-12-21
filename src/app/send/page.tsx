// "Send invites": unlisted helper page for family members (no password, so nothing stands in
// the way of sending). Pick side + level, type the family name, then send on WhatsApp or copy
// the link. It is hidden from search engines; only people given the address will find it.
import type { Metadata } from "next";
import { headers } from "next/headers";

import { SendTool } from "@/components/send/SendTool";
import { getSenderOptions } from "@/lib/content.server";

export const metadata: Metadata = {
  title: "Send invites",
  robots: { index: false, follow: false, nocache: true },
};

// Built on each visit (never saved as a static page), so the address it links to is always
// the one the sender opened.
export const dynamic = "force-dynamic";

async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function SendPage() {
  const options = getSenderOptions();
  const siteUrl = options.configuredUrl ?? (await requestOrigin());

  return (
    <main className="send">
      <div className="send__head">
        <h1 className="display send__title">Send invites</h1>
      </div>
      {!options.configuredUrl && (
        <p className="send__warn">
          <b>Note:</b> <code>site.url</code> in content.js is still “TBD”, so links use this address: <code>{siteUrl}</code>.
          Set the final address before sending real invitations.
        </p>
      )}
      <SendTool options={options} siteUrl={siteUrl} />
    </main>
  );
}
