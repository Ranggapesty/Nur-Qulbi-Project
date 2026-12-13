import { SVGProps } from "react";
import { cn } from "@/lib/utils";

export type IconName =
  | "arrow-right"
  | "arrow-down"
  | "check"
  | "check-circle"
  | "chevron-left"
  | "chevron-right"
  | "close"
  | "external-link"
  | "image"
  | "location"
  | "local-shipping"
  | "menu"
  | "plus"
  | "restaurant"
  | "search"
  | "star"
  | "trash"
  | "verified"
  | "whatsapp"
  | "edit"
  | "facebook"
  | "instagram"
  | "tiktok"
  | "linktree"
  | "map"
  | "info"
  | "chevron-down"
  | "chevron-up"
  | "inbox"
  | "package"
  | "layout-dashboard"
  | "log-out"
  | "sparkles"
  | "quote"
  | "users";

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

const paths: Record<IconName, JSX.Element> = {
  "arrow-right": <path d="M5 12h14m-6-6 6 6-6 6" />,
  check: <path d="m5 13 4 4L19 7" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  "external-link": (
    <>
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </>
  ),
  location: (
    <>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </>
  ),
  whatsapp: (
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22l5.9-1.9Z M11.5 13.5c.3-.6.5-1.2.4-1.8-.1-.5-.3-.8-.7-1.1l-.9-.4-.5.9c-.2.3-.3.7-.2 1.1.1.5.5 1.2 1.2 1.9.7.7 1.4 1.1 1.9 1.3.4.1.8 0 1.1-.2l.9-.5-.4-.9c-.3-.4-.6-.6-1.1-.7l-1.8-.4c-.2 0-.4.1-.6.3l-.2.5Z" />
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </>
  ),
  "arrow-down": <path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z" />,
  "chevron-left": (
    <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
  ),
  "chevron-right": <path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />,
  star: (
    <path
      d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
      fill="currentColor"
      stroke="none"
    />
  ),
  verified: (
    <path
      d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 15-4-4 1.41-1.41L10 13.17l6.59-6.59L18 8l-8 8z"
      fill="currentColor"
      stroke="none"
    />
  ),
  restaurant: (
    <path
      d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"
      fill="currentColor"
      stroke="none"
    />
  ),
  "local-shipping": (
    <path
      d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"
      fill="currentColor"
      stroke="none"
    />
  ),
  "check-circle": (
    <path
      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
      fill="currentColor"
      stroke="none"
    />
  ),
  facebook: (
    <path
      d="M14 8.5V7c0-.7.3-1 .9-1H16V3h-2.2C11.5 3 10 4.6 10 7v1.5H8V12h2v9h3v-9h2.4l.4-3.5H13Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  tiktok: (
    <path
      d="M16.5 3c.3 2.1 1.6 3.6 3.5 4v3c-1.3 0-2.5-.4-3.6-1.1v5.9c0 3.3-2.5 5.8-5.7 5.8S5 18.1 5 14.9c0-3 2.3-5.5 5.4-5.8v3.1c-1.4.3-2.4 1.4-2.4 2.7 0 1.6 1.2 2.8 2.8 2.8s2.8-1.2 2.8-2.8V3h2.9Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  linktree: (
    <>
      <circle cx="12" cy="5" r="2" />
      <circle cx="5" cy="19" r="2" />
      <circle cx="19" cy="19" r="2" />
      <path d="M12 7v4m0 0-5.2 6M12 11l5.2 6" />
    </>
  ),
  map: (
    <>
      <path d="M9 3 3 5v16l6-2 6 2 6-2V3l-6 2-6-2Z" />
      <path d="M9 3v16M15 5v16" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-up": <path d="m18 15-6-6-6 6" />,
  inbox: (
    <>
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.5 5h13l3.5 7v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-7L5.5 5Z" />
    </>
  ),
  package: (
    <>
      <path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3Z" />
      <path d="M3 7.5 12 12l9-4.5M12 12v9" />
    </>
  ),
  "layout-dashboard": (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="11" width="7" height="10" rx="1.5" />
      <rect x="3" y="15" width="7" height="6" rx="1.5" />
    </>
  ),
  "log-out": (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </>
  ),
  sparkles: (
    <path
      d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Zm7 12 .9 2.3 2.3.9-2.3.9-.9 2.4-.9-2.4-2.3-.9 2.3-.9L19 15Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  quote: (
    <path
      d="M7.5 6C5 6 3 8 3 10.5S5 15 7.5 15c.4 0 .8 0 1.2-.1-.6 1.7-1.8 3-3.7 3.6L6 21c3.7-1 6-4.1 6-8.2C12 9.2 10.2 6 7.5 6Zm10 0C15 6 13 8 13 10.5s2 4.5 4.5 4.5c.4 0 .8 0 1.2-.1-.6 1.7-1.8 3-3.7 3.6L16 21c3.7-1 6-4.1 6-8.2C22 9.2 20.2 6 17.5 6Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
};

export function Icon({ name, size = 20, className, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
      aria-hidden
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
