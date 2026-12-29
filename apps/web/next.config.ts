import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@rfq/shared"],
  poweredByHeader: false,
};

export default config;
