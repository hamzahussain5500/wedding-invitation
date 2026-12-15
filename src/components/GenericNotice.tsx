// Shown for the home page and any wrong / mistyped link. Reveals no event details:
// just the moonlit arch from the invitation cover and a polite note in both languages.
import type { CSSProperties } from "react";

import { getArt, getUi } from "@/lib/content.server";

import { Flourish } from "./art/Art";

export function GenericNotice() {
  const ui = getUi();
  const art = getArt();
  const vars = { "--bg": `url(${art.heroBackground})`, "--gold-leaf": `url(${art.goldLeaf})` } as CSSProperties;
  return (
    <main className="home" style={vars}>
      <img className="cover__bougain cover__bougain--start" src={art.bougainvillea} alt="" aria-hidden="true" />
      <img className="cover__bougain cover__bougain--end" src={art.bougainvillea} alt="" aria-hidden="true" />
      <div className="home__inner">
        <div className="cover__arch" aria-hidden="true">
          <img className="cover__moon" src={art.moon} alt="" />
          <img className="cover__frame" src={art.archFrame} alt="" />
        </div>
        <h1 className="home__title gold-text">{ui.genericTitle.en}</h1>
        <Flourish className="home__flourish" />
        <p className="home__body">{ui.genericBody.en}</p>
        <div className="home__ur" lang="ur" dir="rtl">
          <h2 className="home__title-ur">{ui.genericTitle.ur}</h2>
          <p className="home__body">{ui.genericBody.ur}</p>
        </div>
      </div>
    </main>
  );
}
