"use client";

import Link from "next/link";
import { StatCard } from "@/components/molecules/StatCard";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { useProducts } from "@/features/products/hooks/useProducts";
import { useContent } from "@/features/content/hooks/useContent";

export default function DashboardOverviewPage() {
  const { products, loading } = useProducts({ enabled: true });
  const { content } = useContent();

  const published = products.filter((p) => p.isPublished).length;

  return (
    <div className="space-y-6">
      <div className="card-3d-emerald relative overflow-hidden rounded-xl bg-brand-600 p-6 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl opacity-15"
        >
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="admin-stars" width="44" height="44" patternUnits="userSpaceOnUse">
                <path d="M22 4L25 17L38 22L25 27L22 40L19 27L6 22L19 17Z" fill="#FFFFFF" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#admin-stars)" />
          </svg>
        </div>
        <div className="relative z-10">
          <span className="label-caps text-brand-100">Welcome back</span>
          <h2 className="mt-1 font-display text-headline-lg font-bold">
            Website Content Overview
          </h2>
          <p className="mt-1 font-body text-body-md text-white/85">
            Manage your products and business profile from this dashboard.
          </p>
          <div className="mt-4 flex gap-3">
            <Link href="/dashboard/products/new">
              <Button
                variant="ghost"
                size="sm"
                className="bg-white text-brand-700 hover:bg-mint"
              >
                <Icon name="plus" size={14} />
                New product
              </Button>
            </Link>
            <Link href="/dashboard/content">
              <Button
                variant="ghost"
                size="sm"
                className="border border-white/40 text-white hover:bg-brand-700 hover:text-white"
              >
                Edit content
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total products"
          value={loading ? "—" : products.length}
          icon={<Icon name="image" size={18} />}
        />
        <StatCard
          label="Published"
          value={loading ? "—" : published}
          icon={<Icon name="check" size={18} />}
          hint="Visible on the website"
        />
        <StatCard
          label="Draft"
          value={loading ? "—" : products.length - published}
          icon={<Icon name="edit" size={18} />}
          hint="Hidden from visitors"
        />
      </div>

      <div className="card-3d-stone rounded-xl bg-mint p-6">
        <span className="label-caps text-brand-600">Business profile</span>
        <h3 className="mt-1 font-headline text-headline-md text-ink">
          {content?.businessName ?? "Loading..."}
        </h3>
        <p className="mt-1 font-body text-body-md text-ink-variant">{content?.address}</p>
        <p className="font-body text-body-sm text-ink-variant">
          {content?.operatingHours}
        </p>
        <div className="mt-4 flex gap-3">
          <Link href="/dashboard/products">
            <Button size="sm">
              Manage products
              <Icon name="arrow-right" size={14} />
            </Button>
          </Link>
          <Link href="/dashboard/content">
            <Button size="sm" variant="outline">
              Edit content
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
