// "Send invites": unlisted, password-protected helper page for family members.
// Pick side + level, type the family name, then send on WhatsApp or copy the link.
import type { Metadata } from "next";
import { headers } from "next/headers";

import { LoginForm } from "@/components/send/LoginForm";
import { SendTool } from "@/components/send/SendTool";
import { getSenderOptions } from "@/lib/content.server";
import { isSender, passwordConfigured } from "@/lib/sender-auth.server";

import { logout } from "./actions";

export const metadata: Metadata = {
  title: "Send invites",
  robots: { index: false, follow: false, nocache: true },
};

async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function SendPage() {
  if (!passwordConfigured()) {
    return (
      <main className="send">
        <h1 className="display send__title">Send invites</h1>
        <p className="send__note">
          This page is locked until a password is set. In Vercel, open <b>Project → Settings → Environment Variables</b>,
          add <code>SENDER_PASSWORD</code> (at least 6 characters), then redeploy.
        </p>
      </main>
    );
  }

  if (!(await isSender())) return <LoginForm />;

  const options = getSenderOptions();
  const siteUrl = options.configuredUrl ?? (await requestOrigin());

  return (
    <main className="send">
      <div className="send__head">
        <h1 className="display send__title">Send invites</h1>
        <form action={logout}>
          <button type="submit" className="send__logout">
            Log out
          </button>
        </form>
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
