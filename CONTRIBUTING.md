# Contributing to Patch Radar

Thanks for your interest in helping improve Patch Radar. This guide covers how to run the project locally, build it, deploy your own fork, and submit changes.

For what Patch Radar is and how to use the live site, see the [README](README.md).

---

## Table of contents

- [Prerequisites](#prerequisites)
- [Local development](#local-development)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Deploy](#deploy)
- [Submitting changes](#submitting-changes)
- [Data source configuration](#data-source-configuration)

---

## Prerequisites

- **Node.js** 18 or newer
- **npm** (comes with Node)
- Internet access on first load (live fetch from GitHub)

---

## Local development

```bash
git clone https://github.com/shakirchoudhary/patch-radar.git
cd patch-radar
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The first load fetches ~120 bundles from GitHub and may take a few seconds.

---

## Scripts

| Command | What it does |
|:---|:---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Type-check + static export → `./out` |
| `npm run build:pages` | Build with GitHub Pages `basePath` / `assetPrefix` |
| `npm run lint` | Run ESLint |

---

## Project structure

```
patch-radar/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Metadata, fonts, favicon
│   ├── page.tsx            # Entry → Explorer
│   └── globals.css         # Theme tokens, card hover FX
├── components/
│   ├── Explorer.tsx        # Search, filters, views, live fetch
│   ├── Cards.tsx           # App / patcher cards, flat rows
│   ├── SourceMenu.tsx      # Per-patcher GitHub popover
│   ├── ExportModal.tsx     # Markdown / JSON export
│   └── icons.tsx           # Lucide icons + GitHub helpers
├── lib/
│   ├── fetcher.ts          # Live loader + normalization pipeline
│   ├── data.ts             # Aliases, colors, GitHub URL builders
│   └── types.ts            # Shared TypeScript types
├── public/                 # favicon.svg, .nojekyll
└── .github/workflows/      # GitHub Pages CI
```

---

## Submitting changes

Issues and pull requests are welcome.

1. Fork the repo
2. Create a branch (`feat/my-feature`)
3. Make your changes and run `npm run lint` / `npm run build` if you touched code
4. Commit with a clear message
5. Open a PR — describe what changed and why

For larger changes, open an issue first so we can align on approach.

---

## Data source configuration

Patch metadata is read from [Jman-Github/ReVanced-Patch-Bundles](https://github.com/Jman-Github/ReVanced-Patch-Bundles) (`bundles` branch). To point at a different fork, edit `REPO_*` in [`lib/data.ts`](lib/data.ts) and `REPO_RAW` in [`lib/fetcher.ts`](lib/fetcher.ts).
