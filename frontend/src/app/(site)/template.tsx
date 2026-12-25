import { ReactNode } from "react";

export default function SiteTemplate({ children }: { children: ReactNode }) {
  return <div className="animate-page-enter">{children}</div>;
}
