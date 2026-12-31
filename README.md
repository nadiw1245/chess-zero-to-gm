# Grandmaster Path — Learn Chess from 0 to Grandmaster

An interactive, zero-to-2600+ chess academy designed to take complete beginners step by step from the 64 squares all the way to Grandmaster endgames — with a move-by-move pattern simulator, guided practice drills, a live Board Vision Heatmap, and built-in AI sparring.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/nadiw1245/chess-zero-to-gm)

## Features

- **7-Tier, 36-Lesson Curriculum (0 → 2600+ GM)** — Every FEN position and SAN move is programmatically validated against `chess.js`.
- **Interactive Pattern Simulator (`Watch & Simulate`)** — Auto-play with adjustable speed (`0.75×`, `1×`, `1.5×`), step back/forward (`←` / `→` keys), clickable move sequence, square highlights, and crisp SVG coaching arrows.
- **Guided Practice Drills (`Practice Drill`)** — Execute each pattern yourself with click-to-move or drag-and-drop, automatic opponent replies, sound cues, and a 2-level hint system (`Highlight Piece` → `Show Arrow`).
- **Board Vision Heatmap** — Toggle live square control showing White vs. Black attackers on every square.
- **Free Simulator & AI Sparring** — Play 2-player pass-and-play or spar against the built-in alpha-beta minimax Coach AI (`Beginner 400`, `Club 1100`, `Master 1700`), load classic presets, or paste any custom FEN.
- **Customizable Themes** — Light Parchment & Dark Mahogany modes plus 3 classic board palettes (`Walnut`, `Emerald`, `Slate`), with persistent `localStorage` mastery progress and dynamic Elo badge.

## Curriculum Roadmap

| Tier | Range | Lessons | Topics |
| --- | --- | --- | --- |
| **Tier 0 · From Scratch** | 0 – 400 Elo | 1 – 5 | Board geometry, center control, every piece, En Passant, promotion, check & castling |
| **Tier 1 · Essential Checkmates** | 400 – 800 Elo | 6 – 10 | Scholar's Mate defense, back-rank mate, two-rook ladder, K+Q box, avoiding stalemate |
| **Tier 2 · Tactical Motifs** | 800 – 1200 Elo | 11 – 15 | Royal Knight fork, pins, skewers, discovered attacks, deflection |
| **Tier 3 · Openings & Systems** | 1200 – 1500 Elo | 16 – 20 | Golden principles, Italian Game, Queen's Gambit, Sicilian Defense, London System |
| **Tier 4 · Attacking Patterns** | 1500 – 1800 Elo | 21 – 25 | Smothered Mate (Philidor's Legacy), Greek Gift, Anastasia's Mate, clearance sacrifice, Zwischenzug |
| **Tier 5 · Positional Strategy** | 1800 – 2200 Elo | 26 – 30 | Knight outposts, pigs on the 7th, weak color complexes, minority attack, prophylaxis |
| **Tier 6 · Grandmaster Endgames** | 2200 – 2600+ GM | 31 – 36 | Opposition, Rule of the Square, Lucena Bridge, Philidor 3rd-rank defense, Zugzwang, 3-vs-3 breakthrough |

## Local Development

```bash
npm install
npm run dev
```

### Validate All 36 Lessons

```bash
npx tsx scripts/validateCurriculum.ts
```

### Production Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

This repository ships with a preconfigured `vercel.json` for zero-config Vite SPA deployment.

- **One-click import:** [Import into Vercel](https://vercel.com/new/import?s=https://github.com/nadiw1245/chess-zero-to-gm)
- **CLI deploy:**
  ```bash
  npx vercel --prod
  ```

## Tech Stack

- **React 19 + TypeScript + Vite 8**
- **chess.js** for strict move legality, FEN handling, and checkmate/stalemate detection
- **Vanilla CSS** editorial design system (no external UI framework)
- **Web Audio API** synthesized wooden chess sounds
- **lucide-react** icons
