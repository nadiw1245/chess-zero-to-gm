import assert from 'node:assert/strict';
import test from 'node:test';
import { Chess } from 'chess.js';
import {
  CHESS_RULES_SECTIONS,
  NOTATION_CHEAT_EXAMPLES,
  PIECE_PROFILES,
} from '../src/data/pieceGuide';
import {
  buildStauntonPiece,
  createAccentMaterial,
  createPieceMaterial,
  disposeObject3D,
} from '../src/utils/piece3DGeometry';

test('PIECE_PROFILES defines all 6 chess characters with complete qualities & rules', () => {
  assert.equal(PIECE_PROFILES.length, 6);
  const kinds = PIECE_PROFILES.map((p) => p.kind);
  assert.deepEqual(kinds, ['p', 'r', 'n', 'b', 'q', 'k']);

  for (const p of PIECE_PROFILES) {
    assert.ok(p.name.length > 0);
    assert.ok(p.story.length > 40);
    assert.ok(p.strengths.length >= 2);
    assert.ok(p.weaknesses.length >= 2);
    assert.ok(p.rules.length >= 3);
    for (const statVal of Object.values(p.stats)) {
      assert.ok(statVal >= 0 && statVal <= 100);
    }
  }
});

test('every piece sandboxFen and playable trial sequence is strictly legal in chess.js', () => {
  for (const p of PIECE_PROFILES) {
    const sandbox = new Chess(p.sandboxFen);
    const focusPiece = sandbox.get(p.sandboxFocusSquare as Parameters<Chess['get']>[0]);
    assert.ok(focusPiece, `Missing focus piece on ${p.sandboxFocusSquare} for ${p.name}`);
    assert.equal(focusPiece.type, p.kind);

    const trial = new Chess(p.trialFen);
    assert.ok(p.trialTurns.length >= 1);
    for (const turn of p.trialTurns) {
      for (const mv of turn.playerMoves) {
        const clone = new Chess(trial.fen());
        assert.ok(clone.move(mv), `Illegal trial move ${mv} for ${p.name}`);
      }
      trial.move(turn.playerMoves[0]);
      if (turn.opponentReply) {
        assert.ok(
          trial.move(turn.opponentReply),
          `Illegal trial reply ${turn.opponentReply} for ${p.name}`
        );
      }
    }
  }
});

test('CHESS_RULES_SECTIONS and NOTATION_CHEAT_EXAMPLES are complete', () => {
  assert.equal(CHESS_RULES_SECTIONS.length, 6);
  assert.ok(NOTATION_CHEAT_EXAMPLES.length >= 6);
  for (const sec of CHESS_RULES_SECTIONS) {
    assert.ok(sec.bullets.length >= 3);
    assert.ok(sec.memoryTip.length > 5);
  }
});

test('buildStauntonPiece builds valid sculpted Three.js groups for all 6 characters', () => {
  const mat = createPieceMaterial('ivory');
  const accent = createAccentMaterial('ivory');
  for (const kind of ['p', 'r', 'n', 'b', 'q', 'k'] as const) {
    const group = buildStauntonPiece(kind, mat, accent);
    assert.equal(group.name, `piece-${kind}`);
    assert.ok(group.children.length >= 2, `Expected sculpted child meshes for ${kind}`);
    disposeObject3D(group);
  }
});
