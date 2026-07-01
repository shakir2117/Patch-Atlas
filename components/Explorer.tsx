"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Channel, Dataset, Entry, UNIVERSAL } from "@/lib/types";
import { CATALOG_RAW, APP_REPO_HOME, REPO_HOME } from "@/lib/data";
import { fetchLiveDataset } from "@/lib/fetcher";
import { AppCard, Actions, FlatRow, PatcherCard } from "./Cards";
import SourceMenu, { MenuAnchor } from "./SourceMenu";
import ExportModal from "./ExportModal";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronsDown,
  Download,
  FileJson,
  FolderGit2,
  GitBranch,
  Github,
  GitHubIconBtn,
  GitHubLink,
  Info,
  Logo,
  RefreshCw,
  Search,
  X,
} from "./icons";

const PAGE = 120;
const EMPTY_DS: Dataset = {
  entries: [],
  apps: new Map(),
  bundles: new Map(),
  meta: { entries: 0, apps: 0, bundles: 0, universal: 0 },
};
type View = "apps" | "patchers" | "flat";
const SORTS: Record<View, [string, string][]> = {
  apps: [["count", "Most patches"], ["patchers", "Most patchers"], ["az", "A → Z"], ["latest", "Latest"], ["oldest", "Oldest"]],
  patchers: [["count", "Most patches"], ["apps", "Most apps"], ["az", "A → Z"], ["latest", "Latest"], ["oldest", "Oldest"]],
  flat: [["az", "Patch A → Z"], ["app", "Group by app"], ["patcher", "Group by patcher"], ["latest", "Latest"], ["oldest", "Oldest"]],
};

function groupSeq(arr: Entry[], latest: boolean) {
  const vals = arr.map((e) => e.seq);
  return latest ? Math.max(...vals) : Math.min(...vals);
}

function toggle<T>(set: Set<T>, v: T): Set<T> {
  const n = new Set(set);
  n.has(v) ? n.delete(v) : n.add(v);
  return n;
}

export default function Explorer() {
  const [ds, setDs] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [progress, setProgress] = useState(0);
  const data = ds ?? EMPTY_DS;

  const [q, setQ] = useState("");
  const [qd, setQd] = useState("");
  const [view, setView] = useState<View>("apps");
  const [sort, setSort] = useState("count");
  const [types, setTypes] = useState<Set<string>>(new Set());
  const [chs, setChs] = useState<Set<Channel>>(new Set());
  const [universal, setUniversal] = useState(false);
  const [optionsOnly, setOptionsOnly] = useState(false);
  const [activeApp, setActiveApp] = useState<string | null>(null);
  const [activeBundle, setActiveBundle] = useState<string | null>(null);
  const [page, setPage] = useState(PAGE);
  const [openCards, setOpenCards] = useState<Set<string>>(new Set());

  const [menu, setMenu] = useState<MenuAnchor | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const qTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    clearTimeout(qTimer.current);
    qTimer.current = setTimeout(() => {
      setQd(q.trim());
      setPage(PAGE);
    }, 130);
    return () => clearTimeout(qTimer.current);
  }, [q]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2300);
    return () => clearTimeout(t);
  }, [toast]);

  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== searchRef.current) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, []);

  const effSort = SORTS[view].some((s) => s[0] === sort) ? sort : SORTS[view][0][0];

  const loadData = useCallback(async (isRefresh = false) => {
    setRefreshing(true);
    setProgress(0);
    if (!isRefresh) setError(null);
    try {
      const next = await fetchLiveDataset((d, t) => setProgress(t ? d / t : 0));
      setDs(next);
      setOpenCards(new Set());
      if (isRefresh) setToast(`Refreshed · ${next.meta.entries.toLocaleString()} patches`);
    } catch {
      const msg = "Couldn't reach the repo. Check your connection and try again.";
      if (isRefresh) setToast(msg);
      else setError(msg);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    let list = data.entries;
    if (activeApp) list = list.filter((e) => e.appKey === activeApp);
    if (activeBundle) list = list.filter((e) => e.bundle === activeBundle);
    if (types.size) list = list.filter((e) => types.has(e.btype));
    if (chs.size) list = list.filter((e) => chs.has(e.ch));
    if (universal) list = list.filter((e) => e.appKey === UNIVERSAL);
    if (optionsOnly) list = list.filter((e) => e.opts.length > 0);
    if (qd) {
      const s = qd.toLowerCase();
      list = list.filter((e) => e.name.toLowerCase().includes(s) || e.desc.toLowerCase().includes(s) || (data.apps.get(e.appKey)?.label || "").toLowerCase().includes(s) || e.appKey.toLowerCase().includes(s) || e.bundle.toLowerCase().includes(s));
    }
    return list;
  }, [data, activeApp, activeBundle, types, chs, universal, optionsOnly, qd]);

  const grouped = useMemo(() => {
    if (view === "flat") return null;
    const m = new Map<string, Entry[]>();
    const keyFn = view === "apps" ? (e: Entry) => e.appKey : (e: Entry) => e.bundle;
    for (const e of filtered) (m.get(keyFn(e)) ?? m.set(keyFn(e), []).get(keyFn(e))!).push(e);
    const distinct = (arr: Entry[], f: "bundle" | "appKey") => new Set(arr.map((x) => x[f])).size;
    const lbl = (k: string) => data.apps.get(k)?.label ?? k;
    let keys = [...m.keys()];
    if (view === "apps") {
      if (effSort === "count") keys.sort((a, b) => m.get(b)!.length - m.get(a)!.length || lbl(a).localeCompare(lbl(b)));
      else if (effSort === "patchers") keys.sort((a, b) => distinct(m.get(b)!, "bundle") - distinct(m.get(a)!, "bundle") || m.get(b)!.length - m.get(a)!.length);
      else if (effSort === "latest") keys.sort((a, b) => groupSeq(m.get(b)!, true) - groupSeq(m.get(a)!, true) || lbl(a).localeCompare(lbl(b)));
      else if (effSort === "oldest") keys.sort((a, b) => groupSeq(m.get(a)!, false) - groupSeq(m.get(b)!, false) || lbl(a).localeCompare(lbl(b)));
      else keys.sort((a, b) => lbl(a).localeCompare(lbl(b)));
    } else {
      if (effSort === "count") keys.sort((a, b) => m.get(b)!.length - m.get(a)!.length || a.localeCompare(b));
      else if (effSort === "apps") keys.sort((a, b) => distinct(m.get(b)!, "appKey") - distinct(m.get(a)!, "appKey") || m.get(b)!.length - m.get(a)!.length);
      else if (effSort === "latest") keys.sort((a, b) => groupSeq(m.get(b)!, true) - groupSeq(m.get(a)!, true) || a.localeCompare(b));
      else if (effSort === "oldest") keys.sort((a, b) => groupSeq(m.get(a)!, false) - groupSeq(m.get(b)!, false) || a.localeCompare(b));
      else keys.sort((a, b) => a.localeCompare(b));
    }
    return { m, keys };
  }, [filtered, view, effSort, data]);

  const flat = useMemo(() => {
    if (view !== "flat") return null;
    const arr = [...filtered];
    const lbl = (k: string) => data.apps.get(k)?.label ?? k;
    if (effSort === "az") arr.sort((a, b) => a.name.localeCompare(b.name));
    else if (effSort === "app") arr.sort((a, b) => lbl(a.appKey).localeCompare(lbl(b.appKey)) || a.name.localeCompare(b.name));
    else if (effSort === "patcher") arr.sort((a, b) => a.bundle.localeCompare(b.bundle) || a.name.localeCompare(b.name));
    else if (effSort === "latest") arr.sort((a, b) => b.seq - a.seq || a.name.localeCompare(b.name));
    else if (effSort === "oldest") arr.sort((a, b) => a.seq - b.seq || a.name.localeCompare(b.name));
    return arr;
  }, [filtered, view, effSort, data]);

  const copy = useCallback(async (text: string, label = "Copied") => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {}
    if (!ok)
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {}
    setToast(ok ? `${label} copied` : "Copy failed — select manually");
  }, []);

  const actions: Actions = useMemo(
    () => ({
      toggle: (mode, key) => setOpenCards((s) => toggle(s, mode + ":" + key)),
      focusApp: (k) => {
        setActiveApp(k);
        setActiveBundle(null);
        setOpenCards(new Set());
        setPage(PAGE);
      },
      focusBundle: (b) => {
        setActiveBundle(b);
        setActiveApp(null);
        setOpenCards(new Set());
        setPage(PAGE);
      },
      openSource: (bundle, target) => setMenu({ bundle, info: data.bundles.get(bundle), rect: target.getBoundingClientRect() }),
      copy,
      appOf: (key) => data.apps.get(key),
      bundleOf: (name) => data.bundles.get(name),
    }),
    [data, copy]
  );

  const refresh = useCallback(() => loadData(true), [loadData]);

  const resetAll = () => {
    setQ("");
    setQd("");
    setTypes(new Set());
    setChs(new Set());
    setUniversal(false);
    setOptionsOnly(false);
    setActiveApp(null);
    setActiveBundle(null);
    setPage(PAGE);
  };

  const expandAll = () => {
    if (view === "flat" || !grouped) {
      setToast("Switch to By app or By patcher to expand");
      return;
    }
    const allKeys = grouped.keys.map((k) => view + ":" + k);
    const anyClosed = allKeys.some((k) => !openCards.has(k));
    setOpenCards(anyClosed ? new Set(allKeys) : new Set());
  };

  const chip = (on: boolean, accent?: string) =>
    `inline-flex items-center gap-1.5 rounded-full border px-3 py-[5px] text-[12px] font-medium transition-colors select-none ${
      on ? "bg-panel2 text-ink" : "bg-panel text-muted border-line2 hover:text-ink hover:border-line3"
    }`;
  const Dot = ({ c }: { c: string }) => <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: c }} />;

  const focusName = activeApp ? data.apps.get(activeApp)?.label + (data.apps.get(activeApp)?.isPkg ? `  (${activeApp})` : "") : activeBundle ? `${activeBundle} (patcher)` : "";

  const m = data.meta;
  const mostPatchers = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const e of data.entries) {
      if (e.appKey === UNIVERSAL) continue;
      (map.get(e.appKey) ?? map.set(e.appKey, new Set()).get(e.appKey)!).add(e.bundle);
    }
    return Math.max(0, ...[...map.values()].map((s) => s.size));
  }, [data]);

  if (loading && !ds) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5">
        <Logo size={48} className="mb-5" />
        <h1 className="mb-2 font-disp text-lg font-semibold text-ink">Scanning patches…</h1>
        <p className="mb-5 text-[13px] text-muted">Fetching bundles from GitHub…</p>
        <div className="h-1.5 w-56 overflow-hidden rounded-full bg-line2">
          <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${Math.max(4, Math.round(progress * 100))}%` }} />
        </div>
        <p className="mt-3 font-mono text-[12px] text-faint">{Math.round(progress * 100)}%</p>
      </div>
    );
  }

  if (error && !ds) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <AlertCircle size={40} className="mb-4 text-faint" strokeWidth={1.5} />
        <h1 className="mb-2 font-disp text-lg font-semibold text-ink">Atlas offline</h1>
        <p className="mb-5 max-w-md text-[13px] text-muted">{error}</p>
        <button onClick={() => { setLoading(true); setError(null); loadData(); }} className="inline-flex items-center gap-2 rounded-lg border border-accentdim px-4 py-2 text-[13px] text-accent hover:bg-accentink">
          <RefreshCw size={14} />
          Try again
        </button>
        <GitHubLink href={REPO_HOME} className="mt-4 text-[12px] text-faint" icon={FolderGit2}>
          Open bundle repo on GitHub
        </GitHubLink>
      </div>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-[rgba(11,14,21,.82)] backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex max-w-[1180px] items-center gap-[18px] px-5 py-[13px] max-[760px]:flex-wrap">
          <div className="flex shrink-0 items-center gap-[11px] max-[760px]:order-1">
            <Logo size={34} />
            <div className="flex flex-col leading-[1.05]">
              <b className="font-disp text-[15.5px] font-bold tracking-tight">Patch Atlas</b>
              <span className="text-[10.5px] font-medium uppercase tracking-wide text-faint">ReVanced · Morphe · Live</span>
            </div>
          </div>

          <div className="relative min-w-0 flex-1 max-[760px]:order-3 max-[760px]:basis-full">
            <span className="pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2 text-faint">
              <Search size={16} />
            </span>
            <input
              ref={searchRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search patches, apps, packages, patchers…"
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-lg border border-line2 bg-bg2 px-[38px] py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-accent focus:bg-[#0c1119]"
            />
            {q && (
              <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-faint hover:bg-panel2 hover:text-ink">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 max-[760px]:order-2 max-[760px]:ml-auto">
            {[
              [m.entries.toLocaleString(), "Patches"],
              [m.apps.toLocaleString(), "Apps"],
              [m.bundles.toLocaleString(), "Patchers"],
            ].map(([v, l]) => (
              <div key={l} className="min-w-[62px] rounded-lg border border-line bg-panel px-3 py-1.5 text-center">
                <b className="block font-mono text-[15px] font-semibold tracking-tight text-ink">{v}</b>
                <span className="text-[9.5px] font-medium uppercase tracking-wide text-faint">{l}</span>
              </div>
            ))}
            <div className="ml-1 flex items-center gap-1 border-l border-line2 pl-2">
              <GitHubIconBtn href={REPO_HOME} title="Patch bundles on GitHub">
                <FolderGit2 size={16} />
              </GitHubIconBtn>
              <GitHubIconBtn href={APP_REPO_HOME} title="This app on GitHub">
                <Github size={16} />
              </GitHubIconBtn>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-5 max-[760px]:px-[13px]">
        <div className="pb-2.5 pt-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-lg border border-line2 bg-bg2 p-[3px] max-[760px]:flex-1">
              {(["apps", "patchers", "flat"] as View[]).map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    setView(v);
                    setOpenCards(new Set());
                    setPage(PAGE);
                  }}
                  className={`whitespace-nowrap rounded-md px-[15px] py-[7px] text-[12.5px] font-medium transition-colors max-[760px]:flex-1 ${view === v ? "bg-panelhi text-ink shadow-sm" : "text-muted hover:text-ink"}`}
                >
                  {v === "apps" ? "By app" : v === "patchers" ? "By patcher" : "All patches"}
                </button>
              ))}
            </div>
            <div className="flex-1 max-[760px]:hidden" />
            <div className="flex items-center gap-1.5 text-[12px] text-faint max-[760px]:basis-full max-[760px]:justify-between">
              <span>Sort</span>
              <select value={effSort} onChange={(e) => setSort(e.target.value)} className="rounded-md border border-line2 bg-bg2 px-2.5 py-[7px] text-[12.5px] text-ink">
                {SORTS[view].map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-[11px] flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-faintest">Type</span>
            {(["ReVanced", "Morphe", "Legacy", "Other"] as const).map((t) => {
              const c = { ReVanced: "#10dd83", Morphe: "#b388ff", Legacy: "#ffb259", Other: "#7c89a8" }[t];
              const on = types.has(t);
              return (
                <button key={t} onClick={() => setTypes((s) => toggle(s, t))} className={chip(on)} style={on ? { boxShadow: `0 0 0 1px ${c} inset`, borderColor: c } : undefined}>
                  <Dot c={c} />
                  {t}
                </button>
              );
            })}
            <span className="mx-1 h-5 w-px bg-line2" />
            <span className="mr-0.5 inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-faintest">
              <GitBranch size={11} className="opacity-70" />
              Channel
            </span>
            {(["stable", "dev"] as Channel[]).map((ch) => {
              const on = chs.has(ch);
              return (
                <button key={ch} onClick={() => setChs((s) => toggle(s, ch))} className={chip(on)} style={on ? { boxShadow: "0 0 0 1px #54d3ff inset", borderColor: "#54d3ff" } : undefined}>
                  <GitBranch size={11} className={on ? "opacity-90" : "opacity-50"} />
                  <Dot c={ch === "stable" ? "#10dd83" : "#ffb259"} />
                  {ch[0].toUpperCase() + ch.slice(1)}
                </button>
              );
            })}
            <span className="mx-1 h-5 w-px bg-line2" />
            <button onClick={() => { setUniversal((v) => !v); setPage(PAGE); }} className={chip(universal)} style={universal ? { boxShadow: "0 0 0 1px #54d3ff inset", borderColor: "#54d3ff" } : undefined}>
              <Dot c="#b388ff" />
              Universal only
            </button>
            <button onClick={() => { setOptionsOnly((v) => !v); setPage(PAGE); }} className={chip(optionsOnly)} style={optionsOnly ? { boxShadow: "0 0 0 1px #54d3ff inset", borderColor: "#54d3ff" } : undefined}>
              Has options
            </button>
          </div>

          {(activeApp || activeBundle) && (
            <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-accentdim bg-gradient-to-r from-accentink to-transparent px-[13px] py-2.5 text-[13px] text-muted">
              <span>Focused on</span>
              <span className="font-mono font-medium text-accent">{focusName}</span>
              <button
                onClick={() => {
                  setActiveApp(null);
                  setActiveBundle(null);
                  setOpenCards(new Set());
                }}
                className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-line2 px-2 py-1 text-[12px] hover:border-line3 hover:text-ink"
              >
                <X size={12} />
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="my-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[12.5px] text-faint">
            {view === "flat" ? (
              <>
                <b className="font-mono font-semibold text-ink">{filtered.length}</b> patches{flat && flat.length > page ? ` · showing ${Math.min(page, flat.length)}` : ""}
              </>
            ) : grouped ? (
              <>
                <b className="font-mono font-semibold text-ink">{grouped.keys.length}</b> {view === "apps" ? (grouped.keys.length === 1 ? "app" : "apps") : grouped.keys.length === 1 ? "patcher" : "patchers"} · <b className="font-mono font-semibold text-ink">{filtered.length}</b> patches
              </>
            ) : null}
          </div>
          <div className="flex gap-1.5">
            <button onClick={expandAll} className="inline-flex items-center gap-1.5 rounded-md border border-line2 bg-panel px-[11px] py-1.5 text-[12px] text-muted hover:border-line3 hover:text-ink">
              <ChevronsDown size={13} /> Expand
            </button>
            <button onClick={() => setExportOpen(true)} className="inline-flex items-center gap-1.5 rounded-md border border-line2 bg-panel px-[11px] py-1.5 text-[12px] text-muted hover:border-line3 hover:text-ink">
              <Download size={13} /> Export
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 pb-10">
          {filtered.length === 0 ? (
            <div className="px-5 py-[70px] text-center text-faint">
              <h3 className="mb-1.5 font-disp text-[17px] font-semibold text-muted">No matching patches</h3>
              <p className="mx-auto max-w-[380px] text-[13px]">Nothing fits the current search and filters. Loosen a filter or clear the search to see more.</p>
              <button onClick={resetAll} className="mt-4 rounded-lg border border-accentdim px-4 py-2 text-[13px] text-accent hover:bg-accentink">
                Reset everything
              </button>
            </div>
          ) : view === "flat" && flat ? (
            <>
              <div className="overflow-hidden rounded-xl2 border border-line bg-panel">
                {flat.slice(0, page).map((e, i) => (
                  <FlatRow key={i} e={e} actions={actions} />
                ))}
              </div>
              {flat.length > page && (
                <button onClick={() => setPage((p) => p + PAGE)} className="mx-auto mt-2.5 block rounded-lg border border-accentdim px-[18px] py-2 text-[12.5px] text-accent hover:bg-accentink">
                  Show {Math.min(PAGE, flat.length - page)} more
                </button>
              )}
            </>
          ) : grouped ? (
            grouped.keys.map((k) =>
              view === "apps" ? (
                <AppCard key={k} appKey={k} entries={grouped.m.get(k)!} actions={actions} open={openCards.has("apps:" + k)} />
              ) : (
                <PatcherCard key={k} bundleName={k} entries={grouped.m.get(k)!} actions={actions} open={openCards.has("patchers:" + k)} />
              )
            )
          ) : null}
        </div>

        <div className="mb-3.5 mt-7 overflow-hidden rounded-xl2 border border-line bg-gradient-to-b from-panel to-bg2">
          <div className="flex cursor-pointer items-center gap-2.5 px-[18px] py-[15px]" onClick={() => setInfoOpen((v) => !v)}>
            <span className="text-accent">
              <Info size={16} />
            </span>
            <b className="flex-1 font-disp text-sm font-semibold">About Patch Atlas</b>
            <ChevronDown className={`h-[18px] w-[18px] ${infoOpen ? "rotate-180" : ""}`} />
          </div>
          {infoOpen && (
            <div className="border-t border-line px-[18px] pb-5">
              <p className="my-3.5 text-[13px] text-muted">
                An app-first index of every patch across all bundles in the{" "}
                <GitHubLink href={REPO_HOME} icon={FolderGit2}>
                  ReVanced-Patch-Bundles
                </GitHubLink>{" "}
                aggregator on GitHub. Apps are keyed by their real Android <span className="font-mono">packageName</span>, so one app is never split between its package id and its display name.
              </p>
              <div className="my-3.5 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
                {[
                  [m.entries.toLocaleString(), "patch entries indexed"],
                  [m.apps.toLocaleString(), "distinct apps (by package id)"],
                  [m.bundles.toLocaleString(), "patch bundles / patchers"],
                  [m.universal.toLocaleString(), "universal patches kept"],
                  [String(mostPatchers), "patchers on the most-patched app"],
                  [String(Math.round((m.entries / Math.max(1, m.apps)) * 10) / 10), "patches per app on average"],
                ].map(([v, l]) => (
                  <div key={l} className="rounded-lg border border-line bg-bg2 px-3.5 py-3">
                    <b className="block font-mono text-[20px] font-semibold tracking-tight text-accent">{v}</b>
                    <span className="mt-0.5 block text-[11.5px] leading-snug text-faint">{l}</span>
                  </div>
                ))}
              </div>
              <p className="mb-1.5 mt-3.5 text-[13px] font-medium text-ink">Notes</p>
              <ul className="my-3.5 list-none p-0">
                {[
                  <>
                    <b className="text-ink">{m.universal} </b>universal patches (no package declared) are listed under Universal.
                  </>,
                  <>
                    <span className="font-mono">compatiblePackages</span> is read as an array — package id, display name, icon color, and target versions when present.
                  </>,
                  <>Duplicate source keys and mixed-case bundle slugs are merged so each patch appears once.</>,
                  <>Stable and dev channel lists are combined; duplicates are dropped.</>,
                ].map((node, i) => (
                  <li key={i} className="flex gap-2.5 border-b border-line py-[7px] text-[12.5px] text-muted last:border-b-0">
                    <span className="mt-0.5 shrink-0 text-rev">
                      <Check size={14} />
                    </span>
                    <span>{node}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-3.5 text-[12px] text-faint">
                <span className="inline-flex items-center gap-1.5">
                  <GitBranch size={13} className="text-accent opacity-80" />
                  Live data from GitHub · {m.entries.toLocaleString()} entries
                </span>
                <GitHubLink href={CATALOG_RAW} className="text-faint" icon={FileJson}>
                  Catalog markdown
                </GitHubLink>
                <GitHubLink href={REPO_HOME} className="text-faint" icon={FolderGit2}>
                  Bundle repo
                </GitHubLink>
                <button onClick={refresh} disabled={refreshing} className={`inline-flex items-center gap-1.5 rounded-lg border border-accentdim px-3 py-[7px] text-[12.5px] text-accent hover:bg-accentink ${refreshing ? "pointer-events-none opacity-60" : ""}`}>
                  <span className={refreshing ? "animate-spin360" : ""}>
                    <RefreshCw size={14} />
                  </span>
                  {refreshing ? `Refreshing ${Math.round(progress * 100)}%` : "Refresh data"}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-line py-5 pb-10 text-center text-[11.5px] text-faintest">
          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span>Live patch atlas · data belongs to patch authors</span>
            <span className="hidden sm:inline">·</span>
            <GitHubLink href={REPO_HOME} className="text-faint" icon={FolderGit2} iconSize={12}>
              bundles
            </GitHubLink>
            <GitHubLink href={APP_REPO_HOME} className="text-faint" iconSize={12}>
              source code
            </GitHubLink>
          </span>
        </div>
      </main>

      {menu && <SourceMenu anchor={menu} onClose={() => setMenu(null)} onCopy={(url, label) => copy(url, label)} />}
      {exportOpen && ds && <ExportModal entries={filtered} apps={ds.apps} query={qd} onClose={() => setExportOpen(false)} onCopy={(t) => copy(t, "Export")} />}

      {toast && <div className="fixed bottom-[22px] left-1/2 z-[120] -translate-x-1/2 animate-toastin rounded-[10px] border border-line3 bg-panelhi px-[18px] py-2.5 text-[13px] text-ink shadow-[0_12px_30px_-10px_#000]">{toast}</div>}
    </>
  );
}
