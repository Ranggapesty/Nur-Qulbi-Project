import { Icon } from "@/components/atoms/Icon";
import { SocialKey, SocialLink } from "@/lib/social";
import { cn } from "@/lib/utils";

const tone: Record<SocialKey, string> = {
  whatsapp:
    "hover:border-[#25D366]/60 hover:bg-[#E8F7EE] hover:text-[#128C4B] focus-visible:ring-[#25D366]",
  facebook:
    "hover:border-[#1877F2]/50 hover:bg-[#EBF2FE] hover:text-[#1877F2] focus-visible:ring-[#1877F2]",
  instagram:
    "hover:border-[#E1306C]/50 hover:bg-[#FDEEF3] hover:text-[#C13584] focus-visible:ring-[#E1306C]",
  tiktok:
    "hover:border-ink/40 hover:bg-warmstone hover:text-ink focus-visible:ring-ink",
  linktree:
    "hover:border-[#43E660]/60 hover:bg-[#ECFBEF] hover:text-[#1F9D3A] focus-visible:ring-[#43E660]",
  maps: "hover:border-[#4285F4]/50 hover:bg-[#EEF3FE] hover:text-[#1A73E8] focus-visible:ring-[#4285F4]",
  website:
    "hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-brand-500",
};

export interface SocialLinksProps {
  links: SocialLink[];
  variant?: "icons" | "pills";
  size?: "sm" | "md";
  className?: string;
  itemClassName?: string;
}

export function SocialLinks({
  links,
  variant = "icons",
  size = "md",
  className,
  itemClassName,
}: SocialLinksProps) {
  if (links.length === 0) return null;

  const boxSize = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  const iconSize = size === "sm" ? 16 : 18;

  return (
    <ul className={cn("flex flex-wrap items-center gap-2.5", className)}>
      {links.map((link) => (
        <li key={link.key}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            title={link.label}
            className={cn(
              "focus-ring group inline-flex items-center justify-center border border-hairline bg-white text-ink-variant transition-all duration-300 ease-surface-enter hover:-translate-y-0.5 hover:shadow-soft",
              tone[link.key],
              variant === "icons"
                ? cn(boxSize, "rounded-full")
                : "gap-2 rounded-full px-3.5 py-2",
              itemClassName
            )}
          >
            <Icon name={link.icon} size={iconSize} />
            {variant === "pills" && (
              <span className="font-label text-label-sm uppercase tracking-wider">
                {link.label}
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
