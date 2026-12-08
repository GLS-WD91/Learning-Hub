import type { ReactNode, SVGProps } from 'react'

type IconName =
  | 'math'
  | 'physics'
  | 'engineering'
  | 'mill'
  | 'trading'
  | 'options'
  | 'finance'
  | 'ham'
  | 'field'
  | 'homeschool'
  | 'search'
  | 'sliders'
  | 'plus'
  | 'close'
  | 'chevron'
  | 'gear'
  | 'flame'
  | 'download'
  | 'upload'
  | 'sun'
  | 'moon'
  | 'fit'
  | 'locate'
  | 'minus'
  | 'map'
  | 'today'
  | 'library'
  | 'progress'
  | 'trash'
  | 'back'

const paths: Record<IconName, ReactNode> = {
  math: (
    <>
      <path d="M4 18V6" />
      <path d="M4 18h16" />
      <path d="M8 14c1.2-.4 2-4 3.6-4 1.5 0 2 2.2 3.4 2.2 1.2 0 2-1.2 2.8-1.6" />
    </>
  ),
  physics: (
    <>
      <circle cx="12" cy="12" r="2" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" />
    </>
  ),
  engineering: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="M8 9h8M8 12h8M8 15h5" />
    </>
  ),
  mill: (
    <>
      <path d="M3 20h18" />
      <path d="M5 20V11l4-3v12" />
      <path d="M9 20V9l6-5 5 4v12" />
      <path d="M14 14h2M14 17h2" />
    </>
  ),
  trading: (
    <>
      <path d="M7 4v16" />
      <path d="M12 7v13" />
      <path d="M17 5v15" />
      <path d="M5 9h4v6H5z" fill="currentColor" stroke="none" />
      <path d="M10 11h4v5h-4z" fill="currentColor" stroke="none" />
      <path d="M15 8h4v6h-4z" fill="currentColor" stroke="none" />
    </>
  ),
  options: (
    <>
      <path d="M12 3.5 20.5 19h-17L12 3.5z" />
      <path d="M12 10v4.5" />
      <path d="M12 17h.01" />
    </>
  ),
  finance: (
    <>
      <path d="M4 16c2.2-.6 3.2-5 5.2-5 1.8 0 2.4 3 4.4 3 1.6 0 2.6-2.4 4.2-3.2" />
      <path d="M15.5 8H20v4.2" />
      <path d="M4 20h16" />
    </>
  ),
  ham: (
    <>
      <path d="M12 21v-7" />
      <path d="M8 21h8" />
      <path d="M12 14 18.5 6" />
      <path d="M12 14 5.5 6" />
      <circle cx="12" cy="14" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  field: (
    <>
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="1.6" />
      <path d="M12 2.5V6M12 18v3.5M2.5 12H6M18 12h3.5" />
    </>
  ),
  homeschool: (
    <>
      <path d="M3 9 12 5l9 4-9 4-9-4z" />
      <path d="M7 11v5.2c0 .9 2.1 2.3 5 2.3s5-1.4 5-2.3V11" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 8h16M4 16h16" />
      <circle cx="9" cy="8" r="2" fill="var(--elev, #1b1814)" />
      <circle cx="15" cy="16" r="2" fill="var(--elev, #1b1814)" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3V20.5M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" />
    </>
  ),
  flame: (
    <path d="M12 3s4 4.2 4 8a4 4 0 0 1-8 0c0-1.2.6-2.2 1.2-3C8.4 10 8 12 9 13c.2-2.2 1.4-4.2 3-6.2.2 1.6 1.2 2.6 1.2 2.6S12.6 8 12 6.2C12 6.2 12 4.4 12 3z" />
  ),
  download: (
    <>
      <path d="M12 4v10" />
      <path d="m8 10 4 4 4-4" />
      <path d="M5 19h14" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V6" />
      <path d="m8 10 4-4 4 4" />
      <path d="M5 19h14" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </>
  ),
  moon: <path d="M16 3.5A8 8 0 1 0 20.5 14 6.2 6.2 0 0 1 16 3.5z" />,
  fit: (
    <>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21" />
    </>
  ),
  minus: <path d="M5 12h14" />,
  map: (
    <>
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="6" cy="7" r="1.4" />
      <circle cx="18" cy="8" r="1.4" />
      <circle cx="7" cy="17" r="1.4" />
      <circle cx="17" cy="16" r="1.4" />
      <path d="M8 8.2 10.4 11M16.6 9.2 13.6 11M8.2 16l2.2-2.6M15.8 15.2 13.6 13" />
    </>
  ),
  today: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M4 16.5h16" />
      <path d="M12 3v2" />
    </>
  ),
  library: (
    <>
      <path d="M5 5.5h5.5v13H5a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 5 5.5z" />
      <path d="M13.5 5.5H19a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5h-5.5v-13z" />
    </>
  ),
  progress: (
    <>
      <path d="M4 19V11" />
      <path d="M10 19V7" />
      <path d="M16 19V4" />
      <path d="M4 19h16" />
    </>
  ),
  trash: (
    <>
      <path d="M5 7h14" />
      <path d="M9 7V5h6v2" />
      <path d="M7 7l1 12h8l1-12" />
    </>
  ),
  back: <path d="M15 6 9 12l6 6" />,
}

export function Icon({
  name,
  size = 22,
  ...props
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {paths[name]}
    </svg>
  )
}

export type { IconName }
