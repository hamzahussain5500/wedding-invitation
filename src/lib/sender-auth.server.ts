// Shared-password protection for the "Send invites" page.
// The password lives only in the SENDER_PASSWORD environment variable on the server
// (Vercel → Settings → Environment Variables). It is never sent to the browser.
// After a correct password the browser gets an HttpOnly cookie holding an HMAC of the
// password, so changing the password logs everybody out.
import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

const COOKIE = "wedding_sender";
const MAX_AGE = 60 * 60 * 24 * 60; // 60 days

const password = () => process.env.SENDER_PASSWORD ?? "";

export function passwordConfigured(): boolean {
  return password().length >= 6;
}

function sessionToken(pw: string): string {
  return createHmac("sha256", pw).update("wedding-sender-session-v1").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  // Hash first so both buffers have equal length (timingSafeEqual requires it).
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function passwordMatches(input: string): boolean {
  return passwordConfigured() && safeEqual(input, password());
}

export async function isSender(): Promise<boolean> {
  if (!passwordConfigured()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  return typeof value === "string" && safeEqual(value, sessionToken(password()));
}

export async function startSenderSession(): Promise<void> {
  (await cookies()).set(COOKIE, sessionToken(password()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/send",
    maxAge: MAX_AGE,
  });
}

export async function endSenderSession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/send" });
}
