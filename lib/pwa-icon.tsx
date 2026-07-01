export function pwaIconMarkup(size: number) {
  const pad = Math.round(size * 0.18);
  const inner = size - pad * 2;
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#11161f",
        borderRadius: Math.round(size * 0.22),
        border: `${Math.max(2, Math.round(size * 0.012))}px solid #2a3650`,
      }}
    >
      <svg width={inner} height={inner} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="9" stroke="#54d3ff" strokeWidth="1.2" opacity="0.4" />
        <path d="M7 16h18M16 7v18" stroke="#54d3ff" strokeWidth="0.9" opacity="0.35" />
        <path d="M10 11l12 10M22 11L10 21" stroke="#54d3ff" strokeWidth="0.7" opacity="0.25" />
        <circle cx="16" cy="16" r="2.2" fill="#54d3ff" />
      </svg>
    </div>
  );
}
