import { AppInfo, BundleInfo, BundleType, Dataset, Entry, FileFlags } from "./types";
import { REPO_RAW, aliasApp, apiRepoToWeb, buildRegistries } from "./data";

type RawEntry = Omit<Entry, "seq">;

const j = async (u: string): Promise<any | null> => {
  try {
    const r = await fetch(u, { cache: "no-store" });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
};

async function loadSources(): Promise<{
  names: { name: string }[];
  repos: Map<string, { patchesRepo: string | null }>;
}> {
  const src = await j(`${REPO_RAW}/bundle-sources.json`);
  if (!src) throw new Error("Could not load bundle-sources.json");
  const seen = new Set<string>();
  const names: { name: string }[] = [];
  const repos = new Map<string, { patchesRepo: string | null }>();
  for (const key of Object.keys(src)) {
    const name = key.replace(/-(stable|dev|latest)$/, "");
    const row = src[key];
    if (!seen.has(name)) {
      seen.add(name);
      names.push({ name });
      repos.set(name, { patchesRepo: apiRepoToWeb(row?.patches) });
    }
  }
  return { names, repos };
}

interface CompatOut {
  pkg: string | null;
  name: string | null;
  color: string | null;
  versions: string[];
}
function parseCompat(cp: unknown): CompatOut[] {
  const out: CompatOut[] = [];
  if (!cp) return out;
  if (Array.isArray(cp)) {
    for (const it of cp) {
      if (it && typeof it === "object") {
        const o = it as any;
        out.push({
          pkg: o.packageName || o.name || null,
          name: o.name || null,
          color: o.appIconColor || null,
          versions: (o.targets || []).map((t: any) => (t && t.version != null ? String(t.version) : null)).filter(Boolean) as string[],
        });
      } else if (typeof it === "string") {
        out.push({ pkg: it, name: null, color: null, versions: [] });
      }
    }
  } else if (typeof cp === "object") {
    for (const [pkg, vers] of Object.entries(cp as Record<string, unknown>)) {
      out.push({ pkg, name: null, color: null, versions: Array.isArray(vers) ? vers.map(String) : [] });
    }
  }
  return out;
}

interface RawBundle {
  name: string;
  type: BundleType;
  files: FileFlags;
  entries: RawEntry[];
  apps: Map<string, { label?: string; color?: string | null }>;
}

async function fetchBundle(name: string): Promise<RawBundle> {
  const dir = `${name}-patch-bundles`;
  const [sl, dl, sb, db] = await Promise.all([
    j(`${REPO_RAW}/${dir}/${name}-stable-patches-list.json`),
    j(`${REPO_RAW}/${dir}/${name}-dev-patches-list.json`),
    j(`${REPO_RAW}/${dir}/${name}-stable-patches-bundle.json`),
    j(`${REPO_RAW}/${dir}/${name}-dev-patches-bundle.json`),
  ]);
  const files: FileFlags = [!!sl, !!dl, !!sb, !!db];
  const meta = db && (db.download_url || db.patches) ? db : sb || {};
  const dlUrl: string | null = meta.download_url || meta.patches?.url || null;
  const type: BundleType = dlUrl?.endsWith(".mpp") ? "Morphe" : dlUrl?.endsWith(".rvp") ? "ReVanced" : dlUrl?.endsWith(".jar") ? "Legacy" : "Other";

  const apps = new Map<string, { label?: string; color?: string | null }>();
  const seen = new Set<string>();
  const entries: RawEntry[] = [];
  for (const [list, channel] of [
    [sl, "stable"],
    [dl, "dev"],
  ] as const) {
    if (!list) continue;
    for (const p of list.patches || []) {
      const compat = parseCompat(p.compatiblePackages);
      const base = {
        bundle: name,
        btype: type,
        name: p.name as string,
        desc: (p.description as string) || "",
        ch: channel,
        opts: ((p.options || []) as any[]).map((o) => (o && o.key) || o).filter(Boolean),
        deps: ((p.dependencies || []) as string[]).filter((d) => d !== "BytecodePatch" && d !== "ResourcePatch"),
      };
      if (!compat.length) {
        const k = `${p.name}|__U__`;
        if (seen.has(k)) continue;
        seen.add(k);
        entries.push({ ...base, appKey: "__UNIVERSAL__", vers: [] });
      } else {
        for (const c of compat) {
          const pkg = c.pkg ? aliasApp(c.pkg) : null;
          const appKey = pkg ?? "__UNIVERSAL__";
          const k = `${p.name}|${appKey}`;
          if (seen.has(k)) continue;
          seen.add(k);
          if (pkg) apps.set(pkg, { label: c.name || undefined, color: c.color });
          entries.push({ ...base, appKey, vers: c.versions });
        }
      }
    }
  }
  return { name, type, files, entries, apps };
}

export async function fetchLiveDataset(onProgress?: (done: number, total: number) => void): Promise<Dataset> {
  const { names, repos } = await loadSources();
  const total = names.length;
  const results: RawBundle[] = [];
  const BATCH = 16;
  let done = 0;
  for (let i = 0; i < total; i += BATCH) {
    const settled = await Promise.allSettled(names.slice(i, i + BATCH).map((n) => fetchBundle(n.name)));
    for (const s of settled) if (s.status === "fulfilled") results.push(s.value);
    done = Math.min(i + BATCH, total);
    onProgress?.(done, total);
  }

  const kept = results.filter((b) => b.entries.length > 0);
  const nameOrder = new Map(names.map((n, i) => [n.name, i]));
  kept.sort((a, b) => (nameOrder.get(a.name) ?? 0) - (nameOrder.get(b.name) ?? 0));

  let seq = 0;
  const entries: Entry[] = kept.flatMap((b) => b.entries.map((e) => ({ ...e, live: true, seq: seq++ })));

  const appHints = new Map<string, { label?: string; color?: string | null }>();
  for (const b of kept) for (const [k, v] of b.apps) if (!appHints.has(k) || (!appHints.get(k)!.color && v.color)) appHints.set(k, v);
  const bundleHints = new Map<string, BundleInfo>();
  for (const b of kept) {
    const r = repos.get(b.name);
    bundleHints.set(b.name, {
      name: b.name,
      slug: b.name,
      type: b.type,
      files: b.files,
      patchesRepo: r?.patchesRepo ?? null,
    });
  }

  return buildRegistries(entries, appHints, bundleHints);
}
