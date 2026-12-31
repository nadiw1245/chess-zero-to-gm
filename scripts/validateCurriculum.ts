import { Chess } from 'chess.js';
import { ALL_LESSONS, TIERS } from '../src/data/curriculum';
import { PIECE_PROFILES } from '../src/data/pieceGuide';

const SQUARE_RE = /^[a-h][1-8]$/;
let errorCount = 0;

const seenIds = new Set<string>();
const validTierIds = new Set(TIERS.map((t) => t.id));

function fail(msg: string) {
  console.error(msg);
  errorCount++;
}

for (let idx = 0; idx < ALL_LESSONS.length; idx++) {
  const lesson = ALL_LESSONS[idx];
  const prefix = `[#${lesson.number} ${lesson.id}]`;

  if (seenIds.has(lesson.id)) {
    fail(`${prefix} duplicate lesson id`);
  }
  seenIds.add(lesson.id);

  if (lesson.number !== idx + 1) {
    fail(`${prefix} expected lesson number ${idx + 1}, got ${lesson.number}`);
  }

  if (!validTierIds.has(lesson.tierId)) {
    fail(`${prefix} unknown tierId "${lesson.tierId}"`);
  }

  if (!lesson.title.trim() || !lesson.summary.trim() || !lesson.keyPrinciple.trim()) {
    fail(`${prefix} missing title, summary, or keyPrinciple`);
  }

  // 1. Validate simulation FEN, moves, arrows, highlights
  let sim: Chess;
  try {
    sim = new Chess(lesson.initialFen);
  } catch (err) {
    fail(`${prefix} INVALID initialFen: ${lesson.initialFen} -> ${(err as Error).message}`);
    continue;
  }

  for (let i = 0; i < lesson.simulationSteps.length; i++) {
    const step = lesson.simulationSteps[i];
    if (step.arrows) {
      for (const a of step.arrows) {
        if (!SQUARE_RE.test(a.from) || !SQUARE_RE.test(a.to)) {
          fail(`${prefix} sim step ${i} invalid arrow ${a.from}->${a.to}`);
        }
      }
    }
    if (step.highlights) {
      for (const h of step.highlights) {
        if (!SQUARE_RE.test(h.square)) {
          fail(`${prefix} sim step ${i} invalid highlight square "${h.square}"`);
        }
      }
    }
    if (!step.move) continue;
    try {
      const m = sim.move(step.move);
      if (!m) {
        fail(`${prefix} sim step ${i} returned null for move "${step.move}" (FEN: ${sim.fen()})`);
      }
    } catch (err) {
      fail(`${prefix} sim step ${i} ILLEGAL move "${step.move}" (FEN: ${sim.fen()}) -> ${(err as Error).message}`);
    }
  }

  // 2. Validate practice FEN, playerMoves, opponentReply, hints
  let prac: Chess;
  try {
    prac = new Chess(lesson.practiceFen);
  } catch (err) {
    fail(`${prefix} INVALID practiceFen: ${lesson.practiceFen} -> ${(err as Error).message}`);
    continue;
  }

  for (let t = 0; t < lesson.practiceTurns.length; t++) {
    const turn = lesson.practiceTurns[t];
    if (!turn.playerMoves || turn.playerMoves.length === 0) {
      fail(`${prefix} practice turn ${t} has empty playerMoves`);
      continue;
    }
    if (turn.hintPiece && !SQUARE_RE.test(turn.hintPiece)) {
      fail(`${prefix} practice turn ${t} invalid hintPiece "${turn.hintPiece}"`);
    }
    if (
      turn.hintArrow &&
      (!SQUARE_RE.test(turn.hintArrow.from) || !SQUARE_RE.test(turn.hintArrow.to))
    ) {
      fail(`${prefix} practice turn ${t} invalid hintArrow ${turn.hintArrow.from}->${turn.hintArrow.to}`);
    }

    const baseFen = prac.fen();
    let firstValidMove: string | null = null;

    for (const candidate of turn.playerMoves) {
      const clone = new Chess(baseFen);
      try {
        clone.move(candidate);
        if (!firstValidMove) firstValidMove = candidate;
      } catch (err) {
        fail(`${prefix} practice turn ${t} ILLEGAL playerMove "${candidate}" (FEN: ${baseFen}) -> ${(err as Error).message}`);
      }
    }

    if (firstValidMove) {
      prac.move(firstValidMove);
      if (turn.opponentReply) {
        try {
          prac.move(turn.opponentReply);
        } catch (err) {
          fail(`${prefix} practice turn ${t} ILLEGAL opponentReply "${turn.opponentReply}" after "${firstValidMove}" (FEN: ${prac.fen()}) -> ${(err as Error).message}`);
        }
      }
    }
  }

  const blob = JSON.stringify(lesson);
  if (/Placeholder|wait —|Wait —|Wait:|actually /i.test(blob)) {
    fail(`${prefix} contains draft placeholder wording`);
  }
}

// 3. Validate all 6 Zero-Knowledge Piece Profiles
for (const piece of PIECE_PROFILES) {
  const prefix = `[Piece ${piece.kind}:${piece.name}]`;
  try {
    new Chess(piece.sandboxFen);
  } catch (err) {
    fail(`${prefix} INVALID sandboxFen: ${piece.sandboxFen} -> ${(err as Error).message}`);
  }
  if (!SQUARE_RE.test(piece.sandboxFocusSquare)) {
    fail(`${prefix} invalid sandboxFocusSquare "${piece.sandboxFocusSquare}"`);
  }

  let trial: Chess;
  try {
    trial = new Chess(piece.trialFen);
  } catch (err) {
    fail(`${prefix} INVALID trialFen: ${piece.trialFen} -> ${(err as Error).message}`);
    continue;
  }

  for (let t = 0; t < piece.trialTurns.length; t++) {
    const turn = piece.trialTurns[t];
    if (turn.hintPiece && !SQUARE_RE.test(turn.hintPiece)) {
      fail(`${prefix} trial turn ${t} invalid hintPiece "${turn.hintPiece}"`);
    }
    if (
      turn.hintArrow &&
      (!SQUARE_RE.test(turn.hintArrow.from) || !SQUARE_RE.test(turn.hintArrow.to))
    ) {
      fail(`${prefix} trial turn ${t} invalid hintArrow`);
    }
    const baseFen = trial.fen();
    let firstValid: string | null = null;
    for (const cand of turn.playerMoves) {
      const clone = new Chess(baseFen);
      try {
        clone.move(cand);
        if (!firstValid) firstValid = cand;
      } catch (err) {
        fail(`${prefix} trial turn ${t} ILLEGAL move "${cand}" (FEN: ${baseFen}) -> ${(err as Error).message}`);
      }
    }
    if (firstValid) {
      trial.move(firstValid);
      if (turn.opponentReply) {
        try {
          trial.move(turn.opponentReply);
        } catch (err) {
          fail(`${prefix} trial turn ${t} ILLEGAL opponentReply "${turn.opponentReply}" (FEN: ${trial.fen()}) -> ${(err as Error).message}`);
        }
      }
    }
  }
}

console.log(
  `Validated ${ALL_LESSONS.length} lessons across ${TIERS.length} tiers and ${PIECE_PROFILES.length} 3D piece profiles. Total errors: ${errorCount}`
);
if (errorCount > 0) {
  process.exit(1);
}
