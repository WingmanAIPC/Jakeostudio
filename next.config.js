/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // Inlined at build time so client components can tell preview from production
  // (TODO placeholders and unconfirmed copy never render in production builds).
  env: {
    SITE_ENV: process.env.VERCEL_ENV || "development",
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // Hire page was retired — keep old links landing somewhere useful.
      { source: "/hire", destination: "/", permanent: false },
      // Stable resume link. When a new PDF lands in public/, change only this destination.
      { source: "/resume", destination: "/JacobOwens2026Resume.pdf", permanent: false },
    ];
  },
}

module.exports = nextConfig
