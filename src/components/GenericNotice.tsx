// Shown for the home page and any wrong / mistyped link. Reveals no event details:
// only the monogram and a polite note in both languages.
import { getCouple, getUi } from "@/lib/content.server";

import { ArchFrame, Monogram } from "./art/Art";

export function GenericNotice() {
  const ui = getUi();
  const { initials } = getCouple();
  return (
    <main className="generic">
      <div className="generic__box">
        <div className="arch-wrap">
          <ArchFrame className="arch" />
          <Monogram className="monogram" initials={initials} />
        </div>
        <h1 className="display">{ui.genericTitle.en}</h1>
        <p>{ui.genericBody.en}</p>
        <div lang="ur" dir="rtl">
          <h2 className="display" style={{ fontSize: "1.7rem", margin: "22px 0 4px", color: "var(--maroon)" }}>
            {ui.genericTitle.ur}
          </h2>
          <p>{ui.genericBody.ur}</p>
        </div>
      </div>
    </main>
  );
}
