import { ReactNode } from "react";
import { Text } from "@/components/atoms/Text";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  hint?: string;
  className?: string;
}

export function StatCard({ label, value, icon, hint, className }: StatCardProps) {
  return (
    <div className={cn("card-3d-stone rounded-xl bg-warmstone p-5", className)}>
      <div className="flex items-start justify-between">
        <span className="label-caps text-ink-variant">{label}</span>
        {icon && <span className="text-brand-600">{icon}</span>}
      </div>
      <Text variant="h3" className="mt-2 font-headline text-headline-lg tabular-nums">
        {value}
      </Text>
      {hint && (
        <span className="mt-1 block font-body text-body-sm text-ink-variant">{hint}</span>
      )}
    </div>
  );
}
