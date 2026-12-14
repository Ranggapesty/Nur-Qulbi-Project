"use client";

import { ReactNode, useState } from "react";
import { AdminSidebar } from "@/components/organisms/AdminSidebar";
import { AdminHeader } from "@/components/organisms/AdminHeader";

export function AdminLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas md:flex">
      <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <AdminHeader onMenu={() => setMenuOpen(true)} />
        <main className="flex-1 p-3 pb-6 sm:p-5 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
