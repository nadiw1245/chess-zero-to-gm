<div align="center">

<img src="public/favicon.svg" alt="Grandmaster Path Crest" width="72" height="72" />

# Grandmaster Path

**From Your Very First Move to 2600+ Grandmaster Thinking — Free, Interactive, Open-Source.**

[![CI](https://github.com/nadiw1245/chess-zero-to-gm/actions/workflows/ci.yml/badge.svg)](https://github.com/nadiw1245/chess-zero-to-gm/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-285943.svg)](LICENSE)
[![Lessons Validated](https://img.shields.io/badge/Lessons-36%20Validated%20(0%E2%86%922600%20GM)-b6842d.svg)](scripts/validateCurriculum.ts)
[![React 19](https://img.shields.io/badge/React-19-1c1917.svg)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-2c6485.svg)](tsconfig.app.json)
[![Vite 8](https://img.shields.io/badge/Vite-8-285943.svg)](vite.config.ts)

<br />

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/nadiw1245/chess-zero-to-gm)

[Explore Curriculum](#7-tier-curriculum-0--2600-gm) · [Features](#why-grandmaster-path) · [Architecture](#architecture) · [Local Setup](#quick-start) · [Contributing](CONTRIBUTING.md)

</div>

---

## Visual Showcase

### Interactive Pattern Simulator & Live Evaluation Bar
*Step through every Grandmaster motif with auto-play simulation, color-coded SVG coaching arrows, square highlights, clickable move chips, and a live vertical `EvalBar`.*

<p align="center">
  <img src="docs/screenshots/studio-simulation.png" alt="Grandmaster Path Learning Studio showing Greek Gift Sacrifice with coaching arrows and live EvalBar" width="100%" />
</p>

<details>
<summary><strong>See more screenshots — Curriculum Roadmap & Dark Mahogany AI Simulator with Vision Heatmap</strong></summary>

<br />

#### Editorial 7-Tier Curriculum Roadmap (Light Parchment)
<p align="center">
  <img src="docs/screenshots/curriculum-light.png" alt="Grandmaster Path 7-Tier Curriculum Roadmap with Mastery Elo tracker and instant search" width="100%" />
</p>

#### Free Chess Simulator, Vision Heatmap & Coach Best Move Arrow (Dark Mahogany + Emerald Board)
<p align="center">
  <img src="docs/screenshots/simulator-dark-heatmap.png" alt="Grandmaster Path Free Simulator in Dark Mahogany theme showing Board Vision Heatmap and gold Coach Best Move arrow" width="100%" />
</p>

</details>

---

## Why Grandmaster Path?

Most chess websites either throw beginners into overwhelming games or bury timeless patterns behind paywalls. **Grandmaster Path** teaches chess from **absolute zero to Grandmaster endgames** on a tactile simulation board — completely client-side, zero sign-up friction, and programmatically verified against strict FIDE chess rules.

| Pillar | What You Get |
| --- | --- |
| **36 Validated Lessons** | 7 structured tiers from `0 Elo` (board geometry, En Passant, castling) to `2600+ GM` (Lucena Bridge, Philidor Defense, Zugzwang, 3-vs-3 breakthrough). |
| **Watch & Simulate Mode** | Auto-play (`0.75×`, `1×`, `1.5×`), manual stepping (`←` / `→`), clickable pattern strip, color-coded SVG arrows, and square labels. |
| **Guided Practice Drills** | Click-to-move and pointer drag-and-drop with automatic opponent replies, audio cues, and a 2-level progressive hint system (*Highlight Piece* → *Show Arrow*). |
| **Board Vision Heatmap** | Toggle live per-square attacker counts (`W/B`) and control shading so beginners immediately *see* undefended pieces and contested squares. |
| **Live Engine EvalBar & AI Sparring** | Built-in alpha-beta minimax engine with piece-square tables (`Beginner 400`, `Club 1100`, `Master 1700`), vertical evaluation bar, and on-demand **Best Move** coaching arrows. |
| **Shareable Deep Links & Export** | Share exact lessons via URL hash (`#lesson=l22-greek-gift`, `#simulator`), search all 36 patterns live, load custom FENs, and copy FEN / PGN in one click. |
| **Editorial Craft** | Custom Staunton SVG pieces, synthesized Web Audio wooden taps, Light Parchment & Dark Mahogany themes, and 3 tournament board palettes (`Walnut`, `Emerald`, `Slate`). |

---

## 7-Tier Curriculum (0 → 2600+ GM)

Every lesson's starting FEN, simulation sequence, practice position, expected player moves, and opponent replies are automatically validated in CI via [`scripts/validateCurriculum.ts`](scripts/validateCurriculum.ts).

| Tier | Rating Band | Lessons | Core Patterns Mastered |
| --- | --- | --- | --- |
| **Tier 0 · From Scratch** | `0 – 400 Elo` | 01 – 05 | 64-square center control, Rook & Bishop lines, Queen & Knight's leap, Pawns / En Passant / Promotion, King safety & Castling |
| **Tier 1 · Essential Checkmates** | `400 – 800 Elo` | 06 – 10 | Scholar's Mate & refutation, Back-Rank mate, Two-Rook Ladder, King & Queen Box mate, recognizing & avoiding Stalemate |
| **Tier 2 · Tactical Motifs** | `800 – 1200 Elo` | 11 – 15 | Royal Knight Fork, Absolute & Relative Pins, X-Ray Skewer, Discovered Attack & Double Check, Deflection & Removing the Defender |
| **Tier 3 · Openings & Systems** | `1200 – 1500 Elo` | 16 – 20 | Golden Opening Principles, Italian Game & `f7`, Queen's Gambit, Sicilian Defense, London System Pyramid |
| **Tier 4 · Attacking Patterns** | `1500 – 1800 Elo` | 21 – 25 | Smothered Mate (Philidor's Legacy), Greek Gift Sacrifice (`Bxh7+`), Anastasia's Mate, Decoy & Clearance Sacrifice, Zwischenzug |
| **Tier 5 · Positional Strategy** | `1800 – 2200 Elo` | 26 – 30 | Dominant Knight Outposts, Open Files & Pigs on the 7th, Weak Color Complexes, Minority Attack, Prophylaxis |
| **Tier 6 · Grandmaster Endgames** | `2200 – 2600+ GM` | 31 – 36 | Direct Opposition & Key Squares, Rule of the Square, Lucena Bridge, Philidor 3rd-Rank Defense, Zugzwang, 3-vs-3 Pawn Breakthrough |

---

## Architecture

```mermaid
flowchart LR
  subgraph UI["React 19 + Vanilla CSS Atelier UI"]
    App["App.tsx<br/>Hash Deep-Links & LocalStorage"]
    Curr["CurriculumView<br/>Search, Tiers & Elo Tracker"]
    Studio["LessonStudio<br/>Watch · Practice · Explore"]
    Sim["SandboxSimulator<br/>AI Sparring · Presets · FEN/PGN"]
    Board["ChessBoard + EvalBar<br/>Click/Drag · SVG Arrows · Heatmap"]
  end

  subgraph Core["Zero-Backend Chess Core"]
    Data["7 Tier Curriculum Modules<br/>36 Validated Lessons"]
    Engine["chessEngine.ts<br/>Minimax α-β · PST · Eval · Heatmap"]
    Rules["chess.js v1.4<br/>Strict FIDE Legality"]
    Audio["sound.ts<br/>Web Audio Synthesizer"]
  end

  App --> Curr
  App --> Studio
  App --> Sim
  Studio --> Board
  Sim --> Board
  Curr --> Data
  Studio --> Data
  Board --> Engine
  Sim --> Engine
  Engine --> Rules
  Studio --> Audio
  Sim --> Audio
```

### Project Layout

```text
chess-zero-to-gm/
├── .github/
│   ├── workflows/ci.yml           # Automated lint, typecheck, curriculum validator, tests & build
│   ├── ISSUE_TEMPLATE/            # Bug report & New Chess Lesson templates
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/screenshots/              # Real live application screenshots
├── public/                        # Custom knight SVG favicon, PWA manifest, robots.txt, OG preview
├── scripts/
│   └── validateCurriculum.ts      # Strict FEN, SAN, arrow & hint coordinate validator
├── src/
│   ├── components/                # ChessBoard, ChessPieces, EvalBar, LessonStudio, SandboxSimulator, CurriculumView, Header, ErrorBoundary
│   ├── data/tiers/                # 7 modular tier files (36 lessons)
│   ├── types/chess.ts             # Domain TypeScript contracts
│   ├── utils/                     # chessEngine.ts (AI, eval, heatmap) & sound.ts (Web Audio)
│   ├── App.tsx                    # Hash routing, dynamic titles & persistent progress
│   └── index.css                  # Editorial Vanilla CSS design system (light/dark + 3 board themes)
├── tests/                         # Node native unit test suite (curriculum & chess engine)
└── vercel.json                    # Production security headers, immutable caching & SPA rewrites
```

---

## Quick Start

**Requirements:** Node.js `>= 22` (see [`.nvmrc`](.nvmrc))

```bash
git clone https://github.com/nadiw1245/chess-zero-to-gm.git
cd chess-zero-to-gm
npm ci
npm run dev
```

### Quality Gate & Verification Commands

| Command | Description |
| --- | --- |
| `npm run check` | Runs the complete CI quality gate (`lint` → `typecheck` → `validate:curriculum` → `test` → `build`) |
| `npm run lint` | Runs `oxlint` (enforces 0 errors and 0 warnings) |
| `npm run typecheck` | Strict TypeScript type checking (`tsc -b`) |
| `npm run validate:curriculum` | Validates all 36 lessons' FENs, SAN moves, replies, arrows, and highlights against `chess.js` |
| `npm run test` | Runs unit tests for `chessEngine` and curriculum invariants via Node 22 native test runner |
| `npm run build` | Builds the production Vite bundle into `dist/` |

### Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `←` / `→` | Step backward / forward through simulation moves in Learning Studio |
| `F` | Flip board orientation (White / Black perspective) |

---

## Deploy to Vercel

[`vercel.json`](vercel.json) is preconfigured for zero-config Vite SPA deployment with production security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and immutable static asset caching.

- **One-Click Import:** [Import `nadiw1245/chess-zero-to-gm` into Vercel](https://vercel.com/new/import?s=https://github.com/nadiw1245/chess-zero-to-gm)
- **Vercel CLI:**
  ```bash
  npx vercel --prod
  ```

---

## Contributing & License

Contributions — especially new chess lessons, tactical drills, and endgame studies — are warmly welcome! Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) before opening a PR.

Licensed under the [MIT License](LICENSE).
