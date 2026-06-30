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
        <circle cx="16" cy="16" r="10" stroke="#54d3ff" strokeWidth="1.2" opacity="0.35" />
        <circle cx="16" cy="16" r="6.5" stroke="#54d3ff" strokeWidth="1.2" opacity="0.55" />
        <path d="M16 16 L16 6" stroke="#54d3ff" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="16" cy="16" r="2" fill="#54d3ff" />
      </svg>
    </div>
  );
}
