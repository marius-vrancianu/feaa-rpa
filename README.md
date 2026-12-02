# How “Robotic” is Robotic Process Automation?

Interactive guest lecture for the Master’s courses *Artificial Intelligence for Business* (Software Development & Business Information Systems) and *Digital Human Resources Management* (Strategic Human Resource Management in Europe) at **FEAA, Alexandru Ioan Cuza University of Iași**, by Marius Vrâncianu (Automatify AG).

**Live:** https://marius-vrancianu.github.io/feaa-rpa/

One responsive layout serves the lecturer on the classroom screen and students on laptops and phones.

| Route | Page |
| --- | --- |
| `/` | **The Lecture** — RPA IS / ISN’T primer, the reCAPTCHA gag, the converging 1983 → 2026 circuit timeline, agent swarm |
| `/team` | **Team & Delivery** — 5 roles ↔ 11-stage pipeline cross-highlighting + 2026 Agentic-shift lens |
| `/feasibility` | **Feasibility Matrix** — 10-criteria scorer with 4 live verdicts + 38-process explorer |
| `/resources` | **Platforms & Start** — RPA/APA landscape, setup guides, local LLMs, FAQ, reading |
| `/contact` | **Contact** — lecturer, Automatify AG, FEAA, QR code |

## Presenting

On `/`: **← / →** jump between sections and eras, **T** toggles RPA IS / ISN’T, **Esc** closes any modal. The **QR** button in the top bar shows a scannable link to the site, and **Back to top ↑** in the footer of every page returns to the top.

## Editing content each semester (no local tools needed)

All lecture content lives in `src/data/`. Open a file on GitHub, click the ✏️ pencil, edit, and **Commit changes** to `main` — the site redeploys automatically in about a minute (watch the **Actions** tab).

| File | What it holds |
| --- | --- |
| `timeline.json` | The 7 eras: years, titles, context, RPA and AI items (`t` = title, `d` = detail), `merged` flag, demos |
| `concepts.json` | RPA IS / ISN’T copy, the software-robot section, speech bubble and toast text |
| `team.json` | The 5 roles and 11 stages (`roles` = owners, `support` = dashed supporting roles, `agentic` = 2026 note) |
| `feasibility.json` | The 10 criteria and their flags, the 4 verdict texts, the preset scenarios |
| `processes.json` | The candidate processes, their departments and `suitability` (`classic` / `hybrid` / `agentic`) |
| `resources.json` | Vendors, Gartner strip, setup guides, local LLMs, FAQ, reading links |
| `site.json` | Lecturer and company details, site URL used by the QR code |

Tips:
- **Demos:** set `"videoUrl"` to a YouTube video id (the part after `watch?v=`) and `"start"` to the start time in seconds to show a **▶ Watch demo** card; use `null` for a **● Live in lecture** card that expands the `"hood"` text.
- **Era illustrations:** drop a one-colour SVG into `public/images/eras/` and list it in that era's `"art"` array in `timeline.json`, e.g. `{ "src": "images/eras/terminal-window.svg", "scale": 0.8 }` (`scale` is optional; `"width": 1.8` widens a wide illustration; `"shaded": true` treats a greyscale file as shading — white = full ink — as with the two hands in 2025; `"fill": 2.1` makes an illustration take all the space it has at that width÷height ratio). Illustrations show in the gap after the era, alternate left/right on desktop, and are recoloured to the theme ink automatically. The fade-in is set once by the `--art-reveal-*` variables in `src/styles/lecture.css`.
- In `resources.json`, text supports `**bold**` and `[link text](https://…)`.
- Presets in `feasibility.json` list 10 answers in criterion order: `1` = Yes, `0` = No.
- The verdict rules themselves are in `src/lib/feasibility.ts`.
- JSON is strict: keep the double quotes and commas. If a commit breaks the build, the Actions run fails and the previous version stays live.

## Images

- `public/images/marius-portrait.jpg` — portrait (rendered in B&W by CSS).
- `public/images/feaa-logo.png` — FEAA logo (shown on a white plate in both themes; if the file is ever missing a typographic “FEAA · UAIC Iași” badge appears instead).
- `src/assets/automatify-logo-ink.png` — Automatify logo (inverted automatically in dark mode).

## Local development

```bash
npm ci
npm run dev       # http://localhost:5173/feaa-rpa/
npm run build     # type-check + production build into dist/ (+ 404.html copy)
npm run preview
```

Stack: Vite + React + TypeScript, React Router, `qrcode-generator` (QR rendered locally as SVG), self-hosted IBM Plex Mono via `@fontsource`. No backend, no API keys, no third-party runtime requests except the YouTube embed when a video is opened.

## Deployment

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to `main` (and via **Run workflow**). One-time setup: **Settings → Pages → Source: GitHub Actions**.

The site lives under `/feaa-rpa/` (`base` in `vite.config.ts`, router `basename` in `src/main.tsx`). The build copies `index.html` to `404.html` so deep links such as `/feaa-rpa/feasibility` survive a hard refresh.
