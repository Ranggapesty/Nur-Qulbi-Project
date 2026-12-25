import Link from "next/link";
import { Badge } from "@/components/atoms/Badge";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { formatRupiah, getMediaUrl, getProductOrderUnit } from "@/lib/utils";
import { Product } from "@/types/database";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { FoodIllustration } from "@/components/molecules/FoodIllustration";

export interface ProductCardProps {
  product: Product;
  onOrder?: (product: Product) => void;
}

export function ProductCard({ product, onOrder }: ProductCardProps) {
  const imageUrl = getMediaUrl(product.imageUrl);
  const categoryLabel =
    PRODUCT_CATEGORIES.find((category) => category.value === product.category)?.label ??
    product.category?.replace("-", " ");
  const orderUnit = getProductOrderUnit(product.category);
  const illustrationVariant = product.category === "snack" ? "snack" : "boxed-meal";

  return (
    <article
      data-spotlight
      className="spotlight-card group flex h-full flex-col rounded-2xl border border-hairline bg-white shadow-soft transition-all duration-300 ease-surface-enter hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-soft-lg"
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-mint"
      >
        {imageUrl ? (
          <ResponsiveImage
            src={imageUrl}
            mediaPath={product.imageUrl}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-surface-enter group-hover:scale-[1.08] group-hover:saturate-[1.06]"
            loading="lazy"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,#fff_0%,#e6f4ee_70%)] px-6">
            <FoodIllustration
              variant={illustrationVariant}
              className="dish-3d w-full max-w-[290px] transition-transform duration-500 group-hover:scale-105 group-hover:rotate-1"
            />
          </div>
        )}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <span className="pointer-events-none absolute bottom-3 right-3 translate-y-2 rounded-full bg-white/95 px-3 py-1.5 font-label text-label-sm uppercase text-brand-700 opacity-0 shadow-soft transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Lihat detail menu
        </span>
        <span className="shine-layer" aria-hidden />
        {categoryLabel && (
          <span className="absolute left-3 top-3">
            <Badge tone="brand">{categoryLabel}</Badge>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
        <Link href={`/products/${product.slug}`} className="focus-ring rounded-sm hover:text-brand-600">
          <h2 className="font-headline text-title-md font-bold leading-snug text-ink transition-colors duration-300">
            {product.name}
          </h2>
        </Link>
        {product.description && (
          <p className="line-clamp-2 min-h-10 font-body text-body-sm leading-5 text-ink-variant">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-hairline pt-3">
          <div className="min-w-0">
            <p className="font-label text-label-sm uppercase text-ink-variant">Harga</p>
            {product.minOrder != null && (
              <p className="mt-0.5 font-body text-body-sm text-ink-variant">
                Min. {product.minOrder} {orderUnit}
              </p>
            )}
          </div>
          <p className="shrink-0 font-headline text-headline-md font-bold tabular-nums leading-none text-brand-700">
            {formatRupiah(product.price)}
          </p>
        </div>

        <div className="mt-1 flex flex-wrap gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="focus-ring group/detail inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-hairline px-3.5 py-2 font-label text-label-sm uppercase text-ink transition-all duration-300 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
          >
            Detail
            <Icon
              name="arrow-right"
              size={13}
              className="transition-transform duration-300 group-hover/detail:translate-x-0.5"
            />
          </Link>
          {onOrder && (
            <button
              type="button"
              onClick={() => onOrder(product)}
              className="focus-ring inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-600 px-3.5 py-2 font-label text-label-sm uppercase text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-soft"
            >
              <Icon name="whatsapp" size={15} />
              Pesan
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
