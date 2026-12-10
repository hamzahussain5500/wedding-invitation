"use client";

import type { Lang } from "@/lib/text";

/** English | اردو switch, always visible in the top corner. */
export function LanguageToggle({ lang, onChange, label }: { lang: Lang; onChange: (l: Lang) => void; label: string }) {
  return (
    <div className="lang-toggle" role="group" aria-label={label}>
      <button type="button" lang="en" aria-pressed={lang === "en"} onClick={() => onChange("en")}>
        English
      </button>
      <button type="button" lang="ur" aria-pressed={lang === "ur"} onClick={() => onChange("ur")}>
        اردو
      </button>
    </div>
  );
}
