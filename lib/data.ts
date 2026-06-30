import { AppInfo, BundleInfo, Dataset, Entry, UNIVERSAL } from "./types";

export const APP_ALIAS: Record<string, string> = {
  chollometros: "com.chollometro",
  dealabs: "com.dealabs.apps.android",
  hotukdeals: "com.tippingcanoe.hukd",
  mydealz: "com.tippingcanoe.mydealz",
  "pepper nl": "com.tippingcanoe.peppernl",
  "pepper pl": "com.tippingcanoe.pepperpl",
  "pepper se": "se.pepperdeals",
  promodescuentos: "com.tippingcanoe.promodescuentos",
  preisjäger: "com.preisjaeger",
  "pepper.com": "com.pepperdeals",
};
export const aliasApp = (k: string) => APP_ALIAS[k.trim().toLowerCase()] ?? k;

function hashHue(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
}
export function appColor(key: string, color: string | null | undefined): string {
  if (color) return color;
  if (key === UNIVERSAL) return "#b388ff";
  return `hsl(${hashHue(key)} 42% 52%)`;
}
export function initials(label: string): string {
  const clean = String(label).replace(/[^A-Za-z0-9 ]/g, " ").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase() || "··";
}
export function inkOn(c: string): string {
  if (c.startsWith("hsl")) return "#fff";
  const v = c.replace("#", "");
  const n = v.length === 3 ? v.split("").map((x) => x + x).join("") : v;
  const r = parseInt(n.slice(0, 2), 16),
    g = parseInt(n.slice(2, 4), 16),
    b = parseInt(n.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 148 ? "#10141c" : "#fff";
}
export function friendlyFromPkg(pkg: string): string {
  const parts = pkg.split(".");
  const skip = new Set(["com", "org", "net", "io", "android", "app", "apps", "mobile", "client", "free", "pro", "beta", "co", "de", "tv", "the", "my"]);
  const mean = parts.filter((p) => !skip.has(p) && p.length > 1);
  return (mean[mean.length - 1] ?? parts[parts.length - 1]).replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const REPO = "Jman-Github/ReVanced-Patch-Bundles";
const BRANCH = "bundles";
export const REPO_HOME = `https://github.com/${REPO}`;
export const REPO_BLOB = `${REPO_HOME}/blob/${BRANCH}/patch-bundles`;
export const REPO_RAW = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/patch-bundles`;
export const REPO_TREE = `${REPO_HOME}/tree/${BRANCH}/patch-bundles`;
export const CATALOG_RAW = `${REPO_RAW}/PATCH-LIST-CATALOG.md`;
export const APP_REPO_HOME = "https://github.com/shakirchoudhary/patch-radar";

export interface SourceFile {
  label: string;
  file: string;
  blob: string;
  raw: string;
}
export function bundleFiles(b: BundleInfo | undefined): SourceFile[] {
  if (!b) return [];
  const dir = `${b.slug}-patch-bundles`;
  const defs: [string, string, boolean][] = [
    ["Stable · patches list", `${b.slug}-stable-patches-list.json`, b.files[0]],
    ["Dev · patches list", `${b.slug}-dev-patches-list.json`, b.files[1]],
    ["Stable · patches bundle", `${b.slug}-stable-patches-bundle.json`, b.files[2]],
    ["Dev · patches bundle", `${b.slug}-dev-patches-bundle.json`, b.files[3]],
  ];
  return defs
    .filter((d) => d[2])
    .map((d) => ({ label: d[0], file: d[1], blob: `${REPO_BLOB}/${dir}/${d[1]}`, raw: `${REPO_RAW}/${dir}/${d[1]}` }));
}
export const bundleTreeUrl = (b: BundleInfo | undefined, name: string) =>
  `${REPO_TREE}/${(b ? b.slug : name.toLowerCase())}-patch-bundles`;

export function apiRepoToWeb(url: unknown): string | null {
  if (typeof url !== "string" || !url) return null;
  const gh = url.match(/^https:\/\/api\.github\.com\/repos\/([^/]+)\/([^/]+)/);
  if (gh) return `https://github.com/${gh[1]}/${gh[2]}`;
  const gl = url.match(/^https:\/\/gitlab\.com\/api\/v4\/projects\/([^/]+)/);
  if (gl) return `https://gitlab.com/${decodeURIComponent(gl[1])}`;
  if (url.startsWith("https://github.com/") || url.startsWith("https://gitlab.com/")) return url;
  return null;
}

export function repoLabel(url: string): string {
  try {
    const u = new URL(url);
    const parts = u.pathname.replace(/^\//, "").split("/").filter(Boolean);
    if (u.hostname === "github.com" && parts.length >= 2) return `${parts[0]}/${parts[1]}`;
    if (u.hostname === "gitlab.com") return parts.join("/");
  } catch {}
  return url;
}

export function morpheAddSourceUrl(repoUrl: string | null | undefined, name?: string): string | null {
  if (!repoUrl?.startsWith("https://github.com/")) return null;
  try {
    const path = new URL(repoUrl).pathname.replace(/^\//, "").replace(/\/$/, "");
    if (!path) return null;
    const params = new URLSearchParams({ github: path });
    if (name) params.set("name", name);
    return `https://morphe.software/add-source?${params}`;
  } catch {
    return null;
  }
}

export function buildRegistries(
  entries: Entry[],
  appHints: Map<string, { label?: string; color?: string | null }>,
  bundleHints: Map<string, BundleInfo>
): Dataset {
  const apps = new Map<string, AppInfo>();
  for (const e of entries) {
    if (e.appKey === UNIVERSAL) continue;
    if (!apps.has(e.appKey)) {
      const hint = appHints.get(e.appKey);
      apps.set(e.appKey, {
        key: e.appKey,
        label: hint?.label || friendlyFromPkg(e.appKey),
        color: hint?.color ?? null,
        isPkg: e.appKey.includes("."),
      });
    }
  }
  apps.set(UNIVERSAL, { key: UNIVERSAL, label: "Universal (any app)", color: "#b388ff", isPkg: false });
  const bundles = new Map<string, BundleInfo>();
  for (const e of entries) if (!bundles.has(e.bundle)) bundles.set(e.bundle, bundleHints.get(e.bundle) || { name: e.bundle, slug: e.bundle, type: e.btype, files: [false, false, false, false], patchesRepo: null });
  return {
    entries,
    apps,
    bundles,
    meta: {
      entries: entries.length,
      apps: apps.size - 1,
      bundles: bundles.size,
      universal: entries.filter((e) => e.appKey === UNIVERSAL).length,
    },
  };
}
