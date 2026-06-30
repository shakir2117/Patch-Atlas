"use client";
import React, { useEffect, useState } from "react";
import { AppInfo, BundleInfo, Entry, UNIVERSAL } from "@/lib/types";
import { appColor, initials, inkOn, morpheAddSourceUrl } from "@/lib/data";
import { ArrowLeftRight, ChevronDown, Copy, ExternalLink, GitBranch, Github, Link2, Plus, Settings, TYPE_COLOR } from "./icons";

export interface Actions {
  toggle: (mode: "apps" | "patchers", key: string) => void;
  focusApp: (k: string) => void;
  focusBundle: (b: string) => void;
  openSource: (bundle: string, target: HTMLElement) => void;
  copy: (text: string, label: string) => void;
  appOf: (key: string) => AppInfo | undefined;
  bundleOf: (name: string) => BundleInfo | undefined;
}

function Mark({ label, color, k, size }: { label: string; color: string | null; k: string; size: "lg" | "sm" | "xs" }) {
  const c = appColor(k, color);
  const cls =
    size === "lg"
      ? "w-10 h-10 rounded-[11px] text-[15px] shadow-[0_2px_8px_-2px_rgba(0,0,0,.5),0_0_0_1px_rgba(255,255,255,.06)_inset]"
      : size === "sm"
      ? "w-5 h-5 rounded-md text-[9px]"
      : "w-[22px] h-[22px] rounded-md text-[9px]";
  return (
    <div className={`flex shrink-0 items-center justify-center font-disp font-bold tracking-tight ${cls}`} style={{ background: c, color: inkOn(c) }}>
      {initials(label)}
    </div>
  );
}
function TypeBadge({ type }: { type: string }) {
  const c = TYPE_COLOR[type] || TYPE_COLOR.Other;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[5px] px-[7px] py-0.5 text-[10px] font-semibold uppercase tracking-wide" style={{ color: c, background: c + "1a" }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
      {type}
    </span>
  );
}
function SourceBtn({ bundle, actions, small }: { bundle: string; actions: Actions; small?: boolean }) {
  if (!actions.bundleOf(bundle)) return null;
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        actions.openSource(bundle, e.currentTarget);
      }}
      title="View sources"
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line2 bg-panel text-[11px] text-faint transition-colors hover:border-accentdim hover:bg-bg2 hover:text-accent ${small ? "px-2 py-[3px]" : "px-[9px] py-1"}`}
    >
      <Github size={small ? 11 : 12} />
      <span className="max-[760px]:hidden">Sources</span>
    </button>
  );
}
function OrigRepoBtn({ bundle, actions, small }: { bundle: string; actions: Actions; small?: boolean }) {
  const repo = actions.bundleOf(bundle)?.patchesRepo;
  if (!repo) return null;
  return (
    <a
      href={repo}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      title="Original patches repository"
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line2 bg-panel text-[11px] text-faint transition-colors hover:border-accentdim hover:bg-bg2 hover:text-accent ${small ? "px-2 py-[3px]" : "px-[9px] py-1"}`}
    >
      <ExternalLink size={small ? 11 : 12} />
      <span className="max-[760px]:hidden">Repo</span>
    </a>
  );
}

function MorpheAddBtn({ bundle, actions, small }: { bundle: string; actions: Actions; small?: boolean }) {
  const b = actions.bundleOf(bundle);
  if (b?.type !== "Morphe") return null;
  const href = morpheAddSourceUrl(b.patchesRepo, b.name);
  if (!href) return null;
  return (
    <a
      href={href}
      onClick={(e) => e.stopPropagation()}
      title="Add to Morphe"
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#b388ff33] bg-[#b388ff0a] text-[11px] text-[#c9a0ff] transition-colors hover:border-[#b388ff66] hover:bg-[#b388ff14] hover:text-[#d4b3ff] ${small ? "px-2 py-[3px]" : "px-[9px] py-1"}`}
    >
      <Plus size={small ? 11 : 12} />
      <span className="max-[760px]:hidden">Add to Morphe</span>
    </a>
  );
}

function VersionMeta({ e, sharedCount }: { e: Entry; sharedCount?: number }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {e.vers.length ? (
        <>
          {e.vers.slice(0, 4).map((v) => (
            <span key={v} className="rounded-[5px] border border-accentdim bg-[rgba(84,211,255,.07)] px-1.5 py-0.5 font-mono text-[10.5px] text-accent">
              {v}
            </span>
          ))}
          {e.vers.length > 4 && <span className="rounded-[5px] border border-line2 bg-bg2 px-1.5 py-0.5 font-mono text-[10.5px] text-faint">+{e.vers.length - 4}</span>}
        </>
      ) : (
        <span className="rounded-[5px] border border-line2 bg-bg2 px-1.5 py-0.5 font-mono text-[10.5px] text-faint">all versions</span>
      )}
      {e.opts.length > 0 && (
        <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#3a3320] bg-[rgba(255,206,128,.04)] px-1.5 py-0.5 font-mono text-[10.5px] text-[#ffce80]">
          <Settings size={10} /> {e.opts.length} option{e.opts.length > 1 ? "s" : ""}
        </span>
      )}
      {e.deps.length > 0 && (
        <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#262a3f] bg-[rgba(154,166,255,.04)] px-1.5 py-0.5 font-mono text-[10.5px] text-[#9aa6ff]">
          <Link2 size={10} /> {e.deps.length} dep{e.deps.length > 1 ? "s" : ""}
        </span>
      )}
      <span className="inline-flex items-center gap-1 rounded-[5px] border border-line2 bg-bg2 px-1.5 py-0.5 font-mono text-[10.5px] text-faint">
        <GitBranch size={10} className="opacity-60" />
        <span className={`h-[7px] w-[7px] rounded-full ${e.ch === "stable" ? "bg-rev" : e.ch === "dev" ? "bg-leg" : "bg-oth"}`} />
        {e.ch}
      </span>
      {sharedCount && sharedCount > 1 ? (
        <span className="inline-flex items-center gap-1 rounded-[5px] border border-accentdim bg-accentink px-[7px] py-0.5 text-[10px] font-semibold text-accent" title={`Same patch name from ${sharedCount} patchers for this app`}>
          <ArrowLeftRight size={10} /> in {sharedCount} patchers
        </span>
      ) : null}
    </div>
  );
}
function PatchRow({ e, sharedCount }: { e: Entry; sharedCount?: number }) {
  return (
    <div className="radar-row border-t border-line px-4 py-3">
      <div className="flex items-start gap-2.5">
        <div className="flex-1 text-[13.5px] font-semibold leading-snug text-ink">{e.name}</div>
      </div>
      {e.desc && <div className="mt-1 text-[12.5px] leading-relaxed text-muted">{e.desc}</div>}
      <VersionMeta e={e} sharedCount={sharedCount} />
    </div>
  );
}

function GroupHeader({
  children,
  count,
  onFocus,
  focusLabel,
  right,
  open = true,
  onToggle,
}: {
  children: React.ReactNode;
  count: number;
  onFocus: () => void;
  focusLabel: string;
  right?: React.ReactNode;
  open?: boolean;
  onToggle?: () => void;
}) {
  const collapsible = !!onToggle;
  return (
    <div className={`flex items-center gap-2.5 bg-bg2 px-4 py-[9px] ${collapsible ? "cursor-pointer hover:bg-[#121820]" : ""}`} onClick={collapsible ? onToggle : undefined}>
      {collapsible && <ChevronDown className={`shrink-0 text-faint transition-transform ${open ? "rotate-180" : ""}`} size={16} />}
      <span className="inline-flex items-center gap-2 font-disp text-[13px] font-medium text-ink">{children}</span>
      <span className="font-mono text-[11px] text-faint">· {count}</span>
      <span className="flex-1" />
      <span onClick={(e) => e.stopPropagation()}>{right}</span>
      <span
        onClick={(e) => {
          e.stopPropagation();
          onFocus();
        }}
        className="cursor-pointer rounded-md border border-transparent px-2 py-[3px] text-[11px] text-faint hover:border-line2 hover:text-accent"
      >
        {focusLabel}
      </span>
    </div>
  );
}

export const AppCard = React.memo(function AppCard({ appKey, entries, actions, open }: { appKey: string; entries: Entry[]; actions: Actions; open: boolean }) {
  const a = actions.appOf(appKey) ?? { key: appKey, label: appKey, color: null, isPkg: false };
  const patchers = new Set(entries.map((e) => e.bundle)).size;
  const isUniv = appKey === UNIVERSAL;
  const c = appColor(a.key, a.color);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) setCollapsed(new Set());
  }, [open]);

  const toggleSection = (key: string) =>
    setCollapsed((s) => {
      const n = new Set(s);
      n.has(key) ? n.delete(key) : n.add(key);
      return n;
    });

  const byBundle = new Map<string, Entry[]>();
  if (open) for (const e of entries) (byBundle.get(e.bundle) ?? byBundle.set(e.bundle, []).get(e.bundle)!).push(e);
  const shareCount = new Map<string, number>();
  if (open) for (const e of entries) shareCount.set(e.name, (shareCount.get(e.name) || 0) + 1);
  const order = [...byBundle.keys()].sort((x, y) => byBundle.get(y)!.length - byBundle.get(x)!.length || x.localeCompare(y));

  return (
    <div className={`radar-card overflow-hidden rounded-xl2 border bg-panel ${open ? "radar-card--open border-line3" : "border-line"}`}>
      <div className="accent-bar relative z-[1] flex cursor-pointer items-center gap-3.5 px-4 py-[13px]" style={{ ["--mk" as any]: c }} onClick={() => actions.toggle("apps", appKey)}>
        <Mark label={a.label} color={a.color} k={a.key} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <b className="font-disp text-[15.5px] font-semibold tracking-tight text-ink">{a.label}</b>
          </div>
          {isUniv ? (
            <div className="mt-0.5 font-mono text-[11.5px] text-faint">applies to any installed app</div>
          ) : (
            <div
              className="group mt-0.5 inline-flex cursor-copy items-center gap-1.5 font-mono text-[11.5px] text-faint hover:text-muted"
              onClick={(e) => {
                e.stopPropagation();
                actions.copy(a.key, a.key);
              }}
            >
              {a.key}
              <span className="opacity-0 group-hover:opacity-70">
                <Copy size={11} />
              </span>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 max-[760px]:flex-col max-[760px]:items-end">
          <span className="inline-flex items-baseline gap-1.5 rounded-md border border-line2 bg-bg2 px-2 py-1 text-[11px] text-muted">
            <b className="font-mono text-[12.5px] font-semibold text-ink">{entries.length}</b> {entries.length === 1 ? "patch" : "patches"}
          </span>
          <span className="inline-flex items-baseline gap-1.5 rounded-md border border-line2 bg-bg2 px-2 py-1 text-[11px] text-muted">
            <b className="font-mono text-[12.5px] font-semibold text-ink">{patchers}</b> {patchers === 1 ? "patcher" : "patchers"}
          </span>
        </div>
        <ChevronDown className={`shrink-0 text-faint transition-transform ${open ? "rotate-180" : ""}`} size={20} />
      </div>

      {open && (
        <div className="relative z-[1] border-t border-line">
          {order.map((bn) => {
            const arr = byBundle.get(bn)!;
            const sectionOpen = !collapsed.has(bn);
            return (
              <div key={bn} className="border-b border-line last:border-b-0">
                <GroupHeader
                  count={arr.length}
                  onFocus={() => actions.focusBundle(bn)}
                  focusLabel="only this patcher →"
                  open={sectionOpen}
                  onToggle={() => toggleSection(bn)}
                  right={
                    <>
                      <MorpheAddBtn bundle={bn} actions={actions} small />
                      <OrigRepoBtn bundle={bn} actions={actions} small />
                      <SourceBtn bundle={bn} actions={actions} small />
                    </>
                  }
                >
                  {bn} <TypeBadge type={arr[0].btype} />
                </GroupHeader>
                {sectionOpen &&
                  arr.map((e, i) => <PatchRow key={bn + i} e={e} sharedCount={shareCount.get(e.name)} />)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

export const PatcherCard = React.memo(function PatcherCard({ bundleName, entries, actions, open }: { bundleName: string; entries: Entry[]; actions: Actions; open: boolean }) {
  const type = entries[0].btype;
  const tc = TYPE_COLOR[type] || TYPE_COLOR.Other;
  const apps = new Set(entries.map((e) => e.appKey)).size;
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) setCollapsed(new Set());
  }, [open]);

  const toggleSection = (key: string) =>
    setCollapsed((s) => {
      const n = new Set(s);
      n.has(key) ? n.delete(key) : n.add(key);
      return n;
    });

  const byApp = new Map<string, Entry[]>();
  if (open) for (const e of entries) (byApp.get(e.appKey) ?? byApp.set(e.appKey, []).get(e.appKey)!).push(e);
  const order = [...byApp.keys()].sort((x, y) => byApp.get(y)!.length - byApp.get(x)!.length || (actions.appOf(x)?.label ?? x).localeCompare(actions.appOf(y)?.label ?? y));

  return (
    <div className={`radar-card overflow-hidden rounded-xl2 border bg-panel ${open ? "radar-card--open border-line3" : "border-line"}`}>
      <div className="accent-bar relative z-[1] flex cursor-pointer items-center gap-3.5 px-4 py-[13px]" style={{ ["--mk" as any]: tc }} onClick={() => actions.toggle("patchers", bundleName)}>
        <Mark label={bundleName} color={tc} k={"bundle:" + bundleName} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <b className="font-disp text-[15.5px] font-semibold tracking-tight text-ink">{bundleName}</b>
            <TypeBadge type={type} />
          </div>
          <div className="mt-0.5 font-mono text-[11.5px] text-faint">
            {apps} app{apps > 1 ? "s" : ""} patched
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 max-[760px]:flex-col max-[760px]:items-end">
          <span className="inline-flex items-baseline gap-1.5 rounded-md border border-line2 bg-bg2 px-2 py-1 text-[11px] text-muted">
            <b className="font-mono text-[12.5px] font-semibold text-ink">{entries.length}</b> {entries.length === 1 ? "patch" : "patches"}
          </span>
          <span className="inline-flex items-baseline gap-1.5 rounded-md border border-line2 bg-bg2 px-2 py-1 text-[11px] text-muted">
            <b className="font-mono text-[12.5px] font-semibold text-ink">{apps}</b> {apps === 1 ? "app" : "apps"}
          </span>
        </div>
        <MorpheAddBtn bundle={bundleName} actions={actions} />
        <OrigRepoBtn bundle={bundleName} actions={actions} />
        <SourceBtn bundle={bundleName} actions={actions} />
        <ChevronDown className={`shrink-0 text-faint transition-transform ${open ? "rotate-180" : ""}`} size={20} />
      </div>

      {open && (
        <div className="relative z-[1] border-t border-line">
          {order.map((ak) => {
            const arr = byApp.get(ak)!;
            const a = actions.appOf(ak) ?? { key: ak, label: ak, color: null, isPkg: false };
            const sectionOpen = !collapsed.has(ak);
            return (
              <div key={ak} className="border-b border-line last:border-b-0">
                <GroupHeader count={arr.length} onFocus={() => actions.focusApp(ak)} focusLabel="only this app →" open={sectionOpen} onToggle={() => toggleSection(ak)}>
                  <Mark label={a.label} color={a.color} k={a.key} size="sm" />
                  {a.label}
                  {a.key !== UNIVERSAL && <span className="font-mono text-[10px] font-normal text-faint">{a.key}</span>}
                </GroupHeader>
                {sectionOpen && arr.map((e, i) => <PatchRow key={ak + i} e={e} />)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

export function FlatRow({ e, actions }: { e: Entry; actions: Actions }) {
  const a = actions.appOf(e.appKey) ?? { key: e.appKey, label: e.appKey, color: null, isPkg: false };
  const c = appColor(a.key, a.color);
  return (
    <div className="radar-row border-t border-line px-4 py-3">
      <div className="flex items-start gap-2.5">
        <div className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md font-disp text-[9px] font-bold" style={{ background: c, color: inkOn(c) }}>
          {initials(a.label)}
        </div>
        <div className="flex-1 min-w-0 text-[13.5px] font-semibold leading-snug text-ink">
          {e.name} <span className="text-[12px] font-medium text-faint">· {a.label}</span>
        </div>
        <span onClick={() => actions.focusBundle(e.bundle)} className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px]" title="Filter to this patcher">
          <TypeBadge type={e.btype} />
          <span className="text-faint">{e.bundle}</span>
        </span>
        <MorpheAddBtn bundle={e.bundle} actions={actions} small />
        <OrigRepoBtn bundle={e.bundle} actions={actions} small />
        <SourceBtn bundle={e.bundle} actions={actions} small />
      </div>
      {e.desc && <div className="ml-8 mt-1 text-[12.5px] leading-relaxed text-muted">{e.desc}</div>}
      <div className="ml-8">
        <VersionMeta e={e} />
      </div>
    </div>
  );
}
