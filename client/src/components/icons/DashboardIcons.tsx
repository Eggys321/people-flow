// Hand-built stroke icons for the dashboard screens, standing in for real
// Figma-exported assets (the Figma MCP connection was rate-limited while this
// was built — see docs/style-guide.md). Inline components, not /assets/icons
// SVG files like the rest of the app, because several of these need to render
// in more than one color (via `currentColor` + a Tailwind text-* class)
// depending on context — a plain <img src=".svg"> can't be recolored that way.
// Swap the internals for exported Figma assets later without touching callers.
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function base(props: IconProps) {
  return {
    viewBox: '0 0 20 20',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    ...props,
  };
}

export function IconGrid(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="3" width="6" height="6" rx="1.3" />
      <rect x="11" y="3" width="6" height="6" rx="1.3" />
      <rect x="3" y="11" width="6" height="6" rx="1.3" />
      <rect x="11" y="11" width="6" height="6" rx="1.3" />
    </svg>
  );
}

export function IconUsers(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="7" cy="7" r="2.5" />
      <path d="M2.5 16c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4" />
      <circle cx="14" cy="7.5" r="2" />
      <path d="M12.5 12.2c1.8.2 3 1.4 3 3.8" />
    </svg>
  );
}

export function IconUser(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="10" cy="7" r="3" />
      <path d="M3.5 16.5c0-3 3-5 6.5-5s6.5 2 6.5 5" />
    </svg>
  );
}

export function IconBuilding(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="4" y="2.5" width="9" height="15" rx="1" />
      <path d="M6.5 6h1M6.5 9h1M6.5 12h1M11 6h1M11 9h1M11 12h1" />
      <path d="M13 17.5h3v-6.5a1 1 0 0 0-1-1h-2" />
    </svg>
  );
}

export function IconBriefcase(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="2.5" y="6.5" width="15" height="9.5" rx="1.5" />
      <path d="M7 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5" />
      <path d="M2.5 11h15" />
    </svg>
  );
}

export function IconFileText(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5.5 2.5h6l3 3v12h-9z" />
      <path d="M11.5 2.5v3h3" />
      <path d="M7.5 10h5M7.5 12.7h5M7.5 15.3h3" />
    </svg>
  );
}

export function IconGlobe(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M2.5 10h15M10 2.5c2 2.3 3 4.8 3 7.5s-1 5.2-3 7.5c-2-2.3-3-4.8-3-7.5s1-5.2 3-7.5Z" />
    </svg>
  );
}

export function IconClipboardCheck(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="4.5" y="3.5" width="11" height="14" rx="1.3" />
      <path d="M7.5 3.2h5a.8.8 0 0 1 .8.8v1.2h-6.6V4a.8.8 0 0 1 .8-.8Z" />
      <path d="M7 10.8l1.8 1.8L13 8.5" />
    </svg>
  );
}

export function IconCalendar(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="4" width="14" height="13" rx="1.5" />
      <path d="M3 8h14M6.5 2.5v3M13.5 2.5v3" />
    </svg>
  );
}

export function IconCreditCard(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="2.5" y="4.5" width="15" height="11" rx="1.5" />
      <path d="M2.5 8h15" />
      <path d="M5.5 12.2h3" />
    </svg>
  );
}

export function IconBarChart(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 17.5v-5.5M8 17.5V6M13 17.5v-8.5M18 17.5V3" />
    </svg>
  );
}

export function IconSettings(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="10" cy="10" r="2.6" />
      <path d="M10 2.8v1.9M10 15.3v1.9M17.2 10h-1.9M4.7 10H2.8M15.1 4.9l-1.3 1.3M6.2 13.8l-1.3 1.3M15.1 15.1l-1.3-1.3M6.2 6.2 4.9 4.9" />
    </svg>
  );
}

export function IconHeadset(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 11v-1a7 7 0 0 1 14 0v1" />
      <rect x="2.5" y="11" width="3.5" height="5" rx="1.2" />
      <rect x="14" y="11" width="3.5" height="5" rx="1.2" />
      <path d="M15.8 16v.8a2 2 0 0 1-2 2h-2.3" />
    </svg>
  );
}

export function IconLogOut(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8 17.5H4.5a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1H8" />
      <path d="M13 14l4-4-4-4M7 10h10" />
    </svg>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="9" r="6" />
      <path d="M17.5 17.5 14 14" />
    </svg>
  );
}

export function IconBell(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 8.5a5 5 0 0 1 10 0c0 3.5 1.2 4.8 1.5 5.5h-13c.3-.7 1.5-2 1.5-5.5Z" />
      <path d="M8.2 16.5a1.8 1.8 0 0 0 3.6 0" />
    </svg>
  );
}

export function IconHelpCircle(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M7.8 7.8a2.2 2.2 0 1 1 3.3 2.2c-.7.5-1.1 1-1.1 1.9" />
      <path d="M10 14.6v.1" />
    </svg>
  );
}

export function IconMenu(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 5.5h14M3 10h14M3 14.5h14" />
    </svg>
  );
}

export function IconX(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  );
}

export function IconMegaphone(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2.5 8.2v3.6l3 .9V7.3Z" />
      <path d="M5.5 7.3 14 4v12l-8.5-3.3" />
      <path d="M14 4a4 4 0 0 1 0 8" />
      <path d="M5.8 12.7 7 16.3a1.4 1.4 0 0 0 2.6-.9l-.7-2.2" />
    </svg>
  );
}

export function IconClock(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 5.8V10l3 2" />
    </svg>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M10 3.5v13M3.5 10h13" />
    </svg>
  );
}

export function IconTrendingUp(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 13.5 8 8.5l3 3 6-6" />
      <path d="M13.5 5.5H17v3.5" />
    </svg>
  );
}

export function IconActivity(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2.5 10h3l2-5.5 3 11 2-5.5h5" />
    </svg>
  );
}

export function IconMoreVertical(props: IconProps) {
  return (
    <svg {...base(props)} fill="currentColor" stroke="none">
      <circle cx="10" cy="4.5" r="1.4" />
      <circle cx="10" cy="10" r="1.4" />
      <circle cx="10" cy="15.5" r="1.4" />
    </svg>
  );
}

export function IconEye(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2 10s2.8-5.5 8-5.5S18 10 18 10s-2.8 5.5-8 5.5S2 10 2 10Z" />
      <circle cx="10" cy="10" r="2.2" />
    </svg>
  );
}

export function IconPencil(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12.5 3.5 16.5 7.5 6.5 17.5H2.5v-4Z" />
      <path d="M11 5 15 9" />
    </svg>
  );
}

export function IconSend(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M17.5 2.5 2.5 8.7l6 2.8 2.8 6Z" />
      <path d="M17.5 2.5 9 11" />
    </svg>
  );
}

export function IconBan(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="10" cy="10" r="7" />
      <path d="M5.2 5.2 14.8 14.8" />
    </svg>
  );
}

export function IconHeart(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M10 17s-6-3.8-6-8.4C4 6 5.8 4 8 4c1.1 0 2 .6 2 .6S10.9 4 12 4c2.2 0 4 2 4 4.6C16 13.2 10 17 10 17Z" />
    </svg>
  );
}

export function IconSmile(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="10" cy="10" r="7.5" />
      <circle cx="7.3" cy="8.3" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12.7" cy="8.3" r="0.9" fill="currentColor" stroke="none" />
      <path d="M6.5 12c.8 1.3 2 2 3.5 2s2.7-.7 3.5-2" />
    </svg>
  );
}

export function IconDownload(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M10 3v10M6.5 9.5 10 13l3.5-3.5" />
      <path d="M3.5 16h13" />
    </svg>
  );
}

export function IconTrash(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3.5 5.5h13" />
      <path d="M8 5.5V3.8c0-.4.3-.7.7-.7h2.6c.4 0 .7.3.7.7v1.7" />
      <path d="M5.5 5.5 6.2 16c.05.6.5 1 1.1 1h5.4c.6 0 1.05-.4 1.1-1l.7-10.5" />
      <path d="M8.3 9v4M11.7 9v4" />
    </svg>
  );
}

export function IconUpload(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M10 13V5M6.5 8.5 10 5l3.5 3.5" />
      <path d="M3.5 16h13" />
    </svg>
  );
}

export function IconCheckCircle(props: IconProps) {
  return (
    <svg {...base(props)} fill="currentColor" stroke="none">
      <circle cx="10" cy="10" r="9" />
      <path d="M6 10.2 8.7 13 14 7" stroke="white" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconPaperclip(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M13.5 7.5 8.3 12.7a2.2 2.2 0 1 0 3.1 3.1l5.4-5.4a3.8 3.8 0 1 0-5.4-5.4L6 10.4a5.3 5.3 0 1 0 7.5 7.5" />
    </svg>
  );
}

export function IconAlertTriangle(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8.6 3.6 2.2 14.8a1.5 1.5 0 0 0 1.3 2.2h13a1.5 1.5 0 0 0 1.3-2.2L11.4 3.6a1.5 1.5 0 0 0-2.8 0Z" />
      <path d="M10 8.2v3.2" />
      <path d="M10 14.1h.01" />
    </svg>
  );
}

export function IconMail(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="2.5" y="4.5" width="15" height="11" rx="1.8" />
      <path d="M3 6 10 11l7-5" />
    </svg>
  );
}
