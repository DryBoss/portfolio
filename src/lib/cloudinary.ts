/**
 * Rewrites a Cloudinary delivery URL to request an optimized version:
 * automatic format (WebP/AVIF where supported), automatic quality,
 * and an optional resize/crop.
 *
 * Works on any standard Cloudinary URL, e.g.
 * https://res.cloudinary.com/<cloud>/image/upload/v123/projects/foo.jpg
 *
 * Non-Cloudinary URLs are returned untouched, so this is safe to call
 * even if a project image happens to be hosted elsewhere.
 */
type CloudinaryOptions = {
  width?: number;
  height?: number;
  crop?: "fill" | "fit" | "scale" | "thumb";
};

export function optimizeCloudinaryUrl(
  url: string,
  { width, height, crop = "fill" }: CloudinaryOptions = {},
): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  const transforms = ["f_auto", "q_auto"];
  if (width) transforms.push(`w_${width}`);
  if (height) transforms.push(`h_${height}`);
  if (width || height) transforms.push(`c_${crop}`);

  return url.replace("/upload/", `/upload/${transforms.join(",")}/`);
}
