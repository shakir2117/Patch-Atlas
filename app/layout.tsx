import type { Metadata, Viewport } from "next";
import PwaRegister from "@/components/PwaRegister";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  title: "Patch Radar — Live ReVanced & Morphe Patch Map",
  description:
    "Scan every patch across all ReVanced & Morphe community bundles. Search by app, patcher, or patch name — always loaded fresh from GitHub.",
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  applicationName: "Patch Radar",
  appleWebApp: {
    capable: true,
    title: "Patch Radar",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: "Patch Radar — Live ReVanced & Morphe Patch Map",
    description:
      "Scan every patch across all ReVanced & Morphe community bundles. Search by app, patcher, or patch name.",
    type: "website",
    siteName: "Patch Radar",
  },
  twitter: {
    card: "summary_large_image",
    title: "Patch Radar — Live ReVanced & Morphe Patch Map",
    description: "Scan every patch across all ReVanced & Morphe community bundles.",
  },
  icons: {
    icon: [{ url: "favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0e15",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="manifest.webmanifest" />
        <link rel="apple-touch-icon" href="apple-icon" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
