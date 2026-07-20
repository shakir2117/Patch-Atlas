"use client";
import React, { useEffect, useMemo, useState } from "react";
import { AppInfo, Entry, UNIVERSAL } from "@/lib/types";
import { X } from "./icons";

function groupByApp(entries: Entry[]) {
  const m = new Map<string, Entry[]>();
  for (const e of entries) (m.get(e.appKey) ?? m.set(e.appKey, []).get(e.appKey)!).push(e);
  return [...m.keys()].sort((a, b) => m.get(b)!.length - m.get(a)!.length).map((k) => [k, m.get(k)!] as const);
}

function toMarkdown(entries: Entry[], apps: Map<string, AppInfo>, query: string) {
  const groups = groupByApp(entries);
  let out = `# Patch Atlas export\n\n${entries.length} patch entries · ${groups.length} apps\n`;
  if (query) out += `\nSearch: "${query}"\n`;
  for (const [key, list] of groups) {
    const a = apps.get(key);
    out += `\n## ${a?.label ?? key}${key !== UNIVERSAL && a?.isPkg ? ` (${key})` : ""}\n`;
    const byB = new Map<string, Entry[]>();
    for (const e of list) (byB.get(e.bundle) ?? byB.set(e.bundle, []).get(e.bundle)!).push(e);
    for (const [bn, arr] of byB) {
      out += `\n**${bn}** [${arr[0].btype}]\n`;
      for (const e of arr) out += `- ${e.name} — ${e.desc} _( ${e.vers.length ? e.vers.join(", ") : "all versions"} )_\n`;
    }
  }
  return out;
}

function toJSON(entries: Entry[], apps: Map<string, AppInfo>) {
  const groups = groupByApp(entries);
  const data = groups.map(([key, list]) => {
    const a = apps.get(key);
    const byB = new Map<string, Entry[]>();
    for (const e of list) (byB.get(e.bundle) ?? byB.set(e.bundle, []).get(e.bundle)!).push(e);
    return {
      app: a?.label ?? key,
      package: key === UNIVERSAL ? null : key,
      patchers: [...byB.entries()].map(([bn, arr]) => ({
        patcher: bn,
        type: arr[0].btype,
        patches: arr.map((e) => ({ name: e.name, description: e.desc, versions: e.vers, options: e.opts, dependencies: e.deps, channel: e.ch })),
      })),
    };
  });
  return JSON.stringify(data, null, 2);
}

export default function ExportModal({ entries, apps, query, onClose, onCopy }: { entries: Entry[]; apps: Map<string, AppInfo>; query: string; onClose: () => void; onCopy: (text: string) => void }) {
  const [fmt, setFmt] = useState<"md" | "json">("md");
  const text = useMemo(() => (fmt === "md" ? toMarkdown(entries, apps, query) : toJSON(entries, apps)), [fmt, entries, apps, query]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onClose]);

  const tab = (active: boolean) =>
    `flex-1 px-3 py-2 rounded-md text-[12.5px] font-medium border touch-manipulation ${
      active ? "bg-accent text-accentink border-accent" : "text-muted border-line2 hover:text-ink hover:border-line3"
    }`;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[rgba(5,7,11,.7)] p-0 backdrop-blur-sm max-[760px]:items-end min-[761px]:items-center min-[761px]:p-5" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex max-h-[90vh] w-full flex-col rounded-t-xl border border-line2 bg-panel shadow-[0_30px_80px_-20px_#000] max-[760px]:border-b-0 min-[761px]:max-h-[82vh] min-[761px]:w-[min(680px,100%)] min-[761px]:rounded-xl2">
        <div className="flex items-center gap-2 border-b border-line px-3.5 py-2.5">
          <b className="min-w-0 flex-1 font-disp text-[13px] font-semibold leading-snug">Export current view ({entries.length} patches)</b>
          <button onClick={onClose} aria-label="Close export" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-faint touch-manipulation hover:bg-panel2 hover:text-ink">
            <X size={15} />
          </button>
        </div>
        <textarea
          readOnly
          spellCheck={false}
          value={text}
          className="m-3 min-h-[200px] flex-1 resize-none rounded-md border border-line2 bg-bg p-2.5 font-mono text-[11px] leading-relaxed text-muted max-[760px]:min-h-[38vh] min-[761px]:min-h-[260px]"
        />
        <div className="flex flex-col gap-1.5 px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] min-[761px]:flex-row min-[761px]:flex-wrap min-[761px]:justify-end min-[761px]:pb-3.5">
          <div className="flex gap-1.5 min-[761px]:contents">
            <button className={tab(fmt === "json")} onClick={() => setFmt("json")}>
              As JSON
            </button>
            <button className={tab(fmt === "md")} onClick={() => setFmt("md")}>
              As Markdown
            </button>
          </div>
          <button className="rounded-md border border-accent bg-accent px-3 py-2 text-[12.5px] font-semibold text-accentink touch-manipulation min-[761px]:flex-none" onClick={() => onCopy(text)}>
            Copy to clipboard
          </button>
        </div>
      </div>
    </div>
  );
}
