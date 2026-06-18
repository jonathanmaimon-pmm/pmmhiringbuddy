import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the Postgres driver and Prisma adapter out of the bundler so the
  // native `pg` module loads correctly in server runtimes (incl. Vercel).
  serverExternalPackages: ["pg", "@prisma/adapter-pg"],
};

export default nextConfig;
