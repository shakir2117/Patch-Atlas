import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/seo";

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(145deg, #0b0e15 0%, #111827 45%, #0f1724 100%)",
          color: "#e8edf5",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              border: "2px solid #2a3650",
              background: "#11161f",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="40" height="40" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="9" stroke="#54d3ff" strokeWidth="1.2" opacity="0.4" />
              <path d="M7 16h18M16 7v18" stroke="#54d3ff" strokeWidth="0.9" opacity="0.35" />
              <circle cx="16" cy="16" r="2.2" fill="#54d3ff" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: "-0.03em" }}>{SITE_NAME}</div>
            <div style={{ fontSize: 22, color: "#54d3ff", fontWeight: 500 }}>{SITE_TAGLINE}</div>
          </div>
        </div>
        <div style={{ fontSize: 26, lineHeight: 1.45, color: "#9aa8be", maxWidth: 900 }}>{SITE_DESCRIPTION}</div>
        <div style={{ display: "flex", gap: 16, fontSize: 18, color: "#6f7f99" }}>
          <span>3,400+ patches</span>
          <span>·</span>
          <span>390+ apps</span>
          <span>·</span>
          <span>115+ patchers</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
