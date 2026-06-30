<p align="center">
  <img src="public/favicon.svg" width="72" height="72" alt="Patch Radar" />
</p>

<h1 align="center">Patch Radar</h1>

<p align="center">
  <strong>Live map of every ReVanced &amp; Morphe patch across community bundles.</strong>
</p>

<p align="center">
  Scan 3,400+ patches · 390+ apps · 115+ patchers — always fetched fresh from GitHub.
</p>

<p align="center">
  <a href="https://patch-radar.vercel.app"><img src="https://img.shields.io/badge/demo-live-54d3ff?style=for-the-badge&logo=vercel&logoColor=white" alt="Live demo" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-10dd83?style=for-the-badge" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://patch-radar.vercel.app">Website</a>
  ·
  <a href="https://github.com/Jman-Github/ReVanced-Patch-Bundles">Data source</a>
  ·
  <a href="https://github.com/shakirchoudhary/patch-radar/issues">Report issue</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css&logoColor=white" alt="Tailwind" />
</p>

---

## Table of contents

- [Why Patch Radar](#why-patch-radar)
- [At a glance](#at-a-glance)
- [Features](#features)
- [How it works](#how-it-works)
- [Data source](#data-source)
- [Contributing](#contributing)
- [License](#license)

---

## Why Patch Radar

Community patch bundles live in [ReVanced-Patch-Bundles](https://github.com/Jman-Github/ReVanced-Patch-Bundles) — hundreds of JSON files across dozens of patchers. Finding *which patch exists for which app, from whom, on which channel* is painful.

**Patch Radar** is a read-only explorer that:

- Loads **live data** from GitHub on every visit (no stale snapshot)
- Keys apps by real Android **`packageName`** (never splits YouTube vs `com.google.android.youtube`)
- Keeps **universal patches** that other tools silently drop
- Links every patcher straight to its **source JSON on GitHub**

It fixes the data bugs in the upstream [patch-explorer](https://gitlab.com/Paresh-Maheshwari/patch-explorer) and adds an app-first UI, GitHub source menus, and export.

Use the **[live site](https://patch-radar.vercel.app)** — no install required.

---

## At a glance

| | |
|---|---|
| **Patch entries** | 3,423 |
| **Distinct apps** | 392 (by `packageName`) |
| **Patch bundles / patchers** | 116 |
| **Universal patches** | 165 (kept, not dropped) |
| **Data refresh** | Live fetch on every page load |
| **Bundle source** | [`Jman-Github/ReVanced-Patch-Bundles`](https://github.com/Jman-Github/ReVanced-Patch-Bundles) · `bundles` branch |

---

## Features

| | Feature | Description |
|:---:|:---|:---|
| 📡 | **Live radar scan** | Fetches `bundle-sources.json` + every bundle's patch JSON from GitHub with a progress indicator |
| 📱 | **By app** | Expand any app → patches grouped by patcher, with version targets & options |
| 🧩 | **By patcher** | Browse each bundle's full patch list across all compatible apps |
| 📋 | **All patches** | Flat, sortable, paginated list for power users |
| 🔍 | **Search & filters** | Type (ReVanced / Morphe / Legacy), channel (stable / dev), universal-only, has-options |
| 🔗 | **GitHub source links** | Open bundle folders, blob views, or copy raw `raw.githubusercontent.com` URLs |
| 📤 | **Export** | Current filtered view as Markdown or JSON |
| 🎨 | **Brand colors** | App tiles use real `appIconColor` from bundle data when available |

### Data integrity (vs upstream tools)

| Upstream bug | Patch Radar fix |
|:---|:---|
| `compatiblePackages` parsed as an object | Parsed as the real **array** schema |
| Universal patches (`null` packages) dropped | **165** universal patches surfaced as a first-class app |
| Same app under package id *and* display name | One identity per app — keyed by `packageName` |
| Case-sensitive paths ignored (`pawiX25`) | Exact-case slugs preserved; empty duplicates discarded |
| Stable + dev channels double-counted | Merged and de-duplicated per patch |

---

## How it works

```mermaid
flowchart LR
  A[Page load] --> B[bundle-sources.json]
  B --> C[Discover ~120 bundles]
  C --> D[Fetch patch list JSONs]
  D --> E[Normalize & de-dupe]
  E --> F[In-memory catalog]
  F --> G[Search · Filter · Export]

  subgraph sources [GitHub — ReVanced-Patch-Bundles]
    B
    D
  end
```

1. **Discover** — read `bundle-sources.json`, resolve exact-case bundle slugs  
2. **Fetch** — parallel batch download of each patcher's `*-patches-list.json` (stable + dev)  
3. **Normalize** — parse `compatiblePackages` arrays, apply Pepper/deals aliases, merge channels  
4. **Render** — instant client-side search, filters, and three browse modes  

No backend. No database. Static site + runtime fetch from `raw.githubusercontent.com`.

---

## Data source

All patch metadata comes from the community aggregator:

**[Jman-Github/ReVanced-Patch-Bundles](https://github.com/Jman-Github/ReVanced-Patch-Bundles)** · branch `bundles` · folder `patch-bundles/`

Patch Radar is a **read-only index**. Patches belong to their respective authors.

---

## Contributing

Want to fix a bug, improve the UI, or run Patch Radar locally? See **[CONTRIBUTING.md](CONTRIBUTING.md)** for setup, build, deploy, and pull request guidelines.

---

## License

[MIT](LICENSE) © [Shakir Choudhary](https://github.com/shakirchoudhary)

---

<p align="center">
  <sub>Built for the ReVanced &amp; Morphe community · Not affiliated with ReVanced or any patch author</sub>
</p>
