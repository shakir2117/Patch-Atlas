import React from "react";
import { Map, type LucideIcon, type LucideProps } from "lucide-react";

export {
  AlertCircle,
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronsDown,
  ChevronsUp,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  FolderGit2,
  GitBranch,
  Info,
  Link2,
  Loader2,
  Plus,
  Map,
  RefreshCw,
  ScanSearch,
  Search,
  Settings,
  X,
} from "lucide-react";

export function Github({ size = 24, className = "", strokeWidth = 2, ...props }: LucideProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
      {...props}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export const TYPE_COLOR: Record<string, string> = {
  ReVanced: "#10dd83",
  Morphe: "#b388ff",
  Legacy: "#ffb259",
  Other: "#7c89a8",
};

const iconBtn =
  "inline-flex items-center justify-center rounded-lg border border-line2 bg-panel text-faint transition-colors hover:border-line3 hover:bg-panel2 hover:text-ink";

export function GitHubIconBtn({
  href,
  title,
  className = "",
  children,
}: {
  href: string;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={title}
      aria-label={title}
      className={`${iconBtn} h-8 w-8 ${className}`}
    >
      {children}
    </a>
  );
}

export function GitHubLink({
  href,
  children,
  className = "",
  iconSize = 14,
  icon: Icon = Github,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  iconSize?: number;
  icon?: LucideIcon | typeof Github;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 no-underline transition-colors hover:text-accent ${className}`}
    >
      <Icon size={iconSize} className="shrink-0 opacity-80" />
      <span>{children}</span>
    </a>
  );
}

export function Logo({ size = 34, className = "" }: { size?: number; className?: string }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-[10px] border border-[#2a3650] bg-[#11161f] ${className}`}
      style={{ width: size, height: size }}
    >
      <Map size={Math.round(size * 0.52)} className="text-accent" strokeWidth={1.6} />
    </div>
  );
}
