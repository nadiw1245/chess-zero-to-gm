import { Chess } from 'chess.js';
import { ALL_LESSONS } from '../src/data/curriculum';

let errorCount = 0;

for (const lesson of ALL_LESSONS) {
  const prefix = `[#${lesson.number} ${lesson.id}]`;

  // 1. Validate simulation
  let sim: Chess;
  try {
    sim = new Chess(lesson.initialFen);
  } catch (err) {
    console.error(`${prefix} INVALID initialFen: ${lesson.initialFen} -> ${(err as Error).message}`);
    errorCount++;
    continue;
  }

  for (let i = 0; i < lesson.simulationSteps.length; i++) {
    const step = lesson.simulationSteps[i];
    if (!step.move) continue;
    try {
      const m = sim.move(step.move);
      if (!m) {
        console.error(`${prefix} sim step ${i} returned null for move "${step.move}" (FEN: ${sim.fen()})`);
        errorCount++;
      }
    } catch (err) {
      console.error(`${prefix} sim step ${i} ILLEGAL move "${step.move}" (FEN: ${sim.fen()}) -> ${(err as Error).message}`);
      errorCount++;
    }
  }

  // 2. Validate practice
  let prac: Chess;
  try {
    prac = new Chess(lesson.practiceFen);
  } catch (err) {
    console.error(`${prefix} INVALID practiceFen: ${lesson.practiceFen} -> ${(err as Error).message}`);
    errorCount++;
    continue;
  }

  for (let t = 0; t < lesson.practiceTurns.length; t++) {
    const turn = lesson.practiceTurns[t];
    if (!turn.playerMoves || turn.playerMoves.length === 0) {
      console.error(`${prefix} practice turn ${t} has empty playerMoves`);
      errorCount++;
      continue;
    }

    const baseFen = prac.fen();
    let firstValidMove: string | null = null;

    for (const candidate of turn.playerMoves) {
      const clone = new Chess(baseFen);
      try {
        clone.move(candidate);
        if (!firstValidMove) firstValidMove = candidate;
      } catch (err) {
        console.error(`${prefix} practice turn ${t} ILLEGAL playerMove "${candidate}" (FEN: ${baseFen}) -> ${(err as Error).message}`);
        errorCount++;
      }
    }

    if (firstValidMove) {
      prac.move(firstValidMove);
      if (turn.opponentReply) {
        try {
          prac.move(turn.opponentReply);
        } catch (err) {
          console.error(`${prefix} practice turn ${t} ILLEGAL opponentReply "${turn.opponentReply}" after "${firstValidMove}" (FEN: ${prac.fen()}) -> ${(err as Error).message}`);
          errorCount++;
        }
      }
    }
  }

  // Check for draft placeholder words
  const blob = JSON.stringify(lesson);
  if (/Placeholder|wait —|Wait —|Wait:|actually /i.test(blob)) {
    console.warn(`${prefix} WARNING: contains draft coaching text!`);
  }
}

console.log(`\nValidated ${ALL_LESSONS.length} lessons. Total errors: ${errorCount}`);
if (errorCount > 0) {
  process.exit(1);
}
