"use client";

import { InputHTMLAttributes, forwardRef } from "react";
import { Input } from "@/components/atoms/Input";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/utils";

export interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  onClear?: () => void;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  ({ className, ...props }, ref) => (
    <div className={cn("relative", className)}>
      <Icon
        name="search"
        size={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
      <Input ref={ref} type="search" className="pl-9" {...props} />
    </div>
  )
);
SearchBar.displayName = "SearchBar";
