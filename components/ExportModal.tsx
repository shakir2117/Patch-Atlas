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
  let out = `# Patch Radar export\n\n${entries.length} patch entries · ${groups.length} apps\n`;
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

  const tab = (active: boolean) => `px-4 py-2 rounded-lg text-[12.5px] font-medium border ${active ? "bg-accent text-accentink border-accent" : "text-muted border-line2 hover:text-ink hover:border-line3"}`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(5,7,11,.7)] p-5 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex max-h-[82vh] w-[min(680px,100%)] flex-col rounded-xl2 border border-line2 bg-panel shadow-[0_30px_80px_-20px_#000]">
        <div className="flex items-center gap-2 border-b border-line px-[18px] py-[15px]">
          <b className="flex-1 font-disp text-sm font-semibold">Export current view ({entries.length} patches)</b>
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-md text-faint hover:bg-panel2 hover:text-ink">
            <X size={15} />
          </button>
        </div>
        <textarea
          readOnly
          spellCheck={false}
          value={text}
          className="m-[18px] min-h-[280px] flex-1 resize-none rounded-lg border border-line2 bg-bg p-3 font-mono text-[11.5px] leading-relaxed text-muted"
        />
        <div className="flex flex-wrap justify-end gap-[9px] px-[18px] pb-4">
          <button className={tab(fmt === "json")} onClick={() => setFmt("json")}>
            As JSON
          </button>
          <button className={tab(fmt === "md")} onClick={() => setFmt("md")}>
            As Markdown
          </button>
          <button className="rounded-lg border border-accent bg-accent px-4 py-2 text-[12.5px] font-semibold text-accentink" onClick={() => onCopy(text)}>
            Copy to clipboard
          </button>
        </div>
      </div>
    </div>
  );
}
