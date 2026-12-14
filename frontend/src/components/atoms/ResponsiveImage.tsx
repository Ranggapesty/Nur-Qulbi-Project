import type { ImgHTMLAttributes } from "react";
import { getMediaSrcSet } from "@/lib/utils";

export interface ResponsiveImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> {
  src: string;
  mediaPath?: string | null;
}

export function ResponsiveImage({
  src,
  mediaPath,
  sizes = "100vw",
  ...props
}: ResponsiveImageProps) {
  const srcSet = getMediaSrcSet(mediaPath);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={srcSet ?? undefined}
      sizes={srcSet ? sizes : undefined}
      decoding="async"
      {...props}
    />
  );
}
