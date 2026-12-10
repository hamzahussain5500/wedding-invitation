// A guest's personal invitation: /i/<level code>?to=<family name>&from=bride&lang=ur
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Invitation } from "@/components/Invitation";
import { defaultLang, getInvite, getPreviewText } from "@/lib/content.server";
import { ogImage } from "@/lib/site.server";

type Props = {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const view = getInvite((await params).code, await searchParams);
  if (!view) return {}; // not-found page keeps the generic metadata
  const { title, description } = getPreviewText(view);
  return {
    title,
    description,
    openGraph: { type: "website", title, description, images: [ogImage()], locale: view.initialLang === "ur" ? "ur_PK" : "en_GB" },
    twitter: { card: "summary_large_image", title, description, images: [ogImage().url] },
  };
}

export default async function InvitePage({ params, searchParams }: Props) {
  const view = getInvite((await params).code, await searchParams);
  if (!view) notFound();
  return <Invitation view={view} defaultLang={defaultLang} />;
}
