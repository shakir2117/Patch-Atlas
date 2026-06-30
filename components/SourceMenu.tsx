"use client";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BundleInfo } from "@/lib/types";
import { bundleFiles, bundleTreeUrl, repoLabel } from "@/lib/data";
import { Copy, ExternalLink, FileJson, FolderGit2, Github } from "./icons";

export interface MenuAnchor {
  bundle: string;
  info: BundleInfo | undefined;
  rect: DOMRect;
}

export default function SourceMenu({ anchor, onClose, onCopy }: { anchor: MenuAnchor; onClose: () => void; onCopy: (url: string, label: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const files = bundleFiles(anchor.info);
  const tree = bundleTreeUrl(anchor.info, anchor.bundle);
  const patchesRepo = anchor.info?.patchesRepo;

  const repoRow = (label: string, url: string, copyLabel: string) => (
    <div className={row}>
      <ExternalLink size={14} className="shrink-0 text-faint" />
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-medium text-muted">{label}</span>
        <span className="mt-0.5 block truncate font-mono text-[10.5px] text-faint">{repoLabel(url)}</span>
      </span>
      <a href={url} target="_blank" rel="noopener noreferrer" title={`Open ${label}`} className={actBtn}>
        <ExternalLink size={13} />
      </a>
      <button onClick={() => onCopy(url, copyLabel)} title={`Copy ${label} URL`} className={actBtn}>
        <Copy size={13} />
      </button>
    </div>
  );

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const mw = m.offsetWidth,
      mh = m.offsetHeight;
    const r = anchor.rect;
    let left = r.right - mw;
    let top = r.bottom + 6;
    if (left < 10) left = 10;
    if (left + mw > window.innerWidth - 10) left = Math.max(10, window.innerWidth - mw - 10);
    if (top + mh > window.innerHeight - 10) top = Math.max(10, r.top - mh - 6);
    setPos({ left, top });
  }, [anchor]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const t = setTimeout(() => document.addEventListener("click", close), 0);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", onClose, true);
    window.addEventListener("resize", onClose);
    return () => {
      clearTimeout(t);
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", onClose, true);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);

  const row = "flex items-center gap-2 px-2 py-[7px] rounded-lg hover:bg-panel2";
  const actBtn = "inline-flex items-center justify-center w-[30px] h-[30px] rounded-md text-faint border border-line2 bg-bg2 hover:text-accent hover:border-accentdim shrink-0";

  return (
    <div
      ref={ref}
      style={{ left: pos?.left, top: pos?.top, visibility: pos ? "visible" : "hidden" }}
      className="fixed z-[130] min-w-[248px] max-w-[340px] rounded-[11px] border border-line3 bg-panel p-1.5 shadow-[0_22px_55px_-14px_#000]"
    >
      <div className="flex items-center gap-2 px-[9px] pt-2 pb-[7px] text-[10.5px] font-semibold uppercase tracking-wide text-faint">
        <span className="text-accent shrink-0">
          <Github size={13} />
        </span>
        GitHub · {anchor.bundle}
      </div>

      {patchesRepo && repoRow("Original patches repo", patchesRepo, "Patches repo URL")}
      {patchesRepo && <div className="mb-1 border-b border-line" />}

      <div className={`${row} border-b border-line mb-1 pb-[9px]`}>
        <FolderGit2 size={14} className="shrink-0 text-faint" />
        <span className="flex-1 text-[12px] font-medium text-muted">Bundle mirror</span>
        <a href={tree} target="_blank" rel="noopener noreferrer" title="Open folder on GitHub" className={actBtn}>
          <Github size={13} />
        </a>
        <button onClick={() => onCopy(tree, "Folder URL")} title="Copy folder URL" className={actBtn}>
          <Copy size={13} />
        </button>
      </div>

      {files.length === 0 ? (
        <div className={row}>
          <span className="flex-1 text-[12px] text-faint">No published JSON files for this patcher</span>
        </div>
      ) : (
        files.map((f) => (
          <div key={f.file} className={row}>
            <FileJson size={13} className="shrink-0 text-faint" />
            <span className="min-w-0 flex-1 break-all font-mono text-[11.5px] leading-tight text-ink">
              {f.file}
              <small className="mt-0.5 block break-normal font-sans text-[10px] text-faint">{f.label}</small>
            </span>
            <a href={f.blob} target="_blank" rel="noopener noreferrer" title="Open on GitHub" className={actBtn}>
              <Github size={13} />
            </a>
            <button onClick={() => onCopy(f.raw, "Raw URL")} title="Copy raw .json URL" className={actBtn}>
              <Copy size={13} />
            </button>
          </div>
        ))
      )}
    </div>
  );
}
