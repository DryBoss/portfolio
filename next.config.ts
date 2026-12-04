import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Downloads get a meaningful filename instead of "resume.pdf".
const resumeHeaders = [
  { key: "Content-Disposition", value: 'inline; filename="Taiham-Resume.pdf"' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/resume", headers: resumeHeaders },
      { source: "/resume.pdf", headers: resumeHeaders },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/resume",
        destination: "/resume.pdf",
      },
    ];
  },
};

export default nextConfig;
