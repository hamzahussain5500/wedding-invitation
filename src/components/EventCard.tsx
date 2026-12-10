"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { EventView, Ui } from "@/lib/content.server";
import type { Bi, Lang } from "@/lib/text";

import { Jharoka } from "./art/Art";
import { cuspedArchPath } from "./art/paths";
import { CalendarIcon, DownloadIcon, MapPinIcon } from "./icons";
import { canUse3D } from "./three/support";

// Cusped Mughal arch used to frame each painting (mask + gold outline share one path).
const ARCH = `${cuspedArchPath(1, 1, 98, 98, 40, 5)} Z`;
const ARCH_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${ARCH}'/></svg>`,
)}")`;

type Props = { event: EventView; lang: Lang; ui: Ui; active: boolean; cardDoors: string };

/** The painting in its arch. On capable phones a shared three.js stage draws gold glass
 *  doors over it that open when the card scrolls into view; otherwise the plain image shows. */
function CardArt({ image, cardDoors, accent, active }: { image: string; cardDoors: string; accent: string; active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!active || !canUse3D() || !canvasRef.current) return;
    let cancelled = false;
    let detach: (() => void) | null = null;
    let release: (() => void) | null = null;
    import("./three/cardStage")
      .then(async ({ acquireCardStage }) => {
        if (cancelled || !canvasRef.current) return;
        const shared = acquireCardStage();
        release = shared.release;
        detach = await shared.stage.add(canvasRef.current, { painting: image, doors: cardDoors, accent });
        if (cancelled) {
          detach();
          release();
          return;
        }
        setLive(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      detach?.();
      release?.();
    };
  }, [active, image, cardDoors, accent]);

  return (
    <figure className={`event-art${live ? " is-live" : ""}`}>
      <img
        src={image}
        alt=""
        loading="lazy"
        decoding="async"
        width={800}
        height={1000}
        style={{ WebkitMaskImage: ARCH_MASK, maskImage: ARCH_MASK }}
      />
      <canvas ref={canvasRef} className="event-art__canvas" aria-hidden="true" />
      <svg className="event-art__frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={ARCH} vectorEffect="non-scaling-stroke" />
        <path d={ARCH} vectorEffect="non-scaling-stroke" className="inner" transform="translate(50 50) scale(0.965) translate(-50 -50)" />
      </svg>
    </figure>
  );
}

export function EventCard({ event, lang, ui, active, cardDoors }: Props) {
  const t = (b: Bi) => b[lang];
  const style = { "--accent": event.accent, "--tint": event.tint } as CSSProperties;
  const headingId = `ev-${event.id}`;

  return (
    <article className="event-card" style={style} aria-labelledby={headingId} data-reveal>
      {event.sticker && <img className="sticker" src={event.sticker} alt="" loading="lazy" decoding="async" aria-hidden="true" />}
      {event.image ? <CardArt image={event.image} cardDoors={cardDoors} accent={event.accent} active={active} /> : <Jharoka className="jharoka" />}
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
    </article>
  );
}
