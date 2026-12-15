"use client";

// The whole guest-facing invitation, as one calm scroll:
//   cover (greeting, moonlit arch, names) → invitation wording → each celebration → contacts → closing dua.
// No doors, no overlays, nothing to "get through": every section simply rises into view as the guest
// scrolls. The page receives ONLY this guest's slice of content (their level's events, their side's
// wording and contacts) from the server.
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { InviteView } from "@/lib/content.server";
import { hasArabicScript, type Bi, type Lang } from "@/lib/text";

import { Flourish } from "./art/Art";
import { EventCard } from "./EventCard";
import { ChatIcon, ChevronIcon, PhoneIcon } from "./icons";
import { LanguageToggle } from "./LanguageToggle";
import { MUSIC_START_EVENT, MusicButton } from "./MusicButton";

export function Invitation({ view, defaultLang }: { view: InviteView; defaultLang: Lang }) {
  const [lang, setLang] = useState<Lang>(view.initialLang);
  const rootRef = useRef<HTMLDivElement>(null);
  const t = (b: Bi) => b[lang];
  const { ui, art } = view;
  const isUr = lang === "ur";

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

  // Warm up the Urdu fonts once the page has settled, so the language toggle is instant.
  useEffect(() => {
    if (!("fonts" in document)) return;
    const id = window.setTimeout(() => {
      const css = getComputedStyle(document.documentElement);
      for (const v of ["--font-urdu", "--font-urdu-display"]) {
        const family = css.getPropertyValue(v).trim();
        if (family) document.fonts.load(`16px ${family}`, "اردو").catch(() => {});
      }
    }, 2500);
    return () => window.clearTimeout(id);
  }, []);

  // Scroll reveals: anything marked data-reveal rises softly into place the first time it
  // comes into view. Content is fully visible without JavaScript or with "reduce motion".
  // (A data attribute, not a class, so React re-renders never undo it.)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const show = (el: Element) => el.setAttribute("data-shown", "");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      items.forEach(show);
      return;
    }
    root.classList.add("js-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const openInvitation = () => {
    if (view.music?.autoplay) window.dispatchEvent(new Event(MUSIC_START_EVENT));
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("invitation")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const greeting = <Greeting lang={lang} name={view.guestName} template={ui.greeting} fallback={ui.greetingFallback} />;
  const vars = { "--gold-leaf": `url(${art.goldLeaf})` } as CSSProperties;

  return (
    <div ref={rootRef} className="inv" lang={lang} dir={isUr ? "rtl" : "ltr"} style={vars}>
      <LanguageToggle lang={lang} onChange={setLang} label={t(ui.language)} />

      {/* ---------- Cover: the guest's name, a moonlit arch and the couple ---------- */}
      <header className="cover" style={{ "--bg": `url(${art.heroBackground})` } as CSSProperties}>
        <img className="cover__bougain cover__bougain--start" src={art.bougainvillea} alt="" aria-hidden="true" />
        <img className="cover__bougain cover__bougain--end" src={art.bougainvillea} alt="" aria-hidden="true" />

        <div className="cover__inner">
          <p className="bismillah" lang="ar" dir="rtl">
            {view.bismillah}
          </p>
          <div className="cover__arch" aria-hidden="true">
            <img className="cover__moon" src={art.moon} alt="" fetchPriority="high" />
            <img className="cover__frame" src={art.archFrame} alt="" fetchPriority="high" />
          </div>
          <p className="cover__greeting">{greeting}</p>
          <p className="cover__invited">{t(ui.youAreInvited)}</p>
          <h1 className="names gold-text">
            <span>{t(view.couple.groom)}</span>
            <span className="amp">{t(ui.and)}</span>
            <span>{t(view.couple.bride)}</span>
          </h1>
          <p className="cover__date">{t(view.dateLine)}</p>
        </div>

        <button type="button" className="cover__open" onClick={openInvitation}>
          <span>{t(ui.openInvitation)}</span>
          <ChevronIcon />
        </button>
      </header>

      <main className="page">
        {/* ---------- The invitation wording ---------- */}
        <section id="invitation" className="wording" aria-label={t(ui.youAreInvited)} data-reveal>
          <Flourish className="wording__flourish" />
          {view.wording[lang].map((line, i) => (
            <p key={i} className={line.isName ? "wname" : undefined}>
              {line.text}
            </p>
          ))}
          <img className="wording__gajra" src={art.gajra} alt="" aria-hidden="true" loading="lazy" decoding="async" />
        </section>

        {/* ---------- The celebrations ---------- */}
        <section className="events" aria-labelledby="events-title">
          <header className="section-head" data-reveal>
            <h2 id="events-title" className="section-title gold-text">
              {t(ui.celebrations)}
            </h2>
            <Flourish className="section-head__flourish" />
          </header>
          <div className="events__list">
            {view.events.map((ev) => (
              <EventCard key={ev.id} event={ev} lang={lang} ui={ui} />
            ))}
          </div>
        </section>

        {view.notes.length > 0 && (
          <section className="notes">
            {view.notes.map((n, i) => (
              <div className="note" key={i} data-reveal>
                <h2 className="note__title">{t(n.title)}</h2>
                <p>{t(n.body)}</p>
              </div>
            ))}
          </section>
        )}

        {view.contacts.length > 0 && (
          <section className="contacts-section" aria-labelledby="contacts-title">
            <header className="section-head" data-reveal>
              <h2 id="contacts-title" className="section-title section-title--small gold-text">
                {t(ui.contactsTitle)}
              </h2>
            </header>
            <div className="contacts">
              {view.contacts.map((c) => (
                <div className="contact" key={c.href} data-reveal>
                  <p className="contact__name">{t(c.name)}</p>
                  {c.relation && <p className="contact__relation">{t(c.relation)}</p>}
                  <div className="contact__actions">
                    <a className="btn btn--solid btn--wa" href={c.href} target="_blank" rel="noopener noreferrer">
                      <ChatIcon />
                      {t(ui.whatsapp)}
                    </a>
                    <a className="btn btn--ghost btn--wa" href={c.tel}>
                      <PhoneIcon />
                      {t(ui.call)}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ---------- Closing: candlelight and a dua ---------- */}
      <footer className="closing">
        <div className="closing__inner" data-reveal>
          <div className="closing__diyas">
            <img src={art.diyas} alt="" aria-hidden="true" loading="lazy" decoding="async" />
          </div>
          <p className="dua">{t(view.footer.dua)}</p>
          <Flourish className="closing__flourish" />
          <p className="thanks">{t(view.footer.thanks)}</p>
          {view.signOff && <p className="signoff">{t(view.signOff)}</p>}
          <p className="closing__date">{t(view.dateLine)}</p>
          {view.music?.credit && <p className="credit">{view.music.credit}</p>}
        </div>
      </footer>

      {view.music && <MusicButton src={view.music.src} playLabel={t(ui.playMusic)} pauseLabel={t(ui.pauseMusic)} autoplay={view.music.autoplay} />}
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
