// Shown for the home page and any wrong / mistyped link. Reveals no event details:
// just the painted setting, the couple's monogram and a polite note in both languages.
import type { CSSProperties } from "react";

import { getArt, getCouple, getUi } from "@/lib/content.server";

import { Monogram } from "./art/Art";

export function GenericNotice() {
  const ui = getUi();
  const art = getArt();
  const { initials } = getCouple();
  const vars = { "--bg": `url(${art.openingBackdrop})`, "--gold-leaf": `url(${art.goldLeaf})` } as CSSProperties;
  return (
    <main className="home" style={vars}>
      <img className="home__curtain home__curtain--start" src={art.curtain} alt="" aria-hidden="true" />
      <img className="home__curtain home__curtain--end" src={art.curtain} alt="" aria-hidden="true" />
      <img className="home__bougain" src={art.bougainvillea} alt="" aria-hidden="true" />
      <div className="home__inner">
        <div className="hero-arch" aria-hidden="true">
          <img className="hero-arch__moon" src={art.moon} alt="" />
          <Monogram className="hero-arch__mono" initials={initials} />
          <img className="hero-arch__frame" src={art.archFrame} alt="" />
        </div>
        <h1 className="home__title display gold-text">{ui.genericTitle.en}</h1>
        <div className="home__card parchment">
          <p>{ui.genericBody.en}</p>
          <div lang="ur" dir="rtl">
            <h2 className="home__title-ur display">{ui.genericTitle.ur}</h2>
            <p>{ui.genericBody.ur}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
