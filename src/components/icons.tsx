/* Line icons drawn to one spec: 24px box, 1.6 stroke, round caps and joins.
   Inline so there is no icon-font request and no flash of missing glyphs. */

interface IconProps {
  size?: number;
  className?: string;
}

function Svg({ size = 22, className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export const IconHome = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 10.6 12 4l8 6.6" />
    <path d="M6.2 9.6V19a1 1 0 0 0 1 1h9.6a1 1 0 0 0 1-1V9.6" />
    <path d="M10 20v-5.2h4V20" />
  </Svg>
);

export const IconCompass = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.4" />
    <path d="m14.9 9.1-1.7 4.1-4.1 1.7 1.7-4.1z" />
  </Svg>
);

export const IconCircles = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="9.4" cy="10" r="4.2" />
    <circle cx="15.4" cy="14.4" r="4.2" />
  </Svg>
);

export const IconMoon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M19.4 14.6A7.6 7.6 0 0 1 9.4 4.6a7.8 7.8 0 1 0 10 10Z" />
  </Svg>
);

export const IconSun = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.6v2M12 19.4v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.6 12h2M19.4 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
  </Svg>
);

export const IconLifeRing = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.4" />
    <circle cx="12" cy="12" r="3.4" />
    <path d="m6.1 6.1 3.5 3.5M14.4 14.4l3.5 3.5M17.9 6.1l-3.5 3.5M9.6 14.4l-3.5 3.5" />
  </Svg>
);

export const IconBook = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 4.6h9.6a2.4 2.4 0 0 1 2.4 2.4v12.4H7.4A2.4 2.4 0 0 1 5 17V4.6Z" />
    <path d="M17 19.4h2M8.2 8.4h5.6M8.2 11.8h4" />
  </Svg>
);

/** Relate: a ripple, not a heart. This is recognition, not approval. */
export const IconRelate = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="2" />
    <path d="M7.6 8.4a6 6 0 0 0 0 7.2" />
    <path d="M16.4 8.4a6 6 0 0 1 0 7.2" />
    <path d="M4.9 5.6a9.6 9.6 0 0 0 0 12.8" />
    <path d="M19.1 5.6a9.6 9.6 0 0 1 0 12.8" />
  </Svg>
);

export const IconReply = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 12.4c0 3.9-3.6 7-8 7a9 9 0 0 1-2.6-.4L4.4 20.4l1.3-3.6A6.6 6.6 0 0 1 4 12.4c0-3.9 3.6-7 8-7s8 3.1 8 7Z" />
  </Svg>
);

export const IconFlag = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 20.4V4.2" />
    <path d="M6 5.2h10.6l-1.8 3.4 1.8 3.4H6" />
  </Svg>
);

export const IconBookmark = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6.6 4.6h10.8v15.2L12 15.9l-5.4 3.9Z" />
  </Svg>
);

export const IconPlus = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 5.4v13.2M5.4 12h13.2" />
  </Svg>
);

export const IconCheck = (p: IconProps) => (
  <Svg {...p}>
    <path d="m5 12.6 4.6 4.6L19 6.8" />
  </Svg>
);

export const IconX = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6" />
  </Svg>
);

export const IconBack = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14.6 5.4 8 12l6.6 6.6" />
  </Svg>
);

export const IconChevron = (p: IconProps) => (
  <Svg {...p}>
    <path d="m9.4 5.4 6.6 6.6-6.6 6.6" />
  </Svg>
);

export const IconShield = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3.6 5.4 6.2v5.4c0 4 2.7 7.6 6.6 8.8 3.9-1.2 6.6-4.8 6.6-8.8V6.2Z" />
    <path d="m9.2 11.8 2 2 3.6-3.8" />
  </Svg>
);

export const IconLock = (p: IconProps) => (
  <Svg {...p}>
    <rect x="5" y="10.4" width="14" height="9.2" rx="2.2" />
    <path d="M8.4 10.4V8.2a3.6 3.6 0 0 1 7.2 0v2.2" />
  </Svg>
);

export const IconPhone = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8.2 4.6H5.6A1.6 1.6 0 0 0 4 6.3c.3 8 6 13.4 13.7 13.7a1.6 1.6 0 0 0 1.7-1.6v-2.6l-4-1.4-1.7 2a12.6 12.6 0 0 1-4.6-4.6l2-1.7Z" />
  </Svg>
);

export const IconMessage = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.6" y="5.4" width="16.8" height="12" rx="2.2" />
    <path d="m4.6 7 7.4 5.2L19.4 7" />
  </Svg>
);

export const IconLink = (p: IconProps) => (
  <Svg {...p}>
    <path d="M10.4 13.6a3.6 3.6 0 0 0 5.2 0l2.6-2.6a3.7 3.7 0 0 0-5.2-5.2l-1.3 1.3" />
    <path d="M13.6 10.4a3.6 3.6 0 0 0-5.2 0l-2.6 2.6a3.7 3.7 0 0 0 5.2 5.2l1.3-1.3" />
  </Svg>
);

export const IconTrash = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5.4 7h13.2M9.6 7V5.4h4.8V7M7.4 7l.8 12.2a1 1 0 0 0 1 .9h5.6a1 1 0 0 0 1-.9L16.6 7" />
  </Svg>
);

export const IconEye = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </Svg>
);

export const IconSearch = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="6.4" />
    <path d="m15.8 15.8 3.8 3.8" />
  </Svg>
);

export const IconSettings = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="2.9" />
    <path d="M19 12a7 7 0 0 0-.1-1.2l1.8-1.3-1.8-3.1-2.1.8a7 7 0 0 0-2-1.2l-.3-2.2H9.5l-.3 2.2a7 7 0 0 0-2 1.2l-2.1-.8-1.8 3.1 1.8 1.3a7.1 7.1 0 0 0 0 2.4l-1.8 1.3 1.8 3.1 2.1-.8a7 7 0 0 0 2 1.2l.3 2.2h5l.3-2.2a7 7 0 0 0 2-1.2l2.1.8 1.8-3.1-1.8-1.3c.06-.4.1-.8.1-1.2Z" />
  </Svg>
);

export const IconSpark = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 4.2 13.5 9l4.8 1.5-4.8 1.5L12 16.8l-1.5-4.8L5.7 10.5 10.5 9Z" />
    <path d="M17.8 15.6l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z" />
  </Svg>
);
