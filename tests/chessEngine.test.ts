import assert from 'node:assert/strict';
import test from 'node:test';
import { Chess } from 'chess.js';
import {
  computeSquareControl,
  evaluatePosition,
  getBestMove,
  getBestMoveVerbose,
  getKingSquareInCheck,
  getMaterialDiff,
} from '../src/utils/chessEngine';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

test('evaluatePosition returns balanced 0.0 for starting position', () => {
  const ev = evaluatePosition(START_FEN);
  assert.equal(ev.label, '0.0');
  assert.equal(ev.whitePct, 50);
});

test('evaluatePosition detects forced Mate-in-1 and Checkmate cleanly', () => {
  const mateInOne = evaluatePosition('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1');
  assert.equal(mateInOne.label, '+M1');
  assert.equal(mateInOne.mateIn, 1);
  assert.equal(mateInOne.whitePct, 98);

  const checkmated = evaluatePosition('3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 1 1');
  assert.equal(checkmated.label, '1-0');
  assert.equal(checkmated.whitePct, 100);
});

test('getBestMove finds immediate Back-Rank Checkmate at club and master levels', () => {
  const fen = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
  assert.equal(getBestMove(fen, 'club'), 'Rd8#');
  const verbose = getBestMoveVerbose(fen, 'master');
  assert.ok(verbose);
  assert.equal(verbose.san, 'Rd8#');
  assert.equal(verbose.from, 'd1');
  assert.equal(verbose.to, 'd8');
});

test('getBestMove returns legal moves across all difficulty levels', () => {
  for (const level of ['beginner', 'club', 'master'] as const) {
    const san = getBestMove(START_FEN, level);
    assert.ok(san, `Expected move for ${level}`);
    const g = new Chess(START_FEN);
    assert.ok(g.move(san), `AI move ${san} must be legal`);
  }
});

test('computeSquareControl counts attackers accurately on starting board', () => {
  const ctrl = computeSquareControl(START_FEN);
  // c3 is attacked by b2 pawn, d2 pawn, and b1 knight = 3 white attackers
  assert.equal(ctrl.c3.whiteAttackers, 3);
  assert.equal(ctrl.c3.blackAttackers, 0);
  // f6 is attacked by e7 pawn, g7 pawn, and g8 knight = 3 black attackers
  assert.equal(ctrl.f6.blackAttackers, 3);
  assert.equal(ctrl.f6.whiteAttackers, 0);
  // e4 is untouched initially
  assert.equal(ctrl.e4.whiteAttackers, 0);
  assert.equal(ctrl.e4.blackAttackers, 0);
});

test('getMaterialDiff tracks missing pieces and point advantage', () => {
  // White has an extra Queen (+9)
  const diff = getMaterialDiff('4k3/8/8/8/8/8/8/3QK3 w - - 0 1');
  assert.equal(diff.balance, 9);
  assert.ok(diff.whiteCaptured.includes('bQ'));
  assert.equal(diff.blackCaptured.includes('wQ'), false);
});

test('getKingSquareInCheck identifies checked King square accurately', () => {
  const safeGame = new Chess(START_FEN);
  assert.equal(getKingSquareInCheck(safeGame), null);

  const checkGame = new Chess('3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 1 1');
  assert.equal(getKingSquareInCheck(checkGame), 'g8');
});
