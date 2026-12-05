"use client";

import Image, { type ImageLoader } from "next/image";
import { useState } from "react";
import { isCloudinaryUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { cx } from "./ui";

const cloudinaryLoader: ImageLoader = ({ src, width }) =>
  optimizeCloudinaryUrl(src, { width });

/** Shown when an image is missing or fails to load: a face-down card. */
export function MissingImage({
  label = "Image unavailable",
  compact = false,
  className,
}: {
  label?: string;
  /** Tiny tiles (thumbnails) show only the card back. */
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cx("card-back relative flex h-full w-full items-center justify-center", className)}
    >
      {!compact && (
        <span
          aria-hidden="true"
          className="border-2 border-black bg-card-white px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-black shadow-[3px_3px_0_0_#000]"
        >
          {label}
        </span>
      )}
    </div>
  );
}

/**
 * Responsive image for project screenshots. Cloudinary URLs get a srcset of
 * auto-format/auto-quality renditions; other hosts are served as-is.
 * Fills its (relatively positioned) parent. Remount with `key={src}` to retry.
 */
export default function CloudImage({
  src,
  alt,
  sizes,
  preload = false,
  compactFallback = false,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  preload?: boolean;
  compactFallback?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) return <MissingImage compact={compactFallback} />;

  const cloudinary = isCloudinaryUrl(src);

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      loader={cloudinary ? cloudinaryLoader : undefined}
      unoptimized={!cloudinary}
      onError={() => setFailed(true)}
      className={cx("object-cover", className)}
    />
  );
}
