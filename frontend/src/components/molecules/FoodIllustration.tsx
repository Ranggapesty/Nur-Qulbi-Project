import { useId } from "react";
import { cn } from "@/lib/utils";

export function FoodIllustration({
  variant = "boxed-meal",
  className,
}: {
  variant?: "snack" | "boxed-meal";
  className?: string;
}) {
  const gradientId = useId().replace(/:/g, "");

  return (
    <svg
      viewBox="0 0 440 340"
      role="img"
      aria-label={variant === "snack" ? "Ilustrasi hidangan snack" : "Ilustrasi nasi kotak"}
      className={cn("h-auto w-full", className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${gradientId}-box`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#E4D9C6" />
        </linearGradient>
        <linearGradient id={`${gradientId}-food`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#F4C66A" />
          <stop offset="1" stopColor="#B85C32" />
        </linearGradient>
        <linearGradient id={`${gradientId}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#78A86D" />
          <stop offset="1" stopColor="#286B4B" />
        </linearGradient>
      </defs>

      <ellipse cx="220" cy="292" rx="145" ry="20" fill="#153C2E" opacity=".14" />

      {variant === "boxed-meal" ? (
        <g>
          <path
            d="M91 130 220 89l129 41-15 119c-2 17-17 30-34 30H140c-17 0-32-13-34-30L91 130Z"
            fill={`url(#${gradientId}-box)`}
            stroke="#C8B99F"
            strokeWidth="4"
          />
          <path d="m91 130 129 44 129-44" fill="none" stroke="#C8B99F" strokeWidth="4" />
          <path d="m220 174-4 106M147 148l5 116M293 148l-5 116" fill="none" stroke="#C8B99F" strokeWidth="3" />
          <path
            d="M126 126c8-26 39-39 69-30 20 6 30 20 32 41-20 12-45 14-68 7-16-5-27-11-33-18Z"
            fill="#FFFDF6"
            stroke="#E4D9C6"
            strokeWidth="3"
          />
          <path
            d="M246 126c8-25 34-34 56-23 18 9 23 27 16 45-22 8-46 6-67-6-5-5-7-10-5-16Z"
            fill={`url(#${gradientId}-food)`}
          />
          <path d="M253 125c14 1 32 11 43 23M263 115c12 5 22 12 30 21" fill="none" stroke="#F8D997" strokeWidth="5" strokeLinecap="round" />
          <path
            d="M157 220c9-22 28-29 48-21 13 6 18 18 14 35-20 13-44 12-62-2-3-4-3-8 0-12Z"
            fill="#C77B46"
          />
          <path d="M166 222c10-8 25-11 38-7" fill="none" stroke="#F2C084" strokeWidth="4" strokeLinecap="round" />
          <path d="M302 207c17 2 28 15 26 29-3 15-23 20-39 10-13-8-13-29 13-39Z" fill={`url(#${gradientId}-leaf)`} />
          <path d="M296 236c9-9 17-15 26-19" fill="none" stroke="#B8D38D" strokeWidth="3" strokeLinecap="round" />
          <circle cx="137" cy="217" r="13" fill="#E77A55" />
          <circle cx="132" cy="212" r="4" fill="#FFD2A6" />
        </g>
      ) : (
        <g>
          <ellipse cx="220" cy="217" rx="152" ry="60" fill="#D6CBB9" />
          <ellipse cx="220" cy="202" rx="152" ry="60" fill="#FFFDF8" stroke="#D8D0C2" strokeWidth="5" />
          <ellipse cx="220" cy="200" rx="124" ry="43" fill="#F4EFE5" />
          <path d="M92 205c12 20 44 35 83 39l-15-54-68-10v25Z" fill={`url(#${gradientId}-food)`} />
          <path d="M267 191c26-20 53-19 73-3l-10 38c-26 8-48 5-66-9l3-26Z" fill="#D98952" />
          <path d="M277 190c18-8 37-6 52 3M275 202c19-7 39-4 54 4" fill="none" stroke="#F6D79A" strokeWidth="5" strokeLinecap="round" />
          <path d="M150 177c15-30 48-43 78-31 22 9 31 28 26 49-26 17-65 19-96 5-10-5-13-13-8-23Z" fill="#FFFDF6" />
          <path d="M163 181c21 6 49 6 72-1M169 168c17 7 39 8 58 2M178 157c13 6 29 7 43 3" fill="none" stroke="#E8E1D2" strokeWidth="3" strokeLinecap="round" />
          <path d="M112 181c14-20 31-23 48-13l-9 30c-14 8-31 3-39-5-4-4-4-8 0-12Z" fill={`url(#${gradientId}-leaf)`} />
          <path d="M118 192c11-12 22-18 34-22" fill="none" stroke="#C8DEA4" strokeWidth="3" strokeLinecap="round" />
          <circle cx="330" cy="180" r="12" fill="#E77A55" />
          <circle cx="325" cy="176" r="4" fill="#FFD2A6" />
        </g>
      )}
    </svg>
  );
}
