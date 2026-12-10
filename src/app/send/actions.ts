"use server";

import { redirect } from "next/navigation";

import { endSenderSession, passwordMatches, startSenderSession } from "@/lib/sender-auth.server";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const input = String(formData.get("password") ?? "");
  if (!passwordMatches(input)) {
    // Slow down guessing a little.
    await new Promise((r) => setTimeout(r, 900));
    return { error: "That password isn't right. Please try again." };
  }
  await startSenderSession();
  redirect("/send");
}

export async function logout(): Promise<void> {
  await endSenderSession();
  redirect("/send");
}
