"use client";

// One event on old paper: the painting is printed into the paper at the top and fades into it,
// the details sit right on the same paper, painted border strips run down both sides, and each
// event has its own palette. Closed doors (each event's own texture) cover the WHOLE card; when
// it scrolls into view they knock, swing open in 3D and the scene rushes forward.
// Pure CSS 3D: light on phone memory, works everywhere. With "reduce motion" it is simply open.
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { EventView, Ui } from "@/lib/content.server";
import type { Bi, Lang } from "@/lib/text";

import { CalendarIcon, DownloadIcon, MapPinIcon } from "./icons";

type Props = { event: EventView; lang: Lang; ui: Ui; active: boolean; cardDoors: string };
type DoorState = "none" | "closed" | "knock" | "open" | "gone";

export function EventCard({ event, lang, ui, active, cardDoors }: Props) {
  const t = (b: Bi) => b[lang];
  const ref = useRef<HTMLElement>(null);
  const [doors, setDoors] = useState<DoorState>("none");
  const headingId = `ev-${event.id}`;

  // Doors appear once the invitation is open (unless the guest prefers reduced motion),
  // then open the first time the card is properly in view.
  useEffect(() => {
    if (!active || !ref.current) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setDoors("closed");
    const el = ref.current;
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.32) return;
        io.disconnect();
        timers.push(window.setTimeout(() => setDoors("knock"), 250));
        timers.push(window.setTimeout(() => setDoors("open"), 900));
        timers.push(window.setTimeout(() => setDoors("gone"), 3600));
      },
      { threshold: [0, 0.32] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [active]);

  const style = {
    "--accent": event.accent,
    "--tint": event.tint,
    "--paper": event.paper,
    "--wash": event.wash,
    "--glow": event.glow,
    "--strip": event.border ? `url(${event.border})` : "none",
    "--door": `url(${cardDoors})`,
  } as CSSProperties;

  return (
    <article ref={ref} className={`event-card doors-${doors}${event.lights ? " event-card--lights" : ""}`} style={style} aria-labelledby={headingId}>
      {event.sticker && <img className="sticker" src={event.sticker} alt="" loading="lazy" decoding="async" aria-hidden="true" />}

      <div className="event-scene">
        {event.image && (
          <figure className="event-art">
            <img src={event.image} alt="" loading="lazy" decoding="async" width={800} height={1000} />
          </figure>
        )}

        <div className="event-panel">
          <div className="event-content">
            <h3 id={headingId} className="event-name display">
              {t(event.name)}
            </h3>
            <p className="event-date">{t(event.date)}</p>
  
            <dl className="details">
              <div>
                <dt>{t(ui.time)}</dt>
                <dd>
                  {event.time ? (
                    <>
                      <bdi>{t(event.time)}</bdi>
                      <span className="tz">({t(ui.pakistanTime)})</span>
                    </>
                  ) : (
                    <span className="tbc">{t(ui.timeTbc)}</span>
                  )}
                  {event.extraTimes.map((x, i) => (
                    <span className="extra" key={i}>
                      {t(x.label)}: <bdi>{t(x.time)}</bdi>
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt>{t(ui.venue)}</dt>
                <dd>
                  {event.venue ? (
                    <>
                      {t(event.venue)}
                      <span className="tz">{t(event.city)}</span>
                    </>
                  ) : (
                    <span className="tbc">{t(ui.venueTbc)}</span>
                  )}
                </dd>
              </div>
              {(event.dressCode || event.swatches.length > 0) && (
                <div>
                  <dt>{t(ui.dressCode)}</dt>
                  <dd>
                    {event.dressCode && <span className="dress">{t(event.dressCode)}</span>}
                    {event.swatches.length > 0 && (
                      <ul className="swatches">
                        {event.swatches.map((sw) => (
                          <li key={sw.hex}>
                            <span className="swatch" style={{ background: sw.hex }} aria-hidden="true" />
                            {t(sw.name)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </dd>
                </div>
              )}
            </dl>

            <div className="actions">
              {event.mapUrl && (
                <a className="btn btn--solid" href={event.mapUrl} target="_blank" rel="noopener noreferrer">
                  <MapPinIcon />
                  {t(ui.openMap)}
                </a>
              )}
              {event.calendar ? (
                <details className="cal">
                  <summary className="btn btn--ghost">
                    <CalendarIcon />
                    {t(ui.addToCalendar)}
                  </summary>
                  <div className="cal__menu">
                    <a className="btn btn--ghost" href={event.calendar.google} target="_blank" rel="noopener noreferrer">
                      <CalendarIcon />
                      {t(ui.googleCalendar)}
                    </a>
                    <a className="btn btn--ghost" href={event.calendar.ics} download={`${event.id}.ics`}>
                      <DownloadIcon />
                      {t(ui.otherCalendar)}
                    </a>
                  </div>
                </details>
              ) : (
                <p className="hint">{t(ui.calendarLater)}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {doors !== "none" && doors !== "gone" && (
        <div className="event-doors" aria-hidden="true">
          <span className="event-doors__light" />
          <span className="event-door event-door--left">
            <span className="event-door__face" />
            <span className="event-door__shade" />
            <span className="event-door__ring" />
          </span>
          <span className="event-door event-door--right">
            <span className="event-door__face" />
            <span className="event-door__shade" />
            <span className="event-door__ring" />
          </span>
        </div>
      )}
    </article>
  );
}
