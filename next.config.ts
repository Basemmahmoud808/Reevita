import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
      : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  reactStrictMode: true,
  compress: true,
  experimental: {
    agentUpgrade: "security",
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 70, 75, 80, 85, 90, 100],
    deviceSizes: [360, 420, 640, 768, 1024, 1280, 1536, 1920],
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
    contentDispositionType: "attachment",
    dangerouslyAllowSVG: false,
  },
  async redirects() {
    return [
      { source: "/glow", destination: "/collections/soft-glow-bundle", permanent: false },
      { source: "/duo", destination: "/collections/hair-care-duo-bundle", permanent: false },
      { source: "/complete", destination: "/collections/complete-care-bundle", permanent: false },
      { source: "/fresh", destination: "/collections/fresh-all-day-bundle", permanent: false },
      { source: "/pink", destination: "/products/whitening-cream-sensitive-area", permanent: false },
      { source: "/cream", destination: "/products/whitening-cream-sensitive-area", permanent: false },
      { source: "/whitening", destination: "/products/whitening-cream-sensitive-area", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Permissions-Policy",
            // Keep payment disabled until an online payment provider is enabled.
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        source: "/images/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
