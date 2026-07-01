import fs from "fs";
import { resolveSiteUrl } from "./site-url.mjs";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const site = resolveSiteUrl();

const manifest = {
  name: "Patch Atlas",
  short_name: "Patch Atlas",
  description: "Live map of ReVanced & Morphe patches across community bundles.",
  start_url: base ? `${base}/` : "./",
  scope: base ? `${base}/` : "./",
  display: "standalone",
  orientation: "any",
  background_color: "#0b0e15",
  theme_color: "#0b0e15",
  categories: ["utilities", "productivity"],
  icons: [
    { src: "icon", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "icon", sizes: "512x512", type: "image/png", purpose: "maskable" },
    { src: "apple-icon", sizes: "180x180", type: "image/png" },
    { src: "favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
  ],
};

fs.writeFileSync("public/manifest.webmanifest", `${JSON.stringify(manifest)}\n`);

fs.writeFileSync(
  "public/robots.txt",
  `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`
);

fs.writeFileSync(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `  <url><loc>${site}/</loc><changefreq>weekly</changefreq></url>\n` +
    `</urlset>\n`
);
