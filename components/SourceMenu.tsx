"use client";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BundleInfo } from "@/lib/types";
import { bundleFiles, bundleTreeUrl, repoLabel } from "@/lib/data";
import { Copy, ExternalLink, FileJson, FolderGit2, Github, X } from "./icons";

export interface MenuAnchor {
  bundle: string;
  info: BundleInfo | undefined;
  rect: DOMRect;
}

export default function SourceMenu({ anchor, onClose, onCopy }: { anchor: MenuAnchor; onClose: () => void; onCopy: (url: string, label: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const files = bundleFiles(anchor.info);
  const tree = bundleTreeUrl(anchor.info, anchor.bundle);
  const patchesRepo = anchor.info?.patchesRepo;

  const row = "flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-panel2";
  const actBtn =
    "inline-flex items-center justify-center w-8 h-8 rounded-md text-faint border border-line2 bg-bg2 hover:text-accent hover:border-accentdim shrink-0 touch-manipulation";

  const repoRow = (label: string, url: string, copyLabel: string) => (
    <div className={row}>
      <ExternalLink size={13} className="shrink-0 text-faint" />
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-medium text-muted">{label}</span>
        <span className="mt-px block truncate font-mono text-[10px] text-faint">{repoLabel(url)}</span>
      </span>
      <a href={url} target="_blank" rel="noopener noreferrer" title={`Open ${label}`} className={actBtn}>
        <ExternalLink size={13} />
      </a>
      <button onClick={() => onCopy(url, copyLabel)} title={`Copy ${label} URL`} className={actBtn}>
        <Copy size={13} />
      </button>
    </div>
  );

  useEffect(() => {
    const sync = () => setIsMobile(window.matchMedia("(max-width: 760px)").matches);
    sync();
    const mq = window.matchMedia("(max-width: 760px)");
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useLayoutEffect(() => {
    if (isMobile) {
      setPos(null);
      return;
    }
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
  }, [anchor, isMobile]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const t = setTimeout(() => document.addEventListener("click", close), 0);
    document.addEventListener("keydown", key);
    if (!isMobile) {
      window.addEventListener("scroll", onClose, true);
      window.addEventListener("resize", onClose);
    }
    return () => {
      clearTimeout(t);
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", onClose, true);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose, isMobile]);

  const menuBody = (
    <>
      <div className="flex items-center gap-1.5 px-2 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wide text-faint">
        <span className="text-accent shrink-0">
          <Github size={12} />
        </span>
        <span className="min-w-0 flex-1 truncate">GitHub · {anchor.bundle}</span>
        {isMobile && (
          <button onClick={onClose} aria-label="Close sources" className="inline-flex h-8 w-8 items-center justify-center rounded-md text-faint touch-manipulation hover:bg-panel2 hover:text-ink">
            <X size={14} />
          </button>
        )}
      </div>

      {patchesRepo && repoRow("Original patches repo", patchesRepo, "Patches repo URL")}
      {patchesRepo && <div className="mb-1 border-b border-line" />}

      <div className={`${row} border-b border-line mb-1 pb-1.5`}>
        <FolderGit2 size={13} className="shrink-0 text-faint" />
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
            <FileJson size={12} className="shrink-0 text-faint" />
            <span className="min-w-0 flex-1 break-all font-mono text-[11px] leading-tight text-ink">
              {f.file}
              <small className="mt-px block break-normal font-sans text-[9.5px] text-faint">{f.label}</small>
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
    </>
  );

  if (isMobile) {
    return (
      <div className="fixed inset-0 z-[130] flex items-end bg-[rgba(5,7,11,.55)] backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div
          ref={ref}
          className="max-h-[78vh] w-full overflow-y-auto rounded-t-2xl border border-line3 border-b-0 bg-panel p-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-18px_50px_-20px_#000]"
        >
          <div className="mx-auto mb-2 mt-1 h-1 w-10 rounded-full bg-line3" />
          {menuBody}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      style={{ left: pos?.left, top: pos?.top, visibility: pos ? "visible" : "hidden" }}
      className="fixed z-[130] min-w-[248px] max-w-[340px] rounded-[11px] border border-line3 bg-panel p-1.5 shadow-[0_22px_55px_-14px_#000]"
    >
      {menuBody}
    </div>
  );
}
