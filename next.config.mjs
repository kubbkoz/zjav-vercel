/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },

  // Cache Components — statically prerender the landing page shell
  cacheComponents: true,

  // OG image routes read their TTFs from disk; make sure the files ship
  // with those functions.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./lib/og-fonts/**"],
    "/cennik/opengraph-image": ["./lib/og-fonts/**"],
    "/firemne-weby/opengraph-image": ["./lib/og-fonts/**"],
    "/e-shop-shopware/opengraph-image": ["./lib/og-fonts/**"],
  },

  // Compress responses
  compress: true,

  // Optimise images
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000, // 1 year
  },

  async headers() {
    return [
      // Security headers on all routes
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Immutable cache for hashed static assets (_next/static)
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // Cache public assets (fonts, images, logos) for 1 year
      {
        source: "/logos/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/fonts/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // HTML pages: revalidate every 24 h, serve stale while revalidating
      {
        source: "/",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ]
  },
}

export default nextConfig
