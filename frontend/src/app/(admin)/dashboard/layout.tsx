"use client";

import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthGuard } from "@/features/auth/components/AuthGuard";
import { AdminHeader } from "@/components/organisms/AdminHeader";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <AdminLayout>
        <AdminHeader title="Dashboard" />
        <div className="flex-1 p-5">{children}</div>
      </AdminLayout>
    </AuthGuard>
  );
}
