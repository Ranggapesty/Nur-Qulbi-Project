import { Icon, IconName } from "@/components/atoms/Icon";

interface Benefit {
  icon: IconName;
  mobileTitle: string;
  mobileText: string;
  tabletTitle: string;
  tabletText: string;
  laptopTitle: string;
  laptopText: string;
}

const benefits: Benefit[] = [
  {
    icon: "verified",
    mobileTitle: "100% Halal & Higienis",
    mobileText: "Bahan segar pilihan setiap pagi.",
    tabletTitle: "100% Halal",
    tabletText: "Bahan segar pilihan setiap hari.",
    laptopTitle: "100% Halal & Higienis",
    laptopText: "Dapur tersertifikasi dengan bahan segar pilihan setiap pagi.",
  },
  {
    icon: "local-shipping",
    mobileTitle: "Gratis Ongkir Area Kota",
    mobileText: "Pengiriman terjadwal tepat waktu.",
    tabletTitle: "Gratis Ongkir",
    tabletText: "Pengiriman tepat waktu area kota.",
    laptopTitle: "Gratis Ongkir Area Kota",
    laptopText: "Pengiriman terjadwal gratis untuk minimal 30 porsi.",
  },
  {
    icon: "restaurant",
    mobileTitle: "Menu Custom Sesuai Acara",
    mobileText: "Bebas atur lauk sesuai tema acaramu.",
    tabletTitle: "Custom Menu",
    tabletText: "Bebas atur lauk sesuai acara.",
    laptopTitle: "Menu Custom Sesuai Acara",
    laptopText: "Bebas atur lauk, level pedas, dan kemasan sesuai tema acaramu.",
  },
];

function ResponsiveText({
  mobile,
  tablet,
  laptop,
  as: Tag = "span",
  className,
}: {
  mobile: string;
  tablet: string;
  laptop: string;
  as?: "span" | "p" | "h3";
  className?: string;
}) {
  return (
    <Tag className={className}>
      <span className="md:hidden">{mobile}</span>
      <span className="hidden md:inline lg:hidden">{tablet}</span>
      <span className="hidden lg:inline">{laptop}</span>
    </Tag>
  );
}

export function BenefitsStrip() {
  return (
    <section
      aria-label="Keunggulan Layanan"
      className="mt-gutter-xl md:mt-section lg:pt-gutter-xl"
    >
      <div className="flex flex-col gap-gutter-sm md:grid md:grid-cols-3 md:gap-gutter-md lg:gap-gutter-lg">
        {benefits.map((b, i) => (
          <div
            key={b.laptopTitle}
            className={[
              "card-3d-stone rounded-xl bg-mint p-gutter-md lg:p-gutter-lg flex items-center md:items-start gap-gutter-md",
              // Mobile hanya menampilkan 2 kartu pertama (referensi)
              i === 2 ? "hidden md:flex" : "",
            ].join(" ")}
          >
            <div className="w-11 h-11 lg:w-12 lg:h-12 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
              <Icon name={b.icon} size={22} className="text-brand-600" />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <ResponsiveText
                as="h3"
                className="font-headline text-title-md text-ink"
                mobile={b.mobileTitle}
                tablet={b.tabletTitle}
                laptop={b.laptopTitle}
              />
              <ResponsiveText
                as="p"
                className="font-body text-body-sm text-ink-variant"
                mobile={b.mobileText}
                tablet={b.tabletText}
                laptop={b.laptopText}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
