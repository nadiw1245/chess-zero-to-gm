import assert from 'node:assert/strict';
import test from 'node:test';
import { Chess } from 'chess.js';
import {
  ALL_LESSONS,
  computeMasteryElo,
  getLessonsByTier,
  TIERS,
} from '../src/data/curriculum';

const SQUARE_RE = /^[a-h][1-8]$/;

test('curriculum defines 7 tiers and 36 sequentially numbered unique lessons', () => {
  assert.equal(TIERS.length, 7);
  assert.equal(ALL_LESSONS.length, 36);

  const ids = new Set<string>();
  ALL_LESSONS.forEach((lesson, idx) => {
    assert.equal(lesson.number, idx + 1, `Lesson ${lesson.id} number mismatch`);
    assert.equal(ids.has(lesson.id), false, `Duplicate id: ${lesson.id}`);
    ids.add(lesson.id);
    assert.ok(lesson.elo >= 100 && lesson.elo <= 2600);
  });

  const tierTotal = TIERS.reduce(
    (sum, t) => sum + getLessonsByTier(t.id).length,
    0
  );
  assert.equal(tierTotal, ALL_LESSONS.length);
});

test('every lesson simulation sequence and practice drill is strictly legal in chess.js', () => {
  for (const lesson of ALL_LESSONS) {
    const sim = new Chess(lesson.initialFen);
    for (const step of lesson.simulationSteps) {
      for (const arrow of step.arrows ?? []) {
        assert.match(arrow.from, SQUARE_RE);
        assert.match(arrow.to, SQUARE_RE);
      }
      for (const hl of step.highlights ?? []) {
        assert.match(hl.square, SQUARE_RE);
      }
      if (step.move) {
        const mv = sim.move(step.move);
        assert.ok(mv, `Failed sim move ${step.move} in ${lesson.id}`);
      }
    }

    const prac = new Chess(lesson.practiceFen);
    for (const turn of lesson.practiceTurns) {
      assert.ok(turn.playerMoves.length > 0, `No playerMoves in ${lesson.id}`);
      const baseFen = prac.fen();
      for (const cand of turn.playerMoves) {
        const clone = new Chess(baseFen);
        assert.ok(
          clone.move(cand),
          `Illegal playerMove ${cand} in ${lesson.id}`
        );
      }
      prac.move(turn.playerMoves[0]);
      if (turn.opponentReply) {
        assert.ok(
          prac.move(turn.opponentReply),
          `Illegal opponentReply ${turn.opponentReply} in ${lesson.id}`
        );
      }
    }
  }
});

test('computeMasteryElo scales from 0 Beginner to 2600 Grandmaster', () => {
  const zero = computeMasteryElo([]);
  assert.equal(zero.elo, 0);
  assert.equal(zero.title, 'Beginner');
  assert.equal(zero.progressPct, 0);

  const half = computeMasteryElo(ALL_LESSONS.slice(0, 18).map((l) => l.id));
  assert.equal(half.elo, 1300);
  assert.equal(half.title, 'Club Player');
  assert.equal(half.progressPct, 50);

  const full = computeMasteryElo(ALL_LESSONS.map((l) => l.id));
  assert.equal(full.elo, 2600);
  assert.equal(full.title, 'Grandmaster');
  assert.equal(full.progressPct, 100);
});
