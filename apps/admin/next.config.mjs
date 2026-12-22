import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
export default {
  reactStrictMode: true,
  // Lets production checks run without touching the dev server's cache.
  distDir: process.env.ADMIN_BUILD_DIR || ".next",
  experimental: { externalDir: true },
  outputFileTracingRoot: root,
  images: { remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }] },
  async rewrites() {
    const website = process.env.PUBLIC_SITE_URL || "https://www.kefcore.com"
    return [
      { source: "/apps/:file(.+\\.(?:jpg|jpeg|png|webp))", destination: `${website}/apps/:file` },
      { source: "/brand/:path*", destination: `${website}/brand/:path*` },
    ]
  },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] }]
  },
}
