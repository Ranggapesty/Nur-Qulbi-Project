import { PublicLayout } from "@/layouts/PublicLayout";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}
