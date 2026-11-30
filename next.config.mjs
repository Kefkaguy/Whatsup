/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Let production checks run without sharing the active dev server's cache.
  distDir: process.env.PORTFOLIO_BUILD_DIR || ".next",
  async redirects() {
    return [
      { source: "/boxspot/privacy", destination: "/privacy", permanent: true },
      ...["boxspot", "liftcore", "petcare", "spendpause"].map(app => ({
        source: `/${app}/support`,
        destination: `/support/${app}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
