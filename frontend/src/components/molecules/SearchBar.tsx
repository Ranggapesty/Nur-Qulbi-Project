"use client";

import { InputHTMLAttributes, forwardRef } from "react";
import { Input } from "@/components/atoms/Input";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/utils";

export interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  onClear?: () => void;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  ({ className, onClear, value, ...props }, ref) => {
    const showClear = Boolean(onClear) && typeof value === "string" && value.length > 0;

    return (
      <div className={cn("relative", className)}>
        <Icon
          name="search"
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-ink-variant"
        />
        <Input
          ref={ref}
          type="search"
          value={value}
          className={cn("pl-10", showClear && "pr-11", "[&::-webkit-search-cancel-button]:hidden")}
          {...props}
        />
        {showClear && (
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={onClear}
            aria-label="Hapus pencarian"
            className="focus-ring absolute right-2.5 top-1/2 z-10 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-ink-variant transition-colors duration-200 hover:bg-warmstone hover:text-ink"
          >
            <Icon name="close" size={14} />
          </button>
        )}
      </div>
    );
  }
);
SearchBar.displayName = "SearchBar";
