"use client";

// "Send invites" tool for family members. Designed to be obvious on a phone:
//   1. which celebrations  2. who it's for (one family or a list)  3. big "Send on WhatsApp".
// Everything else (languages, editing the message, copying) is folded under "More options".
// A history of what was sent from this phone is kept locally so a sender can resume later.
import { useEffect, useMemo, useRef, useState } from "react";

import type { SenderOptions } from "@/lib/content.server";
import {
  buildInviteLink,
  buildShareMessage,
  whatsappShareUrl,
  type MessageLanguages,
  type Side,
} from "@/lib/share";
import { hasArabicScript, type Lang } from "@/lib/text";

import { ChatIcon } from "../icons";

type SentItem = { link: string; name: string; level: string; at: number };
const STORAGE_KEY = "sent-invites-v2";

/** Clipboard with a fallback for older Android / in-app browsers. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function loadHistory(): SentItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x) => x && typeof x.link === "string") : [];
  } catch {
    return [];
  }
}

export function SendTool({ options, siteUrl }: { options: SenderOptions; siteUrl: string }) {
  const enabledSides = options.sides.filter((s) => s.enabled);
  const [side, setSide] = useState<Side>(enabledSides[0]?.id ?? "groom");
  const [code, setCode] = useState(options.levels[0]?.code ?? "");
  const [mode, setMode] = useState<"one" | "many">("one");
  const [name, setName] = useState("");
  const [bulkNames, setBulkNames] = useState("");
  const [openLang, setOpenLang] = useState<Lang>(options.defaultLang);
  const [msgLangs, setMsgLangs] = useState<MessageLanguages>("en"); // English only unless the sender picks otherwise
  const [edited, setEdited] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [justSent, setJustSent] = useState<string | null>(null);
  const [history, setHistory] = useState<SentItem[]>([]);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => setHistory(loadHistory()), []);

  const sideInfo = options.sides.find((s) => s.id === side) ?? options.sides[0];
  const level = options.levels.find((l) => l.code === code);
  const sentLinks = useMemo(() => new Set(history.map((h) => h.link)), [history]);

  const linkFor = (n: string) => buildInviteLink({ siteUrl, code, name: n, side, lang: openLang, defaultLang: options.defaultLang });
  const messageFor = (n: string, l: string) => buildShareMessage({ templates: sideInfo.shareMessage, name: n, link: l, languages: msgLangs });

  const link = linkFor(name);
  const message = edited ?? messageFor(name, link);

  const bulk = useMemo(() => {
    const seen = new Set<string>();
    return bulkNames
      .split(/\r?\n/)
      .map((n) => n.trim().replace(/\s+/g, " ").slice(0, 60))
      .filter((n) => n && !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase()))
      .slice(0, 150)
      .map((n) => {
        const l = linkFor(n);
        return { name: n, link: l, message: messageFor(n, l) };
      });
  }, [bulkNames, siteUrl, code, side, openLang, msgLangs, sideInfo]);

  // Any change to the choices regenerates the message (discarding manual edits).
  const change = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setEdited(null);
    setJustSent(null);
  };

  const flash = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 2400);
  };

  const remember = (item: Omit<SentItem, "at">) => {
    setHistory((prev) => {
      const next = [{ ...item, at: Date.now() }, ...prev.filter((p) => p.link !== item.link)].slice(0, 300);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* private mode: history just isn't kept */
      }
      return next;
    });
  };

  const levelLabel = level?.label ?? "";
  const sendOne = () => {
    remember({ link, name: name.trim() || "(no name)", level: levelLabel });
    setJustSent(name.trim() || "this invitation");
  };
  const nextFamily = () => {
    setName("");
    setEdited(null);
    setJustSent(null);
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  const clearHistory = () => {
    if (!window.confirm("Clear the list of invitations sent from this phone?")) return;
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="send__tool">
      <p className="send__intro">
        Choose the celebrations, type the family&apos;s name, and tap <b>Send on WhatsApp</b>. WhatsApp opens with the
        invitation ready; you just pick the person.
      </p>

      {/* 1. Which celebrations */}
      <fieldset className="send__group">
        <legend className="send__step">
          <span>1</span> Which celebrations are they invited to?
        </legend>
        <div className="send__choices">
          {options.levels.map((l) => (
            <label key={l.code} className="send__choice">
              <input type="radio" name="level" value={l.code} checked={code === l.code} onChange={() => change(setCode)(l.code)} />
              <span>
                <b>{l.events.join(" + ")}</b>
                <small>{l.label}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* From (only when both sides are set up) */}
      {enabledSides.length > 1 ? (
        <fieldset className="send__group">
          <legend className="send__step">
            <span>·</span> Sent on behalf of
          </legend>
          <div className="send__choices send__choices--row">
            {enabledSides.map((s) => (
              <label key={s.id} className="send__choice">
                <input type="radio" name="side" value={s.id} checked={side === s.id} onChange={() => change(setSide)(s.id)} />
                <span>
                  <b>{s.label}</b>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <p className="send__small">Sent on behalf of: {sideInfo.label}</p>
      )}

      {/* 2. Who is it for */}
      <div className="send__group">
        <p className="send__step">
          <span>2</span> Who is it for?
        </p>
        <div className="send__tabs" role="group" aria-label="How many families">
          <button type="button" aria-pressed={mode === "one"} onClick={() => setMode("one")}>
            One family
          </button>
          <button type="button" aria-pressed={mode === "many"} onClick={() => setMode("many")}>
            A list of families
          </button>
        </div>

        {mode === "one" ? (
          <>
            <label className="sr-only" htmlFor="family">
              Family name
            </label>
            <input
              id="family"
              ref={nameRef}
              className={`send__input send__input--big${hasArabicScript(name) ? " name-ur" : ""}`}
              dir="auto"
              value={name}
              maxLength={60}
              placeholder="e.g. Khan Family"
              autoComplete="off"
              enterKeyHint="send"
              onChange={(e) => change(setName)(e.target.value)}
            />
            <p className="send__small">
              Write it as you&apos;d address them: “Khan Family”, “Uncle Tariq &amp; family”, or in Urdu “جناب بلال صاحب”.
              {!name.trim() && " Leave empty and the invitation says “Dear Family & Friends”."}
            </p>
          </>
        ) : (
          <>
            <label className="sr-only" htmlFor="families">
              Family names, one per line
            </label>
            <textarea
              id="families"
              className="send__textarea"
              dir="auto"
              rows={6}
              value={bulkNames}
              placeholder={"Khan Family\nSheikh Family\nجناب بلال صاحب"}
              onChange={(e) => setBulkNames(e.target.value)}
            />
            <p className="send__small">One name per line (up to 150). Duplicates are removed automatically.</p>
          </>
        )}
      </div>

      {/* More options (folded) */}
      <details className="send__more">
        <summary>More options: language, edit message, copy link</summary>
        <div className="send__more-body">
          <fieldset className="send__group">
            <legend className="send__label">Invitation opens in</legend>
            <div className="send__choices send__choices--row">
              {(["en", "ur"] as Lang[]).map((l) => (
                <label key={l} className="send__choice">
                  <input type="radio" name="openLang" checked={openLang === l} onChange={() => change(setOpenLang)(l)} />
                  <span>
                    <b>{l === "en" ? "English" : "اردو (Urdu)"}</b>
                  </span>
                </label>
              ))}
            </div>
            <p className="send__small">Guests can switch language on the invitation at any time.</p>
          </fieldset>

          <div className="send__group">
            <label className="send__label" htmlFor="msglang">
              WhatsApp message language
            </label>
            <select id="msglang" className="send__select" value={msgLangs} onChange={(e) => change(setMsgLangs)(e.target.value as MessageLanguages)}>
              <option value="en">English only</option>
              <option value="both">English + Urdu</option>
              <option value="ur">Urdu only</option>
            </select>
          </div>

          {mode === "one" && (
            <div className="send__group">
              <label className="send__label" htmlFor="msg">
                Message (you can edit it)
              </label>
              <textarea id="msg" className="send__textarea" dir="auto" rows={7} value={message} onChange={(e) => setEdited(e.target.value)} />
              {edited !== null && (
                <button type="button" className="send__link" onClick={() => setEdited(null)}>
                  Undo my edits
                </button>
              )}
              <p className="send__preview-link">
                Personal link: <a href={link} target="_blank" rel="noopener noreferrer">{link}</a>
              </p>
              <div className="send__actions send__actions--row">
                <button type="button" className="btn btn--ghost" onClick={async () => flash((await copyText(link)) ? "Link copied" : "Couldn't copy, please select it manually")}>
                  Copy link
                </button>
                <button type="button" className="btn btn--ghost" onClick={async () => flash((await copyText(message)) ? "Message copied" : "Couldn't copy, please select it manually")}>
                  Copy message
                </button>
              </div>
              <a className="btn btn--ghost" href={link} target="_blank" rel="noopener noreferrer">
                Preview the invitation
              </a>
            </div>
          )}
        </div>
      </details>

      {/* 3. Send */}
      {mode === "one" ? (
        <div className="send__bar">
          {justSent ? (
            <div className="send__done" role="status">
              <p>
                ✓ Opened WhatsApp for <b dir="auto">{justSent}</b>. Did it send? Then:
              </p>
              <button type="button" className="btn btn--solid" onClick={nextFamily}>
                Next family →
              </button>
            </div>
          ) : (
            <a className="btn btn--solid btn--wa btn--big" href={whatsappShareUrl(message)} target="_blank" rel="noopener noreferrer" onClick={sendOne}>
              <ChatIcon /> Send on WhatsApp{name.trim() ? ` to ${name.trim()}` : ""}
            </a>
          )}
        </div>
      ) : (
        <div className="send__group">
          <p className="send__step">
            <span>3</span> Send them one by one
          </p>
          {bulk.length === 0 ? (
            <p className="send__small">Type the names above; each family gets its own Send button here.</p>
          ) : (
            <>
              <p className="send__small">
                {bulk.filter((b) => sentLinks.has(b.link)).length} of {bulk.length} sent from this phone · {level?.events.join(" + ")}
              </p>
              <ul className="send__list">
                {bulk.map((b) => {
                  const done = sentLinks.has(b.link);
                  return (
                    <li key={b.link} className={`send__item${done ? " is-sent" : ""}`}>
                      <span className={`send__item-name${hasArabicScript(b.name) ? " name-ur" : ""}`} dir="auto">
                        {done ? "✓ " : ""}
                        {b.name}
                      </span>
                      <span className="send__item-actions">
                        <a
                          className="btn btn--solid btn--wa"
                          href={whatsappShareUrl(b.message)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => remember({ link: b.link, name: b.name, level: levelLabel })}
                        >
                          <ChatIcon /> {done ? "Send again" : "WhatsApp"}
                        </a>
                        <button type="button" className="btn btn--ghost" onClick={async () => flash((await copyText(b.message)) ? `Message for ${b.name} copied` : "Couldn't copy")}>
                          Copy
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={async () => flash((await copyText(bulk.map((b) => `${b.name}: ${b.link}`).join("\n"))) ? "All links copied" : "Couldn't copy")}
              >
                Copy all links as a list
              </button>
            </>
          )}
        </div>
      )}

      <p className="send__toast" role="status" aria-live="polite">
        {toast}
      </p>

      {/* History */}
      {history.length > 0 && (
        <details className="send__more">
          <summary>Sent from this phone ({history.length})</summary>
          <div className="send__more-body">
            <ul className="send__list">
              {history.slice(0, 60).map((h) => (
                <li key={h.link} className="send__item is-sent">
                  <span className={`send__item-name${hasArabicScript(h.name) ? " name-ur" : ""}`} dir="auto">
                    ✓ {h.name}
                  </span>
                  <small className="send__small">
                    {h.level} · {new Date(h.at).toLocaleDateString()}
                  </small>
                  <span className="send__item-actions">
                    <a className="btn btn--ghost" href={h.link} target="_blank" rel="noopener noreferrer">
                      Open
                    </a>
                    <button type="button" className="btn btn--ghost" onClick={async () => flash((await copyText(h.link)) ? "Link copied" : "Couldn't copy")}>
                      Copy link
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" className="send__link" onClick={clearHistory}>
              Clear this list
            </button>
          </div>
        </details>
      )}
    </div>
  );
}
