// Shown for the home page and any wrong / mistyped link. Reveals no event details:
// just the invitation's cover setting (the arch and garland) and a polite note in both languages.
import { getUi } from "@/lib/content.server";

import { Rule } from "./Rule";
import { ArchFrame, MarigoldDefs, Toran } from "./Shahi";

export function GenericNotice() {
  const ui = getUi();
  return (
    <main className="home">
      <MarigoldDefs />
      <ArchFrame />
      <Toran />
      <div className="home__inner">
        <h1 className="home__title">{ui.genericTitle.en}</h1>
        <Rule className="home__rule" />
        <p className="home__body">{ui.genericBody.en}</p>
        <div className="home__ur" lang="ur" dir="rtl">
          <h2 className="home__title-ur">{ui.genericTitle.ur}</h2>
          <p className="home__body">{ui.genericBody.ur}</p>
        </div>
      </div>
    </main>
  );
}
