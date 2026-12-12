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
    icon: "restaurant",
    mobileTitle: "Sejak 1994",
    mobileText: "Berpengalaman melayani pelanggan.",
    tabletTitle: "Sejak 1994",
    tabletText: "Berpengalaman melayani pelanggan.",
    laptopTitle: "Berpengalaman Sejak 1994",
    laptopText: "Nur'Qulbi telah melayani pelanggan sejak 1994.",
  },
  {
    icon: "restaurant",
    mobileTitle: "Menu Beragam",
    mobileText: "Catering, snack, dan kue kering.",
    tabletTitle: "Menu Beragam",
    tabletText: "Catering, snack, dan kue kering.",
    laptopTitle: "Pilihan Menu Beragam",
    laptopText: "Jelajahi catering, nasi kotak, snack, dan kue kering.",
  },
  {
    icon: "check",
    mobileTitle: "Katalog Terbuka",
    mobileText: "Lihat informasi produk yang tersedia.",
    tabletTitle: "Katalog Terbuka",
    tabletText: "Lihat informasi produk yang tersedia.",
    laptopTitle: "Informasi Produk Jelas",
    laptopText: "Informasi produk ditampilkan langsung di katalog.",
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
        {benefits.map((b) => (
          <div
            key={b.laptopTitle}
            className="card-3d-stone rounded-xl bg-mint p-gutter-md lg:p-gutter-lg flex items-center md:items-start gap-gutter-md"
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
