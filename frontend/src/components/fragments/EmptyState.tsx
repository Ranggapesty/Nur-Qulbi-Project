import { ReactNode } from "react";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-outline-variant/70 bg-canvas/70 px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-400 shadow-sm ring-1 ring-brand-100">
        {icon ?? <Icon name="image" size={22} />}
      </div>
      <Text variant="h4">{title}</Text>
      {description && <Text className="mt-1 max-w-sm">{description}</Text>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
