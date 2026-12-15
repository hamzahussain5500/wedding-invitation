// Small UI icons (original, simple shapes). Decorative: the buttons carry text labels.
const base = { viewBox: "0 0 24 24", "aria-hidden": true, focusable: false } as const;

/** Music note: shown while the music is paused. */
export const NoteIcon = () => (
  <svg {...base}>
    <path d="M9 17.5V6.2l10-2.2v11.3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <ellipse cx="6.8" cy="17.6" rx="2.6" ry="2" fill="currentColor" />
    <ellipse cx="16.8" cy="15.4" rx="2.6" ry="2" fill="currentColor" />
  </svg>
);

/** Three softly moving bars: shown while the music plays. */
export const PlayingIcon = () => (
  <svg {...base} className="eq">
    <rect x="5" y="6" width="2.2" height="12" rx="1.1" fill="currentColor" />
    <rect x="10.9" y="6" width="2.2" height="12" rx="1.1" fill="currentColor" />
    <rect x="16.8" y="6" width="2.2" height="12" rx="1.1" fill="currentColor" />
  </svg>
);

export const ChevronIcon = () => (
  <svg {...base}>
    <path d="M6.5 9.5 12 15l5.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** A coloured map pin (reads instantly as "maps"), drawn on a small ivory disc by the CSS. */
export const MapPinIcon = () => (
  <svg {...base}>
    <path d="M12 22s-6.8-6.4-6.8-11.6a6.8 6.8 0 0 1 13.6 0C18.8 15.6 12 22 12 22z" fill="#E5493A" />
    <path d="M12 22s-6.8-6.4-6.8-11.6c0-1.6.6-3.1 1.5-4.3L12 11.4z" fill="#C5322A" opacity="0.55" />
    <circle cx="12" cy="10.2" r="2.7" fill="#7A1A12" />
  </svg>
);

export const CalendarIcon = () => (
  <svg {...base}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M12 12.8v4.4M9.8 15h4.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ChatIcon = () => (
  <svg {...base}>
    <path
      d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M8.5 10.5h7M8.5 13.5h4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const PhoneIcon = () => (
  <svg {...base}>
    <path
      d="M6.6 3.5h2.6l1.5 4-2 1.3a11 11 0 0 0 6.5 6.5l1.3-2 4 1.5v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const DownloadIcon = () => (
  <svg {...base}>
    <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
