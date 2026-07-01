import { resolveSiteUrl } from "./scripts/site-url.mjs";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const siteUrl = resolveSiteUrl();

const nextConfig = {
  output: "export",
  reactStrictMode: true,
  optimizeFonts: false,
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL: siteUrl,
  },
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
};

export default nextConfig;
