"use client";

// The whole guest-facing invitation. Receives ONLY this guest's slice of content
// (their level's events, their host side's wording and contacts) from the server.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import type { InviteView } from "@/lib/content.server";
import { hasArabicScript, type Bi, type Lang } from "@/lib/text";

import { Monogram } from "./art/Art";
import { EventCard } from "./EventCard";
import { ChatIcon, PhoneIcon } from "./icons";
import { LanguageToggle } from "./LanguageToggle";
import { MusicButton } from "./MusicButton";
import { OpeningScreen } from "./OpeningScreen";
import type { PetalsLayer } from "./three/petalsLayer";
import { canUse3D } from "./three/support";

type Stage = "closed" | "opening" | "open";

export function Invitation({ view, defaultLang }: { view: InviteView; defaultLang: Lang }) {
  const [lang, setLang] = useState<Lang>(view.initialLang);
  const [stage, setStage] = useState<Stage>("closed");
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const petalsRef = useRef<HTMLCanvasElement>(null);
  const t = (b: Bi) => b[lang];
  const { ui, art } = view;
  const isOpen = stage === "open";

  // Keep <html lang> and the address bar's &lang= in sync with the toggle,
  // so a reload or a re-shared link keeps the chosen language.
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      const url = new URL(window.location.href);
      if (lang === defaultLang) url.searchParams.delete("lang");
      else url.searchParams.set("lang", lang);
      window.history.replaceState(window.history.state, "", url);
    } catch {
      /* older in-app browsers: not important */
    }
  }, [lang, defaultLang]);

  // Lock page scroll while the doors are closed.
  useEffect(() => {
    if (isOpen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [isOpen]);

  // Warm up the Urdu fonts in the background so the language toggle is instant.
  useEffect(() => {
    if (!isOpen || !("fonts" in document)) return;
    const css = getComputedStyle(document.documentElement);
    for (const v of ["--font-urdu", "--font-urdu-display"]) {
      const family = css.getPropertyValue(v).trim();
      if (family) document.fonts.load(`16px ${family}`, "اردو").catch(() => {});
    }
  }, [isOpen]);

  // Scroll-linked motion (GSAP), started once the doors have opened.
  useEffect(() => {
    if (!isOpen || !rootRef.current) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    import("./motion")
      .then(({ initMotion }) => {
        if (!cancelled && rootRef.current) cleanup = initMotion(rootRef.current);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [isOpen]);

  // Drifting petals and gold dust behind the page (three.js, capable devices only).
  useEffect(() => {
    if (!isOpen || !canUse3D()) return;
    let layer: PetalsLayer | null = null;
    let cancelled = false;
    import("./three/petalsLayer")
      .then(({ createPetalsLayer }) => {
        if (!cancelled && petalsRef.current) layer = createPetalsLayer(petalsRef.current);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      layer?.dispose();
    };
  }, [isOpen]);

  const handleOpened = useCallback(() => {
    setStage("open");
    // Move keyboard / screen-reader focus to the invitation itself.
    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    window.scrollTo(0, 0);
  }, []);

  const greeting = <Greeting lang={lang} name={view.guestName} template={ui.greeting} fallback={ui.greetingFallback} />;
  const isUr = lang === "ur";
  const vars = { "--gold-leaf": `url(${art.goldLeaf})` } as CSSProperties;
  const bg = (url: string) => ({ "--bg": `url(${url})` }) as CSSProperties;

  return (
    <div ref={rootRef} className={`inv${isOpen ? " is-open" : ""}`} lang={lang} dir={isUr ? "rtl" : "ltr"} style={vars}>
      <LanguageToggle lang={lang} onChange={setLang} label={t(ui.language)} />
      <canvas ref={petalsRef} className="petals-layer" aria-hidden="true" />

      {!isOpen && (
        <OpeningScreen
          lang={lang}
          greeting={greeting}
          initials={view.couple.initials}
          invitedText={t(ui.youAreInvited)}
          tapText={t(ui.tapToOpen)}
          openLabel={t(ui.openInvitation)}
          skipText={t(ui.skip)}
          backdropUrl={art.openingBackdrop}
          doorsUrl={art.doors}
          curtainUrl={art.curtain}
          autoplayMusic={Boolean(view.music?.autoplay)}
          onStart={() => setStage("opening")}
          onDone={handleOpened}
        />
      )}

      <div className="page" inert={!isOpen}>
        {/* ---------- Hero: moonlit carved arch on maroon damask ---------- */}
        <header className="hero bleed" style={bg(art.heroBackground)}>
          <img className="hero__bougain hero__bougain--start" src={art.bougainvillea} alt="" aria-hidden="true" />
          <img className="hero__bougain hero__bougain--end" src={art.bougainvillea} alt="" aria-hidden="true" />
          <div className="tile-strip" aria-hidden="true" />
          <div className="hero__inner">
            <p className="bismillah" lang="ar" dir="rtl">
              {view.bismillah}
            </p>
            <div className="hero-arch" aria-hidden="true">
              <img className="hero-arch__moon" src={art.moon} alt="" data-parallax="0.12" />
              <Monogram className="hero-arch__mono" initials={view.couple.initials} />
              <img className="hero-arch__frame" src={art.archFrame} alt="" />
            </div>
            <p className="invited-line">{t(ui.youAreInvited)}</p>
            <h1 className="names script gold-text" ref={headingRef} tabIndex={-1}>
              <span>{t(view.couple.groom)}</span>
              <span className="amp">{t(ui.and)}</span>
              <span>{t(view.couple.bride)}</span>
            </h1>
            <p className="dateline display">{t(view.dateLine)}</p>
          </div>
          <div className="ribbon" style={bg(art.ribbon)} aria-hidden="true" />
        </header>

        {/* ---------- Wording on parchment, crowned by mehndi hands ---------- */}
        <section className="wording parchment" aria-label={t(ui.youAreInvited)} data-reveal>
          <img className="wording__crown" src={art.crown} alt="" aria-hidden="true" loading="lazy" />
          <p className="greeting script">{greeting}</p>
          {view.wording[lang].map((line, i) => (
            <p key={i} className={line.isName ? "wname script" : undefined}>
              {line.text}
            </p>
          ))}
          <img className="wording__gajra" src={art.gajra} alt="" aria-hidden="true" loading="lazy" data-parallax="0.25" />
        </section>

        <div className="medallion-divider" aria-hidden="true">
          <span className="medallion-divider__line" />
          <img src={art.medallion} alt="" loading="lazy" data-spin />
          <span className="medallion-divider__line" />
        </div>

        {/* ---------- Events on the carpet ---------- */}
        <section className="bleed events-band" style={bg(art.eventsBackground)} aria-labelledby="events-title">
          <div className="bleed__inner">
            <div className="events-title">
              <img className="events-title__chhatri" src={art.chhatri} alt="" aria-hidden="true" loading="lazy" data-parallax="0.35" />
              <h2 id="events-title" className="section-title display gold-text" data-reveal>
                {t(ui.celebrations)}
              </h2>
              <img className="events-title__chhatri events-title__chhatri--end" src={art.chhatri} alt="" aria-hidden="true" loading="lazy" data-parallax="0.35" />
            </div>
            <div className="events">
              {view.events.map((ev) => (
                <EventCard key={ev.id} event={ev} lang={lang} ui={ui} active={isOpen} cardDoors={ev.door ?? art.cardDoors} />
              ))}
            </div>
          </div>
        </section>

        <div className="medallion-divider medallion-divider--star" aria-hidden="true">
          <span className="medallion-divider__line" />
          <img src={art.star} alt="" loading="lazy" data-spin />
          <span className="medallion-divider__line" />
        </div>

        {view.notes.length > 0 && (
          <section className="notes" data-reveal>
            {view.notes.map((n, i) => (
              <div className="note parchment" key={i}>
                <h2 className="note__title display">{t(n.title)}</h2>
                <p>{t(n.body)}</p>
              </div>
            ))}
          </section>
        )}

        {view.contacts.length > 0 && (
          <section className="contacts-section" aria-labelledby="contacts-title">
            <img className="contacts-section__peacock" src={art.peacock} alt="" aria-hidden="true" loading="lazy" data-parallax="0.3" />
            <h2 id="contacts-title" className="section-title display gold-text" data-reveal>
              {t(ui.contactsTitle)}
            </h2>
            <div className="contacts">
              {view.contacts.map((c) => (
                <div className="contact parchment" key={c.href} data-reveal>
                  <p className="contact__name script">{t(c.name)}</p>
                  {c.relation && <p className="contact__relation">{t(c.relation)}</p>}
                  <a className="btn btn--solid btn--wa" href={c.href} target="_blank" rel="noopener noreferrer">
                    <ChatIcon />
                    {t(ui.whatsapp)}
                  </a>
                  <a className="btn btn--ghost btn--wa" href={c.tel}>
                    <PhoneIcon />
                    {t(ui.call)}
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ---------- Footer: diyas and dua on the painted tiles ---------- */}
        <footer className="bleed footer-band" style={bg(art.footerBackground)}>
          <div className="footer-card parchment" data-reveal>
            <img className="footer-card__diyas" src={art.diyas} alt="" aria-hidden="true" loading="lazy" />
            <p className="dua script">{t(view.footer.dua)}</p>
            <p className="thanks">{t(view.footer.thanks)}</p>
            {view.signOff && <p className="signoff">{t(view.signOff)}</p>}
            {view.music?.credit && <p className="credit">{view.music.credit}</p>}
          </div>
          <div className="tile-strip" aria-hidden="true" />
        </footer>
      </div>

      {view.music && <MusicButton src={view.music.src} playLabel={t(ui.playMusic)} pauseLabel={t(ui.pauseMusic)} />}
    </div>
  );
}

/** "Dear {name}" with the name isolated (bidi-safe) and in the right script's font. */
function Greeting({ lang, name, template, fallback }: { lang: Lang; name: string | null; template: Bi; fallback: Bi }) {
  if (!name) return <>{fallback[lang]}</>;
  const [before, after = ""] = template[lang].split("{name}");
  const urduName = hasArabicScript(name);
  return (
    <>
      {before}
      <bdi className={urduName ? "name-ur" : "name-latin"} lang={urduName ? "ur" : "en"}>
        {name}
      </bdi>
      {after}
    </>
  );
}
