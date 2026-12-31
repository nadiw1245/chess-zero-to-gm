<div align="center">

<img src="public/favicon.svg" alt="Grandmaster Path Crest" width="72" height="72" />

# Grandmaster Path

**Zero-Knowledge 3D Chess Academy — Meet Every Character in 3D, Master the Rules, and Climb to 2600+ Grandmaster.**

[![Quality Gate](https://img.shields.io/badge/Quality%20Gate-Lint%20%C2%B7%20Tests%20%C2%B7%2036%20Lessons-285943.svg)](.github/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-285943.svg)](LICENSE)
[![3D Engine](https://img.shields.io/badge/3D%20Models-Three.js%20Staunton-b6842d.svg)](src/utils/piece3DGeometry.ts)
[![Lessons Validated](https://img.shields.io/badge/Curriculum-6%20Pieces%20%2B%2036%20Lessons-285943.svg)](scripts/validateCurriculum.ts)
[![React 19](https://img.shields.io/badge/React-19-1c1917.svg)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-2c6485.svg)](tsconfig.app.json)

<br />

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/nadiw1245/chess-zero-to-gm)

[3D Piece Academy](#zero-knowledge-3d-piece-academy) · [Curriculum](#7-tier-curriculum-0--2600-gm) · [Architecture](#architecture) · [Local Setup](#quick-start) · [Contributing](CONTRIBUTING.md)

</div>

---

## Visual Showcase

### Sculpted Playable 3D Chessboard (Three.js + Live EvalBar)
*Toggle any lesson, practice drill, or AI game between **2D Classic** and **3D Sculpted Staunton** — complete with cast shadows, brass-trimmed wooden frame, camera presets (`3D Angle`, `Top View`, `Showcase`), parabolic Knight jump animations, and 3D coaching arrows.*

<p align="center">
  <img src="docs/screenshots/board-3d-greek-gift.png" alt="Grandmaster Path playable 3D WebGL chessboard showing Greek Gift Sacrifice with Staunton pieces and EvalBar" width="100%" />
</p>

### Zero-Knowledge 3D Piece Academy (Learn Every Character One by One)
*Never played chess before? Orbit every sculpted 3D chess piece 360°, switch materials (`Ivory`, `Obsidian`, `Gold`, `Emerald`), read its qualities and official rules, test it in the live **Move Playground**, and pass its **Playable Trial**.*

<p align="center">
  <img src="docs/screenshots/pieces-3d-studio.png" alt="Grandmaster Path 3D Piece Academy showing sculpted gold Knight turntable, qualities, and playable board" width="100%" />
</p>

<details>
<summary><strong>See more screenshots — 2D Pattern Studio, Curriculum Roadmap & Dark Mahogany Vision Heatmap</strong></summary>

<br />

#### 2D Learning Studio with SVG Coaching Arrows & EvalBar
<p align="center">
  <img src="docs/screenshots/studio-simulation.png" alt="Grandmaster Path 2D Learning Studio with color-coded SVG coaching arrows and live EvalBar" width="100%" />
</p>

#### Editorial 7-Tier Curriculum Roadmap (Light Parchment)
<p align="center">
  <img src="docs/screenshots/curriculum-light.png" alt="Grandmaster Path 7-Tier Curriculum Roadmap with Mastery Elo tracker and instant search" width="100%" />
</p>

#### Free Chess Simulator, Vision Heatmap & Coach Best Move Arrow (Dark Mahogany)
<p align="center">
  <img src="docs/screenshots/simulator-dark-heatmap.png" alt="Grandmaster Path Free Simulator in Dark Mahogany theme showing Board Vision Heatmap and gold Coach Best Move arrow" width="100%" />
</p>

</details>

---

## Zero-Knowledge 3D Piece Academy

Before jumping into tactics, total beginners can explore all **6 chess characters** in order (**Pawn → Rook → Knight → Bishop → Queen → King**):

- **Sculpted 3D Turntable Studio (`Piece3DViewer`)** — Procedural Three.js Staunton models (`LatheGeometry` stems, Rook battlements, beveled `ExtrudeGeometry` Knight horse profile, Queen coronet pearls, King Royal Cross) with 360° drag orbit, auto-spin, and 4 studio finishes (`Ivory`, `Obsidian`, `Gold`, `Emerald`).
- **Piece Qualities & Comparison Matrix** — Numeric ratings for *Mobility*, *Attack Power*, *Defense & Shelter*, and *Endgame Strength*, plus Strengths, Weaknesses, and a 10-column sortable character comparison table.
- **Playable Move Playground & Character Trials** — Click/drag each piece freely to see its legal squares (including the Knight leaping over blocked pawns!), then pass its guided 2-step trial (En Passant/Promotion, File & Rank Sweep, Royal Fork, Diagonal Snipe, Straight + Diagonal Combo, Castling + Escape Check).
- **Complete Chess Rules Handbook** — 6 visual chapters covering setup (*White on the Right*), turns & point values (`1 · 3 · 3 · 5 · 9 · ∞`), Check/Checkmate & **C-B-R**, the 3 special moves, the 5 draw rules, and a SAN Notation Cheat Sheet.

---

## Key Platform Features

| Pillar | What You Get |
| --- | --- |
| **Live 2D / 3D Playable Board** | Instant `2D \| 3D` switch inside Learning Studio, Free Simulator, and Piece Academy with persistent preference. |
| **36 Validated Lessons** | 7 structured tiers from `0 Elo` to `2600+ GM` verified programmatically in CI against `chess.js`. |
| **Watch & Simulate Mode** | Auto-play (`0.75×`, `1×`, `1.5×`), keyboard stepping (`←` / `→`), clickable move chips, and SVG/3D coaching arrows. |
| **Board Vision Heatmap** | Toggle live per-square attacker counts (`W/B`) and control shading to see undefended and contested squares instantly. |
| **EvalBar & Coach AI** | Built-in alpha-beta minimax engine (`Beginner 400`, `Club 1100`, `Master 1700`), live vertical `EvalBar`, and gold **Best Move** hints. |
| **Deep Links & Export** | Share `#piece=n`, `#lesson=l22-greek-gift`, or `#simulator` URLs, search patterns live, load custom FENs, and copy FEN / PGN. |
| **Crafted Themes & Audio** | Custom Staunton 2D/3D pieces, Web Audio wooden sounds, Light Parchment & Dark Mahogany modes, and `Walnut` / `Emerald` / `Slate` boards. |

---

## 7-Tier Curriculum (0 → 2600+ GM)

Every lesson and all 6 playable piece trials are validated automatically by [`scripts/validateCurriculum.ts`](scripts/validateCurriculum.ts).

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
  subgraph UI["React 19 + Atelier CSS"]
    App["App.tsx<br/>Deep Links & Progress"]
    Pieces["PieceAcademyView<br/>6 Characters · Rules · Qualities"]
    Curr["CurriculumView<br/>3D Hero · Search · 7 Tiers"]
    Studio["LessonStudio<br/>Watch · Practice · Explore"]
    Sim["SandboxSimulator<br/>AI Sparring · FEN/PGN"]
  end

  subgraph Boards["Dual 2D / 3D Rendering"]
    B2D["ChessBoard (2D SVG)"]
    B3D["ChessBoard3D (Three.js WebGL)"]
    V3D["Piece3DViewer (360° Turntable)"]
    Eval["EvalBar"]
  end

  subgraph Core["Zero-Backend Chess Core"]
    Geom["piece3DGeometry.ts<br/>Sculpted Staunton Builder"]
    Data["pieceGuide.ts & tiers/*.ts<br/>6 Pieces + 36 Lessons"]
    Engine["chessEngine.ts<br/>Minimax α-β · Eval · Heatmap"]
    Rules["chess.js v1.4"]
  end

  App --> Pieces & Curr & Studio & Sim
  Pieces --> V3D & B2D & B3D
  Curr --> V3D & Data
  Studio --> B2D & B3D & Eval
  Sim --> B2D & B3D & Eval
  B3D & V3D --> Geom
  B2D & B3D & Sim --> Engine
  Engine --> Rules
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
| `npm run check` | Runs full verification (`lint` → `typecheck` → `validate:curriculum` → `test` → `build`) |
| `npm run lint` | Runs `oxlint` (enforces 0 errors and 0 warnings) |
| `npm run typecheck` | Strict TypeScript compilation (`tsc -b`) |
| `npm run validate:curriculum` | Validates all 36 lessons + all 6 3D piece profiles against `chess.js` |
| `npm run test` | Runs 14 unit tests covering `chessEngine`, `curriculum`, `pieceGuide`, and Three.js Staunton geometry |
| `npm run build` | Production build with separate cached chunks (`three-vendor`, `react-vendor`, `chess-vendor`) |

### Deploy to Vercel

[`vercel.json`](vercel.json) is preconfigured for zero-config Vite SPA deployment with security headers and immutable static asset caching.

- **One-Click Import:** [Import `nadiw1245/chess-zero-to-gm` into Vercel](https://vercel.com/new/import?s=https://github.com/nadiw1245/chess-zero-to-gm)
- **CLI:** `npx vercel --prod`

---

## Contributing & License

Contributions — especially new lessons, tactical drills, and 3D enhancements — are welcome! See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

Licensed under the [MIT License](LICENSE).
