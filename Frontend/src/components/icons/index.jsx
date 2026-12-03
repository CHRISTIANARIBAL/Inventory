// Hand-drawn line icons (from the approved mockup). No icon library.

function Svg({ size = 24, children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const OntIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="10" width="18" height="9" rx="2" />
    <path d="M7 10V5M17 10V5" />
    <circle cx="7" cy="14.5" r=".8" fill="currentColor" />
    <circle cx="10" cy="14.5" r=".8" fill="currentColor" />
  </Svg>
);

export const ReelIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="3" />
    <path d="M12 3.5v5M12 15.5v5" />
  </Svg>
);

export const NapIcon = (p) => (
  <Svg {...p}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M8 8h8M8 12h8M8 16h8" />
  </Svg>
);

export const PlugIcon = (p) => (
  <Svg {...p}>
    <rect x="8" y="3" width="8" height="9" rx="1" />
    <path d="M12 12v4c0 3-3 3-3 5" />
  </Svg>
);

export const CamIcon = (p) => (
  <Svg {...p}>
    <path d="M4 9a8 8 0 0 1 16 0v1H4z" />
    <circle cx="12" cy="14" r="4" />
    <circle cx="12" cy="14" r="1.3" fill="currentColor" />
  </Svg>
);

export const RackIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="6" width="18" height="5" rx="1" />
    <rect x="3" y="13" width="18" height="5" rx="1" />
    <path d="M6 8.5h1M6 15.5h1M14 8.5h4M14 15.5h4" />
  </Svg>
);

export const SfpIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="8" width="14" height="8" rx="1" />
    <path d="M17 10h4v4h-4" />
  </Svg>
);

export const ToolIcon = (p) => (
  <Svg {...p}>
    <path d="M6 18 15 9M14 5l5 5-2 2-5-5z" />
  </Svg>
);

export const SearchIcon = (p) => (
  <Svg strokeWidth="2" {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Svg>
);

export const MoonIcon = (p) => (
  <Svg strokeWidth="1.8" {...p}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </Svg>
);

export const SunIcon = (p) => (
  <Svg strokeWidth="1.8" {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Svg>
);
