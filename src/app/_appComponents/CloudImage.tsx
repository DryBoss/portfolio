"use client";

import Image, { type ImageLoader } from "next/image";
import { useState } from "react";
import { isCloudinaryUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { cx } from "./ui";

const cloudinaryLoader: ImageLoader = ({ src, width }) =>
  optimizeCloudinaryUrl(src, { width });

/** The "[ NO SIGNAL ]" tile shown when an image is missing or fails to load. */
export function NoSignal({
  label = "No signal",
  compact = false,
  className,
}: {
  label?: string;
  /** Tiny tiles (thumbnails) show a mark instead of the text. */
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cx(
        "relative flex h-full w-full flex-col items-center justify-center gap-3 bg-black/5 text-current dark:bg-white/5",
        className,
      )}
    >
      <span className="scanlines absolute inset-0 opacity-20" aria-hidden="true" />
      <span aria-hidden="true" className="relative text-xs font-bold uppercase tracking-[0.4em] opacity-50">
        {compact ? "✕" : `[ ${label} ]`}
      </span>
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

  if (failed) return <NoSignal label="Signal lost" compact={compactFallback} />;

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
