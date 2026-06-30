export type Channel = "stable" | "dev" | "catalog";
export type BundleType = "ReVanced" | "Morphe" | "Legacy" | "Other";

export const UNIVERSAL = "__UNIVERSAL__";

export interface Entry {
  name: string;
  desc: string;
  bundle: string;
  btype: BundleType;
  appKey: string;
  ch: Channel;
  vers: string[];
  opts: string[];
  deps: string[];
  live?: boolean;
  seq: number;
}

export interface AppInfo {
  key: string;
  label: string;
  color: string | null;
  isPkg: boolean;
}

export type FileFlags = [boolean, boolean, boolean, boolean];

export interface BundleInfo {
  name: string;
  slug: string;
  type: BundleType;
  files: FileFlags;
  patchesRepo: string | null;
}

export interface Dataset {
  entries: Entry[];
  apps: Map<string, AppInfo>;
  bundles: Map<string, BundleInfo>;
  meta: { entries: number; apps: number; bundles: number; universal: number };
}
