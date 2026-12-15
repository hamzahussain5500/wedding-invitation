// One celebration on old paper: the painting sits at the top of an arched card and dissolves
// into the paper, the details follow on the same sheet, painted border strips run down both
// sides, and each event has its own palette (content.js → events.*.colour).
// As the card scrolls into view the painting unveils softly and the details rise after it
// (CSS, driven by the page's data-reveal observer). With "reduce motion" it is simply there.
import type { CSSProperties } from "react";

import type { EventView, Ui } from "@/lib/content.server";
import type { Bi, Lang } from "@/lib/text";

import { CalendarIcon, DownloadIcon, MapPinIcon } from "./icons";

type Props = { event: EventView; lang: Lang; ui: Ui };

export function EventCard({ event, lang, ui }: Props) {
  const t = (b: Bi) => b[lang];
  const headingId = `ev-${event.id}`;

  const style = {
    "--accent": event.accent,
    "--tint": event.tint,
    "--paper": event.paper,
    "--wash": event.wash,
    "--glow": event.glow,
    "--strip": event.border ? `url(${event.border})` : "none",
  } as CSSProperties;

  return (
    <article className={`event-card${event.lights ? " event-card--lights" : ""}`} style={style} aria-labelledby={headingId} data-reveal>
      <div className="event-scene">
        {event.image && (
          <figure className="event-art">
            <img src={event.image} alt="" loading="lazy" decoding="async" width={900} height={1125} />
          </figure>
        )}

        <div className="event-panel">
          <h3 id={headingId} className="event-name">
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
              <a className="btn btn--solid btn--map" href={event.mapUrl} target="_blank" rel="noopener noreferrer">
                <span className="btn__badge">
                  <MapPinIcon />
                </span>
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
    </article>
  );
}
