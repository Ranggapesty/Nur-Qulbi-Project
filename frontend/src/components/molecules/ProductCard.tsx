import Link from "next/link";
import { Badge } from "@/components/atoms/Badge";
import { Icon } from "@/components/atoms/Icon";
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
    <article className="group card-3d-stone flex flex-col overflow-hidden rounded-xl bg-warmstone text-ink">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-mint">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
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
        <span className="pointer-events-none absolute bottom-3 right-3 translate-y-2 rounded-full bg-white/95 px-3 py-2 font-label text-label-sm text-brand-700 opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
          Lihat detail menu
        </span>
        {categoryLabel && (
          <span className="absolute left-4 top-4">
            <Badge tone="brand">{categoryLabel}</Badge>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <Link href={`/products/${product.slug}`} className="hover:text-brand-600">
          <h2 className="font-headline text-headline-md text-balance">{product.name}</h2>
        </Link>
        {product.description && (
          <p className="line-clamp-2 min-h-10 font-body text-body-sm text-ink-variant">
            {product.description}
          </p>
        )}

        <div className="mt-auto space-y-2 border-t border-outline-variant/40 pt-3">
          {product.minOrder != null && (
            <div className="flex items-center justify-between font-body text-body-sm text-ink-variant">
              <span>Minimal pesanan</span>
              <span className="font-mono text-mono-sm tabular-nums text-ink">
                {product.minOrder} {orderUnit}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between font-body text-body-sm text-ink-variant">
            <span>Harga</span>
            <span className="font-mono text-mono-sm tabular-nums text-ink">
              {formatRupiah(product.price)}
            </span>
          </div>
        </div>

        <div className="mt-1 flex flex-wrap gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-brand-600 px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-brand-600 transition-colors hover:bg-mint"
          >
            Detail
          </Link>
          {onOrder && (
            <button
              type="button"
              onClick={() => onOrder(product)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-white transition-colors hover:bg-brand-700"
            >
              <Icon name="whatsapp" size={16} />
              Pesan
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
