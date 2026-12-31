import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  Check,
  Copy,
  Cpu,
  Eye,
  FlipVertical2,
  Lightbulb,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import type { AiDifficulty, BoardArrow, BoardTheme, BoardViewMode } from '../types/chess';
import {
  getBestMoveVerbose,
  getMaterialDiff,
  safeLoadChess,
} from '../utils/chessEngine';
import { playCapture, playCheck, playMove, playVictory } from '../utils/sound';
import { ChessBoard } from './ChessBoard';
import { ChessBoard3D } from './ChessBoard3D';
import { ChessPiece } from './ChessPieces';
import { EvalBar } from './EvalBar';

interface SandboxSimulatorProps {
  boardTheme: BoardTheme;
  boardViewMode: BoardViewMode;
  onChangeBoardViewMode: (mode: BoardViewMode) => void;
}

interface Preset {
  id: string;
  label: string;
  tag: string;
  fen: string;
}

const PRESETS: Preset[] = [
  {
    id: 'start',
    label: 'Starting Position',
    tag: 'Classic',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  },
  {
    id: 'italian',
    label: 'Italian Game (Giuoco Piano)',
    tag: 'Opening',
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 5',
  },
  {
    id: 'najdorf',
    label: 'Sicilian Najdorf',
    tag: 'Sharp',
    fen: 'rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6',
  },
  {
    id: 'lucena',
    label: 'Lucena Bridge Endgame',
    tag: 'GM Drill',
    fen: '3K4/1k1P4/8/8/8/8/4r3/2R5 w - - 0 1',
  },
  {
    id: 'kqmate',
    label: 'King & Queen Mate Drill',
    tag: 'Endgame',
    fen: '4k3/8/8/8/8/8/3Q4/4K3 w - - 0 1',
  },
];

function formatPgn(moves: string[]): string {
  const parts: string[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    const num = Math.floor(i / 2) + 1;
    parts.push(
      moves[i + 1] ? `${num}. ${moves[i]} ${moves[i + 1]}` : `${num}. ${moves[i]}`
    );
  }
  return parts.join(' ');
}

export const SandboxSimulator: React.FC<SandboxSimulatorProps> = ({
  boardTheme,
  boardViewMode,
  onChangeBoardViewMode,
}) => {
  const [fen, setFen] = useState(PRESETS[0].fen);
  const [baseFen, setBaseFen] = useState(PRESETS[0].fen);
  const [history, setHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [opponent, setOpponent] = useState<AiDifficulty>('club');
  const [playerSide, setPlayerSide] = useState<'white' | 'black'>('white');
  const [flipped, setFlipped] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [fenInput, setFenInput] = useState(PRESETS[0].fen);
  const [fenError, setFenError] = useState('');
  const [coachHint, setCoachHint] = useState<{
    san: string;
    arrow: BoardArrow;
  } | null>(null);
  const [copiedType, setCopiedType] = useState<'fen' | 'pgn' | null>(null);
  const aiTimerRef = useRef<number | null>(null);

  const game = useMemo(() => safeLoadChess(fen), [fen]);
  const material = useMemo(() => getMaterialDiff(fen), [fen]);

  // Derived synchronously — zero setState-in-effect warnings!
  const aiColor = playerSide === 'white' ? 'b' : 'w';
  const thinking =
    opponent !== 'human' && !game.isGameOver() && game.turn() === aiColor;

  const playSfx = (san: string) => {
    if (san.includes('#')) playVictory();
    else if (san.includes('+')) playCheck();
    else if (san.includes('x')) playCapture();
    else playMove();
  };

  // Trigger AI response when it's AI's turn
  useEffect(() => {
    if (opponent === 'human' || !thinking) return;

    aiTimerRef.current = window.setTimeout(() => {
      const best = getBestMoveVerbose(fen, opponent);
      if (best) {
        const g = safeLoadChess(fen);
        try {
          const mv = g.move(best.san);
          if (mv) {
            setFen(g.fen());
            setFenInput(g.fen());
            setLastMove({ from: mv.from, to: mv.to });
            setHistory((h) => [...h, mv.san]);
            setCoachHint(null);
            playSfx(mv.san);
          }
        } catch {
          // Safe guard
        }
      }
    }, 320);

    return () => {
      if (aiTimerRef.current) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [fen, opponent, thinking]);

  const handleMove = (move: {
    from: string;
    to: string;
    promotion?: string;
  }): boolean => {
    if (thinking || game.isGameOver()) return false;
    if (opponent !== 'human') {
      const humanColor = playerSide === 'white' ? 'w' : 'b';
      if (game.turn() !== humanColor) return false;
    }

    const g = safeLoadChess(fen);
    let mv;
    try {
      mv = g.move({ from: move.from, to: move.to, promotion: move.promotion });
    } catch {
      return false;
    }
    if (!mv) return false;

    const nextFen = g.fen();
    setFen(nextFen);
    setFenInput(nextFen);
    setLastMove({ from: mv.from, to: mv.to });
    setHistory((h) => [...h, mv.san]);
    setCoachHint(null);
    playSfx(mv.san);
    return true;
  };

  const handleLoadFen = (nextFen: string) => {
    try {
      new Chess(nextFen.trim());
    } catch {
      setFenError('Invalid FEN string. Check piece placement and turn field.');
      return;
    }
    setFenError('');
    const clean = nextFen.trim();
    setFen(clean);
    setBaseFen(clean);
    setFenInput(clean);
    setHistory([]);
    setLastMove(null);
    setCoachHint(null);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const stepsBack = opponent !== 'human' && history.length >= 2 ? 2 : 1;
    const nextHist = history.slice(0, -stepsBack);
    const g = safeLoadChess(baseFen);
    let last: { from: string; to: string } | null = null;
    for (const san of nextHist) {
      try {
        const m = g.move(san);
        if (m) last = { from: m.from, to: m.to };
      } catch {
        break;
      }
    }
    const nextFen = g.fen();
    setHistory(nextHist);
    setFen(nextFen);
    setFenInput(nextFen);
    setLastMove(last);
    setCoachHint(null);
  };

  const handleReset = () => {
    setFen(baseFen);
    setFenInput(baseFen);
    setHistory([]);
    setLastMove(null);
    setCoachHint(null);
  };

  const handleCoachHint = () => {
    if (thinking || game.isGameOver()) return;
    const best = getBestMoveVerbose(fen, 'master');
    if (best) {
      setCoachHint({
        san: best.san,
        arrow: { from: best.from, to: best.to, color: 'gold' },
      });
    }
  };

  const handleCopy = (kind: 'fen' | 'pgn') => {
    const text = kind === 'fen' ? fen : formatPgn(history);
    if (!text) return;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedType(kind);
    window.setTimeout(() => setCopiedType(null), 1600);
  };

  const orientation =
    playerSide === 'white' ? (flipped ? 'black' : 'white') : flipped ? 'white' : 'black';

  let statusText = `${game.turn() === 'w' ? 'White' : 'Black'} to move`;
  let statusClass = '';
  if (game.isCheckmate()) {
    statusText = `Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} wins.`;
    statusClass = 'over';
  } else if (game.isStalemate()) {
    statusText = 'Draw by Stalemate.';
    statusClass = 'over';
  } else if (game.isDraw()) {
    statusText = 'Draw.';
    statusClass = 'over';
  } else if (thinking) {
    statusText = 'Coach AI is thinking...';
  } else if (game.isCheck()) {
    statusText = `${game.turn() === 'w' ? 'White' : 'Black'} is in CHECK!`;
    statusClass = 'check';
  }

  const renderMaterialStrip = (side: 'white' | 'black') => {
    const captured = side === 'white' ? material.whiteCaptured : material.blackCaptured;
    const adv =
      side === 'white'
        ? material.balance > 0
          ? `+${material.balance}`
          : ''
        : material.balance < 0
          ? `+${Math.abs(material.balance)}`
          : '';
    const isTurn =
      (side === 'white' && game.turn() === 'w') ||
      (side === 'black' && game.turn() === 'b');

    return (
      <div className="material-strip">
        <div className="player-tag">
          <span className={`turn-dot ${isTurn ? 'active' : ''}`} />
          <span>
            {side === 'white' ? 'White' : 'Black'}
            {opponent !== 'human' &&
              ((side === 'white' && playerSide === 'black') ||
                (side === 'black' && playerSide === 'white')) &&
              ` · AI (${opponent})`}
          </span>
        </div>
        <div className="captured-pieces">
          {captured.map((code, i) => (
            <span key={`${code}-${i}`} className="captured-piece-icon">
              <ChessPiece code={code} className="piece-svg" />
            </span>
          ))}
          {adv && <span className="mat-advantage">{adv}</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="studio-layout">
      <div className="board-column">
        {renderMaterialStrip(orientation === 'white' ? 'black' : 'white')}

        <div className="board-with-eval">
          <EvalBar fen={fen} orientation={orientation} />
          {boardViewMode === '3d' ? (
            <ChessBoard3D
              fen={fen}
              boardTheme={boardTheme}
              orientation={orientation}
              interactive={!thinking && !game.isGameOver()}
              lastMove={lastMove}
              arrows={coachHint ? [coachHint.arrow] : []}
              showHeatmap={showHeatmap}
              onMove={handleMove}
            />
          ) : (
            <ChessBoard
              fen={fen}
              orientation={orientation}
              interactive={!thinking && !game.isGameOver()}
              lastMove={lastMove}
              arrows={coachHint ? [coachHint.arrow] : []}
              showHeatmap={showHeatmap}
              onMove={handleMove}
            />
          )}
        </div>

        {renderMaterialStrip(orientation)}

        <div className="board-toolbar">
          <div className="playback-group">
            <button
              type="button"
              id="sim-undo-btn"
              className="ctrl-btn"
              onClick={handleUndo}
              disabled={history.length === 0}
            >
              <Undo2 size={14} />
              <span>Undo</span>
            </button>
            <button
              type="button"
              id="sim-reset-btn"
              className="ctrl-btn"
              onClick={handleReset}
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
            <button
              type="button"
              id="sim-coach-hint-btn"
              className={`ctrl-btn ${coachHint ? 'active' : ''}`}
              onClick={handleCoachHint}
              disabled={thinking || game.isGameOver()}
              title="Highlight the engine's recommended move"
            >
              <Lightbulb size={14} />
              <span>Best Move</span>
            </button>
          </div>
          <div className="utility-group">
            <button
              type="button"
              id="sim-3d-toggle-btn"
              className={`ctrl-btn ${boardViewMode === '3d' ? 'active' : ''}`}
              onClick={() => onChangeBoardViewMode(boardViewMode === '3d' ? '2d' : '3d')}
              title="Toggle 2D / 3D Sculpted Board"
            >
              <span>{boardViewMode === '3d' ? '3D' : '2D'}</span>
            </button>
            <button
              type="button"
              id="sim-heatmap-btn"
              className={`ctrl-btn ${showHeatmap ? 'active' : ''}`}
              onClick={() => setShowHeatmap((v) => !v)}
            >
              <Eye size={14} />
              <span>Vision</span>
            </button>
            <button
              type="button"
              id="sim-flip-btn"
              className="ctrl-btn"
              onClick={() => setFlipped((v) => !v)}
            >
              <FlipVertical2 size={14} />
              <span>Flip</span>
            </button>
          </div>
        </div>

        {coachHint && (
          <div className="coach-hint-box" id="sim-coach-hint-box">
            <Lightbulb size={15} style={{ color: 'var(--gold)', flexShrink: 0 }} />
            <span>
              Coach suggests <strong>{coachHint.san}</strong> ({coachHint.arrow.from} →{' '}
              {coachHint.arrow.to}) — shown with the gold arrow.
            </span>
          </div>
        )}

        {showHeatmap && (
          <div className="heatmap-legend">
            <span className="legend-item">
              <span
                className="legend-swatch"
                style={{ background: 'rgba(40, 128, 86, 0.5)' }}
              />
              White controls
            </span>
            <span className="legend-item">
              <span
                className="legend-swatch"
                style={{ background: 'rgba(182, 132, 45, 0.45)' }}
              />
              Contested
            </span>
            <span className="legend-item">
              <span
                className="legend-swatch"
                style={{ background: 'rgba(184, 59, 46, 0.5)' }}
              />
              Black controls
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>
              W/B attackers
            </span>
          </div>
        )}
      </div>

      <aside className="studio-panel">
        <div className="panel-header">
          <div className="lesson-breadcrumb">
            <Cpu size={13} />
            <span>Free Practice & Analysis Board</span>
          </div>
          <h1 className="panel-title">Chess Simulator</h1>
          <p className="panel-subtitle">
            Spar against the built-in Coach AI, request Best Move arrows, load classic positions, or inspect live square control.
          </p>
        </div>

        <div className="panel-body">
          <div className={`game-status-banner ${statusClass}`}>
            <span>{statusText}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}>
              {history.length} ply
            </span>
          </div>

          <div className="control-field">
            <span className="control-label">Opponent</span>
            <div className="segmented-4">
              {(
                [
                  { id: 'human', label: '2-Player Pass' },
                  { id: 'beginner', label: 'AI Beginner (400)' },
                  { id: 'club', label: 'AI Club (1100)' },
                  { id: 'master', label: 'AI Master (1700)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  id={`ai-opt-${opt.id}`}
                  className={`seg-btn ${opponent === opt.id ? 'active' : ''}`}
                  onClick={() => {
                    setOpponent(opt.id);
                    setCoachHint(null);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {opponent !== 'human' && (
            <div className="control-field">
              <span className="control-label">Play As</span>
              <div className="segmented">
                <button
                  type="button"
                  id="side-white-btn"
                  className={`seg-btn ${playerSide === 'white' ? 'active' : ''}`}
                  onClick={() => {
                    setPlayerSide('white');
                    setFlipped(false);
                    setCoachHint(null);
                  }}
                >
                  White Pieces
                </button>
                <button
                  type="button"
                  id="side-black-btn"
                  className={`seg-btn ${playerSide === 'black' ? 'active' : ''}`}
                  onClick={() => {
                    setPlayerSide('black');
                    setFlipped(false);
                    setCoachHint(null);
                  }}
                >
                  Black Pieces
                </button>
              </div>
            </div>
          )}

          <div className="control-field">
            <span className="control-label">Quick Pattern Presets</span>
            <div className="preset-list">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  id={`preset-${p.id}`}
                  className="preset-btn"
                  onClick={() => handleLoadFen(p.fen)}
                >
                  <span>{p.label}</span>
                  <span className="preset-tag">{p.tag}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="control-field">
            <span className="control-label">FEN Position & Export</span>
            <div className="fen-row">
              <input
                type="text"
                className="text-input"
                value={fenInput}
                onChange={(e) => setFenInput(e.target.value)}
                aria-label="Custom FEN string"
                placeholder="Paste FEN..."
              />
              <button
                type="button"
                id="load-fen-btn"
                className="btn-secondary btn-sm"
                onClick={() => handleLoadFen(fenInput)}
              >
                Load
              </button>
            </div>
            <div className="copy-row">
              <button
                type="button"
                id="sim-copy-fen-btn"
                className="btn-ghost btn-sm"
                onClick={() => handleCopy('fen')}
              >
                {copiedType === 'fen' ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedType === 'fen' ? 'Copied FEN' : 'Copy FEN'}</span>
              </button>
              <button
                type="button"
                id="sim-copy-pgn-btn"
                className="btn-ghost btn-sm"
                disabled={history.length === 0}
                onClick={() => handleCopy('pgn')}
              >
                {copiedType === 'pgn' ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedType === 'pgn' ? 'Copied PGN' : 'Copy PGN'}</span>
              </button>
            </div>
            {fenError && (
              <span style={{ fontSize: '0.78rem', color: 'var(--crimson)' }}>
                {fenError}
              </span>
            )}
          </div>

          <div className="control-field">
            <span className="control-label">Move History</span>
            <div className="move-strip">
              {history.length === 0 ? (
                <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  Make your first move on the board!
                </span>
              ) : (
                history.map((m, i) => (
                  <span key={`${m}-${i}`} className="move-chip">
                    {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}
                    {m}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
