import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // In Next 15 this moved out of `experimental`. Keep native/node-only
  // packages external so they are not bundled into Server Components.
  serverExternalPackages: ["pg", "bcryptjs"],
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
