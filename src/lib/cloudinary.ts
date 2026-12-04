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
  crop?: "fill" | "fit" | "scale" | "thumb" | "limit";
};

export function isCloudinaryUrl(url: string): boolean {
  return Boolean(url) && url.includes("res.cloudinary.com") && url.includes("/upload/");
}

export function optimizeCloudinaryUrl(
  url: string,
  { width, height, crop }: CloudinaryOptions = {},
): string {
  if (!isCloudinaryUrl(url)) return url;

  const transforms = ["f_auto", "q_auto"];
  if (width) transforms.push(`w_${Math.round(width)}`);
  if (height) transforms.push(`h_${Math.round(height)}`);
  // Width-only requests use "limit" so small originals are never upscaled.
  if (width || height) transforms.push(`c_${crop ?? (width && height ? "fill" : "limit")}`);

  return url.replace("/upload/", `/upload/${transforms.join(",")}/`);
}
