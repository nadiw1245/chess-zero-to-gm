import { Chess } from 'chess.js';
import type { Move, PieceSymbol, Square } from 'chess.js';
import type { AiDifficulty, MaterialDiff, SquareControl } from '../types/chess';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-square tables from White's perspective (rank 8 at index 0, rank 1 at index 7)
const PST_PAWN = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 27, 27, 10, 5, 5],
  [0, 0, 0, 24, 24, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const PST_KNIGHT = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 12, 16, 16, 12, 0, -30],
  [-30, 5, 16, 22, 22, 16, 5, -30],
  [-30, 0, 16, 22, 22, 16, 0, -30],
  [-30, 5, 12, 16, 16, 12, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const PST_BISHOP = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 6, 10, 10, 6, 0, -10],
  [-10, 5, 8, 12, 12, 8, 5, -10],
  [-10, 0, 10, 12, 12, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 6, 0, 0, 0, 0, 6, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const PST_ROOK = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [6, 10, 10, 10, 10, 10, 10, 6],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 6, 6, 0, 0, 0],
];

const PST_QUEEN = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const PST_KING_MID = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
];

const PST_KING_END = [
  [-50, -30, -30, -30, -30, -30, -30, -50],
  [-30, -20, 0, 0, 0, 0, -20, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -30, 0, 0, 0, 0, -30, -30],
  [-50, -40, -30, -20, -20, -30, -40, -50],
];

function evaluateBoard(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -99999 : 99999;
  }
  if (game.isDraw()) {
    return 0;
  }

  const board = game.board();
  let nonPawnMaterial = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type !== 'p' && piece.type !== 'k') {
        nonPawnMaterial += PIECE_VALUES[piece.type];
      }
    }
  }
  const isEndgame = nonPawnMaterial < 2600;

  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const base = PIECE_VALUES[piece.type];
      const rowIdx = piece.color === 'w' ? r : 7 - r;
      let pst = 0;
      switch (piece.type) {
        case 'p':
          pst = PST_PAWN[rowIdx][c];
          break;
        case 'n':
          pst = PST_KNIGHT[rowIdx][c];
          break;
        case 'b':
          pst = PST_BISHOP[rowIdx][c];
          break;
        case 'r':
          pst = PST_ROOK[rowIdx][c];
          break;
        case 'q':
          pst = PST_QUEEN[rowIdx][c];
          break;
        case 'k':
          pst = isEndgame ? PST_KING_END[rowIdx][c] : PST_KING_MID[rowIdx][c];
          break;
      }
      const total = base + pst;
      score += piece.color === 'w' ? total : -total;
    }
  }
  return score;
}

function scoreMoveOrder(m: Move): number {
  let s = 0;
  if (m.captured) {
    s += 10 * PIECE_VALUES[m.captured] - PIECE_VALUES[m.piece];
  }
  if (m.promotion) {
    s += PIECE_VALUES[m.promotion];
  }
  if (m.san.includes('+')) s += 45;
  if (m.san.includes('#')) s += 10000;
  return s;
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean
): number {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game);
  }

  const moves = game.moves({ verbose: true });
  moves.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

  if (maximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evalScore = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      if (evalScore > maxEval) maxEval = evalScore;
      if (evalScore > alpha) alpha = evalScore;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evalScore = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      if (evalScore < minEval) minEval = evalScore;
      if (evalScore < beta) beta = evalScore;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export interface BestMoveResult {
  from: string;
  to: string;
  san: string;
  promotion?: string;
}

export interface PositionEval {
  scoreCp: number;
  mateIn?: number;
  label: string;
  whitePct: number;
}

export function evaluatePosition(fen: string): PositionEval {
  const game = safeLoadChess(fen);
  if (game.isCheckmate()) {
    const whiteWins = game.turn() === 'b';
    return {
      scoreCp: whiteWins ? 10000 : -10000,
      mateIn: 0,
      label: whiteWins ? '1-0' : '0-1',
      whitePct: whiteWins ? 100 : 0,
    };
  }
  if (game.isDraw()) {
    return { scoreCp: 0, label: '0.0', whitePct: 50 };
  }

  // Check if side to move has a forced mate in 1
  const moves = game.moves({ verbose: true });
  for (const m of moves) {
    game.move(m);
    const isMate = game.isCheckmate();
    game.undo();
    if (isMate) {
      const whiteMates = game.turn() === 'w';
      return {
        scoreCp: whiteMates ? 9999 : -9999,
        mateIn: 1,
        label: whiteMates ? '+M1' : '-M1',
        whitePct: whiteMates ? 98 : 2,
      };
    }
  }

  const rawCp = evaluateBoard(game);
  const pawns = rawCp / 100;
  const clamped = Math.max(-10, Math.min(10, pawns));
  // Smooth logistic mapping to 6%..94%
  const whitePct = Math.round(50 + 44 * Math.tanh(clamped / 3.5));
  const absStr = Math.abs(pawns).toFixed(1);
  const label =
    Math.abs(pawns) < 0.05 ? '0.0' : pawns > 0 ? `+${absStr}` : `-${absStr}`;

  return { scoreCp: rawCp, label, whitePct };
}

export function getBestMoveVerbose(
  fen: string,
  difficulty: Exclude<AiDifficulty, 'human'>
): BestMoveResult | null {
  let game: Chess;
  try {
    game = new Chess(fen);
  } catch {
    return null;
  }
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;

  moves.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

  const maximizing = game.turn() === 'w';
  const depth = difficulty === 'beginner' ? 1 : difficulty === 'club' ? 2 : 3;

  const scored: { move: Move; score: number }[] = [];

  for (const move of moves) {
    game.move(move);
    let score = minimax(game, depth - 1, -Infinity, Infinity, !maximizing);
    game.undo();
    const jitter =
      difficulty === 'beginner'
        ? (Math.random() - 0.5) * 140
        : difficulty === 'club'
          ? (Math.random() - 0.5) * 28
          : (Math.random() - 0.5) * 4;
    score += jitter;
    scored.push({ move, score });
  }

  scored.sort((a, b) => (maximizing ? b.score - a.score : a.score - b.score));
  const best = scored[0]?.move ?? moves[0];
  return {
    from: best.from,
    to: best.to,
    san: best.san,
    promotion: best.promotion,
  };
}

export function getBestMove(
  fen: string,
  difficulty: Exclude<AiDifficulty, 'human'>
): string | null {
  return getBestMoveVerbose(fen, difficulty)?.san ?? null;
}

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

export function safeLoadChess(fen: string): Chess {
  try {
    return new Chess(fen);
  } catch {
    return new Chess();
  }
}

export function safeApplySan(game: Chess, san: string): Move | null {
  try {
    return game.move(san);
  } catch {
    return null;
  }
}

export function computeSquareControl(fen: string): Record<string, SquareControl> {
  const result: Record<string, SquareControl> = {};
  for (const r of RANKS) {
    for (const f of FILES) {
      result[`${f}${r}`] = { whiteAttackers: 0, blackAttackers: 0 };
    }
  }

  const game = safeLoadChess(fen);
  const board = game.board();

  const inBounds = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const toSq = (r: number, c: number) => `${FILES[c]}${RANKS[r]}`;

  const addAttack = (r: number, c: number, color: 'w' | 'b') => {
    if (!inBounds(r, c)) return;
    const sq = toSq(r, c);
    if (color === 'w') result[sq].whiteAttackers += 1;
    else result[sq].blackAttackers += 1;
  };

  const slide = (r: number, c: number, color: 'w' | 'b', dirs: [number, number][]) => {
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        addAttack(nr, nc, color);
        if (board[nr][nc] !== null) break;
        nr += dr;
        nc += dc;
      }
    }
  };

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const { type, color } = piece;

      if (type === 'p') {
        const dr = color === 'w' ? -1 : 1;
        addAttack(r + dr, c - 1, color);
        addAttack(r + dr, c + 1, color);
      } else if (type === 'n') {
        const jumps: [number, number][] = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1],
        ];
        for (const [dr, dc] of jumps) addAttack(r + dr, c + dc, color);
      } else if (type === 'b') {
        slide(r, c, color, [[-1, -1], [-1, 1], [1, -1], [1, 1]]);
      } else if (type === 'r') {
        slide(r, c, color, [[-1, 0], [1, 0], [0, -1], [0, 1]]);
      } else if (type === 'q') {
        slide(r, c, color, [
          [-1, -1], [-1, 1], [1, -1], [1, 1],
          [-1, 0], [1, 0], [0, -1], [0, 1],
        ]);
      } else if (type === 'k') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            addAttack(r + dr, c + dc, color);
          }
        }
      }
    }
  }

  return result;
}

const STARTING_COUNTS: Record<PieceSymbol, number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
  k: 1,
};

const MAT_SCORE: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

export function getMaterialDiff(fen: string): MaterialDiff {
  const game = safeLoadChess(fen);
  const board = game.board();
  const whiteLeft: Record<PieceSymbol, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  const blackLeft: Record<PieceSymbol, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };

  let whiteTotal = 0;
  let blackTotal = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      if (piece.color === 'w') {
        whiteLeft[piece.type]++;
        whiteTotal += MAT_SCORE[piece.type];
      } else {
        blackLeft[piece.type]++;
        blackTotal += MAT_SCORE[piece.type];
      }
    }
  }

  const order: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'];
  const whiteCaptured: string[] = [];
  const blackCaptured: string[] = [];

  for (const sym of order) {
    const missingBlack = Math.max(0, STARTING_COUNTS[sym] - blackLeft[sym]);
    for (let i = 0; i < missingBlack; i++) whiteCaptured.push(`b${sym.toUpperCase()}`);
    const missingWhite = Math.max(0, STARTING_COUNTS[sym] - whiteLeft[sym]);
    for (let i = 0; i < missingWhite; i++) blackCaptured.push(`w${sym.toUpperCase()}`);
  }

  return {
    whiteCaptured,
    blackCaptured,
    balance: whiteTotal - blackTotal,
  };
}

export function getKingSquareInCheck(game: Chess): Square | null {
  if (!game.isCheck()) return null;
  const turn = game.turn();
  const board = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type === 'k' && p.color === turn) {
        return `${FILES[c]}${RANKS[r]}` as Square;
      }
    }
  }
  return null;
}
