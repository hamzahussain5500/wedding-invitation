"use client";

// The whole guest-facing invitation, as one calm scroll:
//   cover (the complete invitation: greeting, couple, parents, dates) → the celebrations →
//   contacts → closing dua.
// Nothing to "get through": every section simply rises into view as the guest scrolls.
// The page receives ONLY this guest's slice of content (their level's events, their side's
// sign-off and contacts) from the server.
import { useEffect, useRef, useState } from "react";

import type { InviteView } from "@/lib/content.server";
import { hasArabicScript, type Bi, type Lang } from "@/lib/text";

import { EventCard } from "./EventCard";
import { ChatIcon, ChevronIcon, PhoneIcon } from "./icons";
import { LanguageToggle } from "./LanguageToggle";
import { MUSIC_START_EVENT, MusicButton } from "./MusicButton";
import { Rule } from "./Rule";

export function Invitation({ view, defaultLang }: { view: InviteView; defaultLang: Lang }) {
  const [lang, setLang] = useState<Lang>(view.initialLang);
  const rootRef = useRef<HTMLDivElement>(null);
  const t = (b: Bi) => b[lang];
  const { ui, couple } = view;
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
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const viewCelebrations = () => {
    if (view.music?.autoplay) window.dispatchEvent(new Event(MUSIC_START_EVENT));
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("celebrations")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const inviteAfter = t(ui.inviteAfter).trim();

  return (
    <div ref={rootRef} className="inv" lang={lang} dir={isUr ? "rtl" : "ltr"}>
      <LanguageToggle lang={lang} onChange={setLang} label={t(ui.language)} />

      {/* ---------- Cover: the complete invitation on one screen ---------- */}
      <header className="cover">
        <div className="cover__frame" aria-hidden="true" />
        <div className="cover__inner">
          <p className="bismillah" lang="ar" dir="rtl">
            {view.bismillah}
          </p>

          <p className="cover__greeting">
            <Greeting lang={lang} name={view.guestName} template={ui.greeting} fallback={ui.greetingFallback} />
          </p>
          <p className="cover__lead">{t(ui.inviteBefore)}</p>

          <h1 className="couple">
            <span className="couple__person">
              <span className="couple__name">{t(couple.groom)}</span>
              {couple.groomParents && (
                <span className="couple__parents">
                  {t(ui.sonOf)} {t(couple.groomParents)}
                </span>
              )}
            </span>
            <span className="couple__and">{t(ui.and)}</span>
            <span className="couple__person">
              <span className="couple__name">{t(couple.bride)}</span>
              {couple.brideParents && (
                <span className="couple__parents">
                  {t(ui.daughterOf)} {t(couple.brideParents)}
                </span>
              )}
            </span>
          </h1>

          {inviteAfter && <p className="cover__lead cover__lead--after">{inviteAfter}</p>}

          <Rule className="cover__rule" />
          <p className="cover__when">
            <bdi>{t(view.dates)}</bdi>
            <span className="dot" aria-hidden="true">
              ·
            </span>
            {t(view.city)}
          </p>
        </div>

        <button type="button" className="cover__next" onClick={viewCelebrations}>
          <span>{t(ui.viewCelebrations)}</span>
          <ChevronIcon />
        </button>
      </header>

      <main className="page">
        {/* ---------- The celebrations ---------- */}
        <section id="celebrations" className="events" aria-labelledby="events-title">
          <header className="section-head" data-reveal>
            <h2 id="events-title" className="section-title">
              {t(ui.celebrations)}
            </h2>
            <Rule />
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
              <h2 id="contacts-title" className="section-title section-title--small">
                {t(ui.contactsTitle)}
              </h2>
              <Rule />
            </header>
            <div className="contacts">
              {view.contacts.map((c) => (
                <div className="contact" key={c.href} data-reveal>
                  <p className="contact__name">{t(c.name)}</p>
                  {c.relation && <p className="contact__relation">{t(c.relation)}</p>}
                  <div className="contact__actions">
                    <a className="btn btn--solid" href={c.href} target="_blank" rel="noopener noreferrer">
                      <ChatIcon />
                      {t(ui.whatsapp)}
                    </a>
                    <a className="btn btn--ghost" href={c.tel}>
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

      {/* ---------- Closing ---------- */}
      <footer className="closing">
        <div className="closing__inner" data-reveal>
          <p className="dua">{t(view.footer.dua)}</p>
          <Rule className="closing__rule" />
          <p className="thanks">{t(view.footer.thanks)}</p>
          {view.signOff && (
            <div className="signoff">
              {view.footer.withLove && <p className="signoff__label">{t(view.footer.withLove)}</p>}
              <p className="signoff__name">{t(view.signOff)}</p>
            </div>
          )}
          <p className="closing__couple">
            {t(couple.groom)} <span className="couple__and">{t(ui.and)}</span> {t(couple.bride)}
          </p>
          <p className="closing__date">
            <bdi>{t(view.dates)}</bdi> · {t(view.city)}
          </p>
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
