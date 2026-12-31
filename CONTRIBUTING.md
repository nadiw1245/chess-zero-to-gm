# Contributing to Grandmaster Path

Thank you for helping make world-class chess education free and interactive for beginners everywhere!

## Quick Start

```bash
git clone https://github.com/nadiw1245/chess-zero-to-gm.git
cd chess-zero-to-gm
npm ci
npm run dev
```

## Running the Quality Gate

Before opening a pull request, run the full verification suite:

```bash
npm run check
```

This runs five automated checks in order:
1. `npm run lint` — zero warnings / zero errors with `oxlint`
2. `npm run typecheck` — strict TypeScript compilation (`tsc -b`)
3. `npm run validate:curriculum` — validates every lesson's FEN, SAN moves, opponent replies, square coordinates, and hints against `chess.js`
4. `npm run test` — runs unit tests for the chess engine and curriculum invariants
5. `npm run build` — verifies the production Vite bundle

## Adding a New Chess Lesson

All lessons live in modular tier files under [`src/data/tiers/`](src/data/tiers/):

| File | Tier | Elo Range |
| --- | --- | --- |
| `tier0_scratch.ts` | Tier 0 · From Scratch | 0 – 400 |
| `tier1_mates.ts` | Tier 1 · Essential Checkmates | 400 – 800 |
| `tier2_tactics.ts` | Tier 2 · Tactical Motifs | 800 – 1200 |
| `tier3_openings.ts` | Tier 3 · Openings & Systems | 1200 – 1500 |
| `tier4_advanced_tactics.ts` | Tier 4 · Attacking Patterns | 1500 – 1800 |
| `tier5_strategy.ts` | Tier 5 · Positional Strategy | 1800 – 2200 |
| `tier6_grandmaster.ts` | Tier 6 · Grandmaster Endgames | 2200 – 2600+ |

### Lesson Checklist
- Both kings must exist in `initialFen` and `practiceFen`, and the side *not* to move must not be in check.
- Every move in `simulationSteps` and `practiceTurns` must be valid Standard Algebraic Notation (SAN) accepted by `chess.js`.
- Include clear `keyPrinciple`, `arrows`, `highlights`, and 2-level hints (`hintPiece` + `hintArrow`) so absolute beginners can follow every move visually.
- Update lesson counts in `tests/curriculum.test.ts` if adding a new lesson, then run `npm run check`.

## Pull Request Guidelines
- Keep pull requests focused on a single feature, lesson batch, or bug fix.
- Include screenshots for UI changes (desktop + mobile `390px`).
- Confirm `npm run check` passes locally before requesting review.
