import fs from "fs";

const base =
  process.env.GITHUB_PAGES === "true"
    ? `/${(process.env.GITHUB_REPOSITORY || "").split("/")[1] || "patch-radar"}`
    : process.env.NEXT_PUBLIC_BASE_PATH || "";

const manifest = {
  name: "Patch Radar",
  short_name: "Patch Radar",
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
