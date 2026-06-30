import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0b0e15",
        bg2: "#0f131d",
        panel: "#141a26",
        panel2: "#1a2230",
        panelhi: "#202a3b",
        line: "#222b3d",
        line2: "#2f3a52",
        line3: "#3a4763",
        ink: "#e9ecf5",
        muted: "#98a2bd",
        faint: "#616c88",
        faintest: "#454f6b",
        accent: "#54d3ff",
        accentdim: "#2a4a5c",
        accentink: "#06212c",
        rev: "#10dd83",
        mor: "#b388ff",
        leg: "#ffb259",
        oth: "#7c89a8",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        disp: ["var(--font-disp)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl2: "14px",
      },
      keyframes: {
        spin360: { to: { transform: "rotate(360deg)" } },
        pulsefade: { "0%,100%": { opacity: "0.3" }, "50%": { opacity: "0.7" } },
        toastin: { from: { opacity: "0", transform: "translate(-50%, 14px)" }, to: { opacity: "1", transform: "translate(-50%, 0)" } },
      },
      animation: {
        spin360: "spin360 1s linear infinite",
        pulsefade: "pulsefade 1.4s ease-in-out infinite",
        toastin: "toastin .25s ease",
      },
    },
  },
  plugins: [],
};

export default config;
