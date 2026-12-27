import { Icon, IconName } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";

interface AuthHeaderProps {
  icon: IconName;
  eyebrow?: string;
  title: string;
  description: string;
}

export function AuthHeader({
  icon,
  eyebrow = "Akses Admin",
  title,
  description,
}: AuthHeaderProps) {
  return (
    <div className="mb-6 text-center">
      <span className="animate-float-soft mx-auto mb-4 grid h-14 w-14 place-items-center rounded-lg bg-gradient-to-br from-brand-50 to-mint text-brand-600 ring-8 ring-brand-50/60">
        <Icon name={icon} size={26} />
      </span>
      <span className="label-caps text-brand-600">{eyebrow}</span>
      <Text
        as="h1"
        variant="h2"
        className="mt-2 font-display font-extrabold tracking-tight text-brand-700"
      >
        {title}
      </Text>
      <Text variant="small" className="mx-auto mt-2 max-w-xs text-ink-variant">
        {description}
      </Text>
    </div>
  );
}
