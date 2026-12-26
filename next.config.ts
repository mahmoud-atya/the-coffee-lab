import type { NextConfig } from "next";

const isStaticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  ...(isStaticExport ? { output: "export" as const, trailingSlash: true } : {}),
  allowedDevOrigins: [
    "pv-0e064eff3ca4-a37l-a4defa79-f466-449e-ae23-da66ac0f2412.freebuff.site",
    "*.freebuff.site",
  ],
};

export default nextConfig;
