"use client";

type StickerProps = {
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

export default function Sticker({ className, style, children }: StickerProps) {
  return (
    <div
      className={`sticker ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

/* Doodle sticker library — original hand-drawn style SVG icons, navy ink on soft blobs */
export const stickers = {
  sparkle: (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" fill="url(#sparkle-blob)" rx="16" />
      <defs>
        <radialGradient id="sparkle-blob" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f4d774" />
          <stop offset="100%" stopColor="#eab308" />
        </radialGradient>
      </defs>
      <path
        d="M16 2 L18 8 L24 8 L20 12 L22 18 L16 14 L10 18 L12 12 L8 8 L14 8 Z"
        fill="#0b1233"
      />
    </svg>
  ),
  heart: (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" fill="url(#heart-blob)" rx="16" />
      <defs>
        <radialGradient id="heart-blob" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f4d774" />
          <stop offset="100%" stopColor="#f43f5e" />
        </radialGradient>
      </defs>
      <path
        d="M16 24 C12 24 8 20 8 16 C8 12 10 8 13 8 C15 8 16 10 17 8 C19 8 21 12 21 16 C21 20 17 24 16 24 Z"
        fill="#0b1233"
        stroke="#0b1233"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  shield: (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" fill="url(#shield-blob)" rx="16" />
      <defs>
        <radialGradient id="shield-blob" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#dccfff" />
          <stop offset="100%" stopColor="#7c3aed" />
        </radialGradient>
      </defs>
      <path
        d="M16 4 C12 4 8 8 8 14 C8 20 12 26 16 28 C20 26 24 20 24 14 C24 8 20 4 16 4 Z"
        fill="#0b1233"
        stroke="#0b1233"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 10 L16 16 M12 14 L16 18 L20 14" stroke="#0b1233" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  chat: (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" fill="url(#chat-blob)" rx="16" />
      <defs>
        <radialGradient id="chat-blob" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#dccfff" />
          <stop offset="100%" stopColor="#3b82f6" />
        </radialGradient>
      </defs>
      <path
        d="M8 26 H24 V12 H8 Z M20 8 L24 8 L24 14 L20 14 Z"
        fill="#0b1233"
        stroke="#0b1233"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="10" r="1.5" fill="#0b1233" />
      <circle cx="18" cy="10" r="1.5" fill="#0b1233" />
      <path d="M12 14 Q16 16 20 14" stroke="#0b1233" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  ),
  graph: (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" fill="url(#graph-blob)" rx="16" />
      <defs>
        <radialGradient id="graph-blob" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f4d774" />
          <stop offset="100%" stopColor="#10b981" />
        </radialGradient>
      </defs>
      <path
        d="M4 28 L10 18 L16 24 L22 10 L28 22"
        fill="none"
        stroke="#0b1233"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="18" r="2" fill="#0b1233" />
      <circle cx="16" cy="24" r="2" fill="#0b1233" />
      <circle cx="22" cy="10" r="2" fill="#0b1233" />
    </svg>
  ),
  clock: (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" fill="url(#clock-blob)" rx="16" />
      <defs>
        <radialGradient id="clock-blob" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f4d774" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="12" fill="#0b1233" stroke="#0b1233" strokeWidth="2" />
      <path d="M16 16 L16 8 M16 16 L22 14" stroke="#0b1233" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
};
