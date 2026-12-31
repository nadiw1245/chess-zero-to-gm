import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  Cpu,
  Eye,
  FlipVertical2,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import type { AiDifficulty } from '../types/chess';
import { getBestMove, getMaterialDiff, safeLoadChess } from '../utils/chessEngine';
import { playCapture, playCheck, playMove, playVictory } from '../utils/sound';
import { ChessBoard } from './ChessBoard';
import { ChessPiece } from './ChessPieces';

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

export const SandboxSimulator: React.FC = () => {
  const [fen, setFen] = useState(PRESETS[0].fen);
  const [baseFen, setBaseFen] = useState(PRESETS[0].fen);
  const [history, setHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [opponent, setOpponent] = useState<AiDifficulty>('club');
  const [playerSide, setPlayerSide] = useState<'white' | 'black'>('white');
  const [flipped, setFlipped] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [fenInput, setFenInput] = useState(PRESETS[0].fen);
  const [fenError, setFenError] = useState('');
  const aiTimerRef = useRef<number | null>(null);

  const game = useMemo(() => safeLoadChess(fen), [fen]);
  const material = useMemo(() => getMaterialDiff(fen), [fen]);

  const playSfx = (san: string) => {
    if (san.includes('#')) playVictory();
    else if (san.includes('+')) playCheck();
    else if (san.includes('x')) playCapture();
    else playMove();
  };

  // Trigger AI response when it's AI's turn
  useEffect(() => {
    if (aiTimerRef.current) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (opponent === 'human' || game.isGameOver()) {
      setThinking(false);
      return;
    }

    const aiColor = playerSide === 'white' ? 'b' : 'w';
    if (game.turn() !== aiColor) {
      setThinking(false);
      return;
    }

    setThinking(true);
    aiTimerRef.current = window.setTimeout(() => {
      const san = getBestMove(fen, opponent);
      if (san) {
        const g = safeLoadChess(fen);
        try {
          const mv = g.move(san);
          if (mv) {
            setFen(g.fen());
            setLastMove({ from: mv.from, to: mv.to });
            setHistory((h) => [...h, mv.san]);
            playSfx(mv.san);
          }
        } catch {
          // Safe guard
        }
      }
      setThinking(false);
    }, 320);

    return () => {
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    };
  }, [fen, opponent, playerSide, game]);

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

    setFen(g.fen());
    setLastMove({ from: mv.from, to: mv.to });
    setHistory((h) => [...h, mv.san]);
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
    setFen(nextFen.trim());
    setBaseFen(nextFen.trim());
    setFenInput(nextFen.trim());
    setHistory([]);
    setLastMove(null);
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
    setHistory(nextHist);
    setFen(g.fen());
    setLastMove(last);
  };

  const handleReset = () => {
    setFen(baseFen);
    setHistory([]);
    setLastMove(null);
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

        <ChessBoard
          fen={fen}
          orientation={orientation}
          interactive={!thinking && !game.isGameOver()}
          lastMove={lastMove}
          showHeatmap={showHeatmap}
          onMove={handleMove}
        />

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
          </div>
          <div className="utility-group">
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

        {showHeatmap && (
          <div className="heatmap-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'rgba(40, 128, 86, 0.5)' }} />
              White controls
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'rgba(182, 132, 45, 0.45)' }} />
              Contested
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'rgba(184, 59, 46, 0.5)' }} />
              Black controls
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>W/B attackers</span>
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
            Spar against the built-in Coach AI, load classic grandmaster positions, or inspect live square control with the Vision Heatmap.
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
                  onClick={() => setOpponent(opt.id)}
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
            <span className="control-label">Load Custom FEN</span>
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
            {fenError && (
              <span style={{ fontSize: '0.78rem', color: 'var(--crimson)' }}>{fenError}</span>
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
