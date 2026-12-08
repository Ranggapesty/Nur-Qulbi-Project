import Image, { ImageProps } from "next/image";
import { cn } from "@/lib/utils";

export interface ImageBoxProps extends Omit<ImageProps, "alt"> {
  alt: string;
  fallbackLabel?: string;
}

export function ImageBox({ className, fallbackLabel, alt, ...props }: ImageBoxProps) {
  return (
    <div className={cn("relative overflow-hidden bg-gray-100", className)}>
      <Image
        alt={alt}
        className="object-cover transition-transform duration-300 group-hover:scale-105"
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        {...props}
      />
      {!props.src && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
          {fallbackLabel ?? "No image"}
        </div>
      )}
    </div>
  );
}
