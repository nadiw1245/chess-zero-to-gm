import React, { useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import type { Square } from 'chess.js';
import type {
  ArrowColor,
  BoardArrow,
  SquareHighlight,
} from '../types/chess';
import {
  computeSquareControl,
  FILES,
  getKingSquareInCheck,
  RANKS,
} from '../utils/chessEngine';
import { ChessPiece } from './ChessPieces';

interface ChessBoardProps {
  fen: string;
  orientation?: 'white' | 'black';
  interactive?: boolean;
  lastMove?: { from: string; to: string } | null;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
  showHeatmap?: boolean;
  onMove?: (move: { from: string; to: string; promotion?: string }) => boolean;
}

const ARROW_COLORS: Record<ArrowColor, string> = {
  emerald: 'rgba(40, 89, 67, 0.86)',
  gold: 'rgba(182, 132, 45, 0.9)',
  crimson: 'rgba(184, 59, 46, 0.88)',
  sky: 'rgba(44, 100, 133, 0.86)',
};

function squareToGrid(
  sq: string,
  orientation: 'white' | 'black'
): { col: number; row: number } {
  const f = sq.charCodeAt(0) - 97; // 0..7
  const r = parseInt(sq[1], 10); // 1..8
  if (orientation === 'white') {
    return { col: f, row: 8 - r };
  }
  return { col: 7 - f, row: r - 1 };
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation = 'white',
  interactive = true,
  lastMove = null,
  arrows = [],
  highlights = [],
  showHeatmap = false,
  onMove,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const selectOnDownRef = useRef<Square | null>(null);
  const didDragRef = useRef(false);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
    color: 'w' | 'b';
  } | null>(null);
  const [dragState, setDragState] = useState<{
    from: Square;
    code: string;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);

  const game = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const checkSquare = useMemo(() => getKingSquareInCheck(game), [game]);

  const squareControl = useMemo(
    () => (showHeatmap ? computeSquareControl(fen) : null),
    [showHeatmap, fen]
  );

  const legalTargets = useMemo(() => {
    if (!selectedSquare || !interactive) return new Map<string, boolean>();
    const map = new Map<string, boolean>();
    const moves = game.moves({ square: selectedSquare, verbose: true });
    for (const m of moves) {
      map.set(m.to, Boolean(m.captured || m.flags.includes('e')));
    }
    return map;
  }, [selectedSquare, game, interactive]);

  const highlightMap = useMemo(() => {
    const map = new Map<string, SquareHighlight>();
    for (const h of highlights) map.set(h.square, h);
    return map;
  }, [highlights]);

  const orderedRanks = orientation === 'white' ? RANKS : [...RANKS].reverse();
  const orderedFiles = orientation === 'white' ? FILES : [...FILES].reverse();

  const tryMove = (from: Square, to: Square): void => {
    if (!interactive || !onMove || from === to) return;
    const moves = game.moves({ square: from, verbose: true });
    const matching = moves.filter((m) => m.to === to);
    if (matching.length === 0) return;

    const hasPromotion = matching.some((m) => m.promotion);
    if (hasPromotion) {
      const piece = game.get(from);
      if (piece) {
        setPendingPromotion({ from, to, color: piece.color });
        setSelectedSquare(null);
        return;
      }
    }

    onMove({ from, to });
    setSelectedSquare(null);
  };

  const handlePromotionPick = (promo: 'q' | 'r' | 'b' | 'n') => {
    if (!pendingPromotion || !onMove) return;
    onMove({
      from: pendingPromotion.from,
      to: pendingPromotion.to,
      promotion: promo,
    });
    setPendingPromotion(null);
    setSelectedSquare(null);
  };

  const handleSquareClick = (sq: Square) => {
    if (!interactive || pendingPromotion) return;

    // Suppress the trailing click right after a drag completed
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }

    // Keep piece selected when pointerdown on this same click already selected it
    if (selectOnDownRef.current === sq) {
      selectOnDownRef.current = null;
      return;
    }
    selectOnDownRef.current = null;

    if (selectedSquare) {
      if (selectedSquare === sq) {
        setSelectedSquare(null);
        return;
      }
      if (legalTargets.has(sq)) {
        tryMove(selectedSquare, sq);
        return;
      }
    }

    const piece = game.get(sq);
    if (piece && piece.color === game.turn()) {
      setSelectedSquare(sq);
    } else {
      setSelectedSquare(null);
    }
  };

  const getSquareFromPointer = (clientX: number, clientY: number): Square | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
    const col = Math.floor((x / rect.width) * 8);
    const row = Math.floor((y / rect.height) * 8);
    const file = orderedFiles[col];
    const rank = orderedRanks[row];
    if (!file || !rank) return null;
    return `${file}${rank}` as Square;
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    sq: Square,
    code: string
  ) => {
    if (!interactive || e.button !== 0 || pendingPromotion) return;
    const piece = game.get(sq);
    if (!piece || piece.color !== game.turn()) return;

    didDragRef.current = false;
    if (selectedSquare !== sq) {
      setSelectedSquare(sq);
      selectOnDownRef.current = sq;
    } else {
      selectOnDownRef.current = null;
    }

    setDragState({
      from: sq,
      code,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) return;
    const dx = Math.abs(e.clientX - dragState.x);
    const dy = Math.abs(e.clientY - dragState.y);
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            moved: prev.moved || dx > 4 || dy > 4,
          }
        : null
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) return;
    const targetSq = getSquareFromPointer(e.clientX, e.clientY);
    const fromSq = dragState.from;
    const didMove = dragState.moved;
    setDragState(null);

    if (didMove) {
      didDragRef.current = true;
      selectOnDownRef.current = null;
      if (targetSq && targetSq !== fromSq) {
        if (legalTargets.has(targetSq)) {
          tryMove(fromSq, targetSq);
        }
      }
    }
  };

  const boardArr = game.board();

  return (
    <div
      className="board-shell"
      ref={boardRef}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setDragState(null)}
    >
      <div className="board-grid">
        {orderedRanks.map((rank, rIdx) =>
          orderedFiles.map((file, fIdx) => {
            const sq = `${file}${rank}` as Square;
            const fileNum = file.charCodeAt(0) - 97;
            const rankNum = 8 - parseInt(rank, 10);
            const isLight = (fileNum + rankNum) % 2 === 0;
            const piece = boardArr[rankNum][fileNum];
            const pieceCode = piece ? `${piece.color}${piece.type.toUpperCase()}` : null;
            const isLast = Boolean(
              lastMove && (lastMove.from === sq || lastMove.to === sq)
            );
            const isSelected = selectedSquare === sq;
            const isCheck = checkSquare === sq;
            const isLegalTarget = legalTargets.has(sq);
            const isCaptureTarget = legalTargets.get(sq) === true;
            const patternHl = highlightMap.get(sq);
            const ctrl = squareControl ? squareControl[sq] : null;
            const diff = ctrl ? ctrl.whiteAttackers - ctrl.blackAttackers : 0;

            let heatmapBg = '';
            if (ctrl) {
              if (diff > 0) {
                const alpha = Math.min(0.54, 0.16 + diff * 0.12);
                heatmapBg = `rgba(40, 128, 86, ${alpha.toFixed(2)})`;
              } else if (diff < 0) {
                const alpha = Math.min(0.54, 0.16 + Math.abs(diff) * 0.12);
                heatmapBg = `rgba(184, 59, 46, ${alpha.toFixed(2)})`;
              } else if (ctrl.whiteAttackers > 0 && ctrl.blackAttackers > 0) {
                heatmapBg = 'rgba(182, 132, 45, 0.34)';
              }
            }

            const isDraggingThis = dragState?.moved && dragState.from === sq;

            return (
              <div
                key={sq}
                id={`sq-${sq}`}
                className={`board-square ${isLight ? 'light' : 'dark'} ${
                  isLast ? 'last-move' : ''
                } ${isSelected ? 'selected' : ''} ${isCheck ? 'in-check' : ''}`}
                onClick={() => handleSquareClick(sq)}
                aria-label={`Square ${sq}`}
              >
                {showHeatmap && heatmapBg && (
                  <div
                    className="sq-heatmap-overlay"
                    style={{ background: heatmapBg }}
                  />
                )}

                {showHeatmap && ctrl && (ctrl.whiteAttackers > 0 || ctrl.blackAttackers > 0) && (
                  <span className="heatmap-badge">
                    {ctrl.whiteAttackers}/{ctrl.blackAttackers}
                  </span>
                )}

                {patternHl && (
                  <div className={`sq-pattern-overlay ${patternHl.type}`} />
                )}

                {patternHl?.label && (
                  <span className="sq-pattern-label">{patternHl.label}</span>
                )}

                {fIdx === 0 && <span className="coord coord-rank">{rank}</span>}
                {rIdx === 7 && <span className="coord coord-file">{file}</span>}

                {pieceCode && (
                  <div
                    className="piece-wrap"
                    style={{ opacity: isDraggingThis ? 0.25 : 1 }}
                    onPointerDown={(e) => handlePointerDown(e, sq, pieceCode)}
                  >
                    <ChessPiece code={pieceCode} className="piece-svg" />
                  </div>
                )}

                {isLegalTarget && !isCaptureTarget && <div className="legal-dot" />}
                {isLegalTarget && isCaptureTarget && <div className="legal-ring" />}
              </div>
            );
          })
        )}
      </div>

      {/* SVG Arrow Layer */}
      {arrows.length > 0 && (
        <svg
          className="board-arrows-svg"
          viewBox="0 0 800 800"
          aria-hidden="true"
        >
          <defs>
            {(Object.keys(ARROW_COLORS) as ArrowColor[]).map((colorKey) => (
              <marker
                key={colorKey}
                id={`arrow-head-${colorKey}`}
                markerWidth="4.2"
                markerHeight="4.2"
                refX="2.7"
                refY="2.1"
                orient="auto"
              >
                <path
                  d="M0.3,0.3 L3.9,2.1 L0.3,3.9 z"
                  fill={ARROW_COLORS[colorKey]}
                />
              </marker>
            ))}
          </defs>
          {arrows.map((arrow, idx) => {
            const from = squareToGrid(arrow.from, orientation);
            const to = squareToGrid(arrow.to, orientation);
            const x1 = from.col * 100 + 50;
            const y1 = from.row * 100 + 50;
            const x2 = to.col * 100 + 50;
            const y2 = to.row * 100 + 50;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy) || 1;
            const trimStart = 18;
            const trimEnd = 24;
            const sx = x1 + (dx / len) * trimStart;
            const sy = y1 + (dy / len) * trimStart;
            const ex = x2 - (dx / len) * trimEnd;
            const ey = y2 - (dy / len) * trimEnd;

            return (
              <line
                key={`${arrow.from}-${arrow.to}-${idx}`}
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke={ARROW_COLORS[arrow.color]}
                strokeWidth="12"
                strokeLinecap="round"
                markerEnd={`url(#arrow-head-${arrow.color})`}
              />
            );
          })}
        </svg>
      )}

      {/* Dragging ghost piece */}
      {dragState && dragState.moved && (
        <div
          className="drag-ghost"
          style={{
            left: dragState.x,
            top: dragState.y,
            width: 68,
            height: 68,
          }}
        >
          <ChessPiece code={dragState.code} className="piece-svg" />
        </div>
      )}

      {/* Pawn promotion picker */}
      {pendingPromotion && (
        <div className="promo-overlay">
          <div className="promo-card">
            <div className="promo-title">Promote Pawn To</div>
            <div className="promo-options">
              {(['q', 'r', 'b', 'n'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  id={`promo-${p}`}
                  className="promo-choice"
                  onClick={() => handlePromotionPick(p)}
                  aria-label={`Promote to ${p}`}
                >
                  <ChessPiece
                    code={`${pendingPromotion.color}${p.toUpperCase()}`}
                    className="piece-svg"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
