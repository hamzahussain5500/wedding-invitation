"use client";

import type { Lang } from "@/lib/text";

/** A quiet EN | اردو switch in the top corner. */
export function LanguageToggle({ lang, onChange, label }: { lang: Lang; onChange: (l: Lang) => void; label: string }) {
  return (
    <div className="lang-toggle" role="group" aria-label={label}>
      <button type="button" lang="en" aria-pressed={lang === "en"} aria-label="English" onClick={() => onChange("en")}>
        EN
      </button>
      <span className="lang-toggle__sep" aria-hidden="true" />
      <button type="button" lang="ur" aria-pressed={lang === "ur"} onClick={() => onChange("ur")}>
        اردو
      </button>
    </div>
  );
}
