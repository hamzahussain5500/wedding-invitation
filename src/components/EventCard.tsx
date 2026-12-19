// One celebration in the programme: a round badge on its top edge carrying its number (01, 02,
// 03; the star when the guest has a single event), joined to the card before it by a hairline,
// then the event's name with its name in the other language
// beneath, the date block (SUNDAY | JANUARY 3 2027 | 2:00 PM), any extra timings, the venue and
// two clear buttons. It rises softly into view (data-reveal).
import type { EventView, Ui } from "@/lib/content.server";
import type { Bi, Lang } from "@/lib/text";

import { CalendarIcon, DownloadIcon, MapPinIcon } from "./icons";
import { JasmineGarland } from "./Jasmine";
import { Seam } from "./Rule";

type Props = { event: EventView; lang: Lang; ui: Ui; index: number | null };

export function EventCard({ event, lang, ui, index }: Props) {
  const t = (b: Bi) => b[lang];
  const other: Lang = lang === "en" ? "ur" : "en";
  const headingId = `ev-${event.id}`;
  const p = event.parts;

  return (
    <article className="event" aria-labelledby={headingId} data-reveal>
      <JasmineGarland className="jas--card-end" />
      <JasmineGarland className="jas--card-start" />
      {index !== null ? (
        <span className="seam seam--event seam--num" aria-hidden="true">
          {String(index).padStart(2, "0")}
        </span>
      ) : (
        <Seam className="seam--event" />
      )}
      <h3 id={headingId} className="event__name">
        {t(event.name)}
      </h3>
      {event.name[other] !== event.name[lang] && (
        <p className="event__alt" lang={other} dir={other === "ur" ? "rtl" : "ltr"} aria-hidden="true">
          {event.name[other]}
        </p>
      )}

      {p ? (
        <div className="when" role="group" aria-label={`${t(event.date)}${event.time ? `, ${t(event.time)}` : ""}`}>
          <span className="when__side" aria-hidden="true">
            {t(p.weekday)}
          </span>
          <span className="when__mid" aria-hidden="true">
            <span className="when__month">{t(p.month)}</span>
            <span className="when__day">{p.day}</span>
            <span className="when__year">{p.year}</span>
          </span>
          <span className="when__side" aria-hidden="true">
            {event.time ? <bdi>{t(event.time)}</bdi> : <span className="tbc">{t(ui.timeTbc)}</span>}
          </span>
        </div>
      ) : (
        <p className="event__date">{t(event.date)}</p>
      )}

      {event.extraTimes.length > 0 && (
        <ul className="event__extra">
          {event.extraTimes.map((x, i) => (
            <li key={i}>
              <span>{t(x.label)}</span>
              <span className="event__extra-dot" aria-hidden="true" />
              <bdi>{t(x.time)}</bdi>
            </li>
          ))}
        </ul>
      )}

      <div className="venue">
        {event.venue ? (
          <>
            <p className="venue__name">{t(event.venue)}</p>
            <p className="venue__city">{t(event.city)}</p>
          </>
        ) : (
          <p className="venue__name tbc">{t(ui.venueTbc)}</p>
        )}
      </div>

      {(event.dressCode || event.swatches.length > 0) && (
        <div className="dress">
          <p className="dress__label">{t(ui.dressCode)}</p>
          {event.dressCode && <p className="dress__text">{t(event.dressCode)}</p>}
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
        </div>
      )}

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
    </article>
  );
}
