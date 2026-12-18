import { PublicLayout } from "@/layouts/PublicLayout";
import { getPublicContent } from "@/features/content/server";

export const revalidate = 30;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { content, error } = await getPublicContent();
  return (
    <PublicLayout content={content} contentError={error}>
      {children}
    </PublicLayout>
  );
}
