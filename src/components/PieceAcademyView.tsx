import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Compass,
  Grid,
  Lightbulb,
  RotateCcw,
  Shield,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import {
  CHESS_RULES_SECTIONS,
  NOTATION_CHEAT_EXAMPLES,
  PIECE_PROFILES,
} from '../data/pieceGuide';
import type {
  BoardTheme,
  BoardViewMode,
  PieceKind,
  PieceProfile,
} from '../types/chess';
import { safeLoadChess } from '../utils/chessEngine';
import {
  playCapture,
  playCheck,
  playError,
  playMove,
  playSuccess,
  playVictory,
} from '../utils/sound';
import { ChessBoard } from './ChessBoard';
import { ChessBoard3D } from './ChessBoard3D';
import { ChessPiece } from './ChessPieces';
import { Piece3DViewer } from './Piece3DViewer';

type AcademyTab = 'meet' | 'rules' | 'qualities';
type PlayMode = 'playground' | 'trial';

interface PieceAcademyViewProps {
  initialPieceKind?: PieceKind;
  completedPieceKinds: PieceKind[];
  boardTheme: BoardTheme;
  boardViewMode: BoardViewMode;
  onChangeBoardViewMode: (mode: BoardViewMode) => void;
  onSelectPieceChange: (kind: PieceKind) => void;
  onMarkPieceComplete: (kind: PieceKind) => void;
  onStartCurriculum: () => void;
  onOpenSimulator: () => void;
}

const STAT_META = [
  { key: 'mobility', label: 'Mobility', icon: Zap },
  { key: 'attack', label: 'Attack Power', icon: Target },
  { key: 'defense', label: 'Defense & Shelter', icon: Shield },
  { key: 'endgame', label: 'Endgame Strength', icon: Sparkles },
] as const;

export const PieceAcademyView: React.FC<PieceAcademyViewProps> = ({
  initialPieceKind = 'p',
  completedPieceKinds,
  boardTheme,
  boardViewMode,
  onChangeBoardViewMode,
  onSelectPieceChange,
  onMarkPieceComplete,
  onStartCurriculum,
  onOpenSimulator,
}) => {
  const [tab, setTab] = useState<AcademyTab>('meet');
  const [activeKind, setActiveKind] = useState<PieceKind>(initialPieceKind);
  const [playMode, setPlayMode] = useState<PlayMode>('playground');

  const profile: PieceProfile = useMemo(
    () =>
      PIECE_PROFILES.find((p) => p.kind === activeKind) ?? PIECE_PROFILES[0],
    [activeKind]
  );

  // Per-selection board state (reset cleanly inside switch handlers — zero setState in effects)
  const [pgFen, setPgFen] = useState(profile.sandboxFen);
  const [pgLastMove, setPgLastMove] = useState<{ from: string; to: string } | null>(null);
  const [pgMoves, setPgMoves] = useState<string[]>([]);

  const [trialFen, setTrialFen] = useState(profile.trialFen);
  const [trialLastMove, setTrialLastMove] = useState<{ from: string; to: string } | null>(null);
  const [trialTurnIdx, setTrialTurnIdx] = useState(0);
  const [trialDone, setTrialDone] = useState(false);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [waitingReply, setWaitingReply] = useState(false);
  const [trialFeedback, setTrialFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const completedSet = useMemo(
    () => new Set(completedPieceKinds),
    [completedPieceKinds]
  );

  const resetForProfile = (p: PieceProfile) => {
    setPgFen(p.sandboxFen);
    setPgLastMove(null);
    setPgMoves([]);
    setTrialFen(p.trialFen);
    setTrialLastMove(null);
    setTrialTurnIdx(0);
    setTrialDone(false);
    setHintLevel(0);
    setWaitingReply(false);
    setTrialFeedback(null);
  };

  const selectCharacter = (kind: PieceKind) => {
    const next = PIECE_PROFILES.find((p) => p.kind === kind) ?? PIECE_PROFILES[0];
    setActiveKind(next.kind);
    onSelectPieceChange(next.kind);
    resetForProfile(next);
    setTab('meet');
  };

  const playSfx = (san: string) => {
    if (san.includes('#')) playVictory();
    else if (san.includes('+')) playCheck();
    else if (san.includes('x')) playCapture();
    else playMove();
  };

  const handlePlaygroundMove = (move: {
    from: string;
    to: string;
    promotion?: string;
  }): boolean => {
    const g = safeLoadChess(pgFen);
    let mv;
    try {
      mv = g.move({ from: move.from, to: move.to, promotion: move.promotion });
    } catch {
      return false;
    }
    if (!mv) return false;

    // Flip turn back to White in Playground so beginners can keep exploring the hero piece freely!
    const parts = g.fen().split(' ');
    parts[1] = 'w';
    parts[3] = '-';
    const nextFen = parts.join(' ');
    try {
      const check = safeLoadChess(nextFen);
      setPgFen(check.isGameOver() ? g.fen() : nextFen);
    } catch {
      setPgFen(g.fen());
    }
    setPgLastMove({ from: mv.from, to: mv.to });
    setPgMoves((prev) => [...prev, mv.san]);
    playSfx(mv.san);
    return true;
  };

  const handleTrialMove = (move: {
    from: string;
    to: string;
    promotion?: string;
  }): boolean => {
    if (trialDone || waitingReply) return false;
    const currentTurn = profile.trialTurns[trialTurnIdx];
    if (!currentTurn) return false;

    const g = safeLoadChess(trialFen);
    let played;
    try {
      played = g.move({ from: move.from, to: move.to, promotion: move.promotion });
    } catch {
      return false;
    }
    if (!played) return false;

    const normalize = (s: string) => s.replace(/[+#!?]/g, '');
    const isMatch = currentTurn.playerMoves.some(
      (cand) => cand === played.san || normalize(cand) === normalize(played.san)
    );

    if (!isMatch) {
      playError();
      setTrialFeedback({
        type: 'error',
        text:
          currentTurn.wrongMoveHint ||
          `"${played.san}" isn’t quite right. Try again or press Hint!`,
      });
      return false;
    }

    const nextFen = g.fen();
    setTrialFen(nextFen);
    setTrialLastMove({ from: played.from, to: played.to });
    setHintLevel(0);

    if (currentTurn.opponentReply) {
      playSuccess();
      setTrialFeedback({
        type: 'info',
        text: `${currentTurn.successNote} Watching opponent reply...`,
      });
      setWaitingReply(true);
      window.setTimeout(() => {
        const gReply = safeLoadChess(nextFen);
        try {
          const reply = gReply.move(currentTurn.opponentReply!);
          if (reply) {
            setTrialFen(gReply.fen());
            setTrialLastMove({ from: reply.from, to: reply.to });
            playSfx(reply.san);
          }
        } catch {
          // safe guard
        }
        setWaitingReply(false);
        const nextIdx = trialTurnIdx + 1;
        if (nextIdx >= profile.trialTurns.length) {
          setTrialDone(true);
          onMarkPieceComplete(profile.kind);
          playVictory();
          setTrialFeedback({
            type: 'success',
            text: `${profile.name} Mastered! ${currentTurn.successNote}`,
          });
        } else {
          setTrialTurnIdx(nextIdx);
          setTrialFeedback({
            type: 'success',
            text: `${currentTurn.successNote} Now finish Step ${nextIdx + 1}!`,
          });
        }
      }, 650);
    } else {
      const nextIdx = trialTurnIdx + 1;
      if (nextIdx >= profile.trialTurns.length) {
        setTrialDone(true);
        onMarkPieceComplete(profile.kind);
        playVictory();
        setTrialFeedback({
          type: 'success',
          text: `${profile.name} Mastered! ${currentTurn.successNote}`,
        });
      } else {
        playSuccess();
        setTrialTurnIdx(nextIdx);
        setTrialFeedback({
          type: 'success',
          text: currentTurn.successNote,
        });
      }
    }
    return true;
  };

  const activeIdx = PIECE_PROFILES.findIndex((p) => p.kind === profile.kind);
  const nextProfile =
    activeIdx < PIECE_PROFILES.length - 1
      ? PIECE_PROFILES[activeIdx + 1]
      : null;

  const isTrial = playMode === 'trial';
  const currentTurn = profile.trialTurns[trialTurnIdx];
  const boardFen = isTrial ? trialFen : pgFen;
  const boardLastMove = isTrial ? trialLastMove : pgLastMove;
  const boardArrows =
    isTrial && hintLevel === 2 && currentTurn?.hintArrow
      ? [currentTurn.hintArrow]
      : [];
  const boardHighlights = isTrial
    ? hintLevel >= 1 && currentTurn?.hintPiece
      ? [{ square: currentTurn.hintPiece, type: 'target' as const, label: 'Move' }]
      : []
    : pgMoves.length === 0
      ? [{ square: profile.sandboxFocusSquare, type: 'key' as const, label: 'Click' }]
      : [];

  return (
    <div className="academy-view">
      {/* Header Banner */}
      <section className="academy-hero">
        <div>
          <div className="hero-eyebrow">Zero-Knowledge Starter Academy · 3D & Playable</div>
          <h1 className="academy-title">Meet Every Chess Character in 3D</h1>
          <p className="academy-lead">
            Never played chess before? Start right here. Inspect every piece as a sculpted 3D
            model, learn its qualities and official rules one by one, and play it directly on
            the board until it feels second nature.
          </p>
        </div>
        <div className="academy-progress-pill">
          <Box size={16} style={{ color: 'var(--emerald)' }} />
          <span>
            <strong>{completedPieceKinds.length}/6</strong> Characters Mastered
          </span>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="academy-tabs" role="tablist" aria-label="Piece Academy sections">
        <button
          type="button"
          id="academy-tab-meet"
          className={`academy-tab ${tab === 'meet' ? 'active' : ''}`}
          onClick={() => setTab('meet')}
        >
          <Box size={15} />
          <span>Meet Every Piece (3D)</span>
        </button>
        <button
          type="button"
          id="academy-tab-rules"
          className={`academy-tab ${tab === 'rules' ? 'active' : ''}`}
          onClick={() => setTab('rules')}
        >
          <BookOpen size={15} />
          <span>Complete Chess Rules</span>
        </button>
        <button
          type="button"
          id="academy-tab-qualities"
          className={`academy-tab ${tab === 'qualities' ? 'active' : ''}`}
          onClick={() => setTab('qualities')}
        >
          <Grid size={15} />
          <span>Qualities & Comparison</span>
        </button>
      </div>

      {/* TAB 1: MEET EVERY PIECE */}
      {tab === 'meet' && (
        <div>
          {/* 6-Piece Character Rail */}
          <div className="piece-rail" role="tablist" aria-label="Select chess character">
            {PIECE_PROFILES.map((p, idx) => {
              const isSelected = p.kind === profile.kind;
              const isDone = completedSet.has(p.kind);
              return (
                <button
                  key={p.kind}
                  type="button"
                  id={`piece-select-${p.kind}`}
                  className={`piece-rail-btn ${isSelected ? 'active' : ''} ${
                    isDone ? 'done' : ''
                  }`}
                  onClick={() => selectCharacter(p.kind)}
                >
                  <div className="piece-rail-icon">
                    <ChessPiece code={p.code} className="piece-svg" />
                  </div>
                  <div className="piece-rail-meta">
                    <span className="piece-rail-order">0{idx + 1} · {p.valueLabel}</span>
                    <span className="piece-rail-name">{p.name}</span>
                  </div>
                  {isDone && (
                    <CheckCircle2
                      size={15}
                      className="piece-rail-check"
                      aria-label="Mastered"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* 2-Column 3D Showcase + Playable Board */}
          <div className="piece-showcase-grid">
            {/* Left: Sculpted 3D Studio + Qualities + Rules */}
            <div className="piece-info-col">
              <div className="studio-panel">
                <div className="panel-header">
                  <div className="lesson-meta-row">
                    <span className="tier-badge">{profile.valueLabel}</span>
                    <span className="lesson-breadcrumb">
                      Starts with {profile.startingCount} per player ·{' '}
                      {profile.canJump ? 'Can jump!' : 'Line/step mover'}
                    </span>
                  </div>
                  <h2 className="panel-title">
                    {profile.name} — <span className="epithet-muted">{profile.epithet}</span>
                  </h2>
                  {profile.historicOrigin && (
                    <div className="piece-origin-tag">
                      <span aria-hidden="true">♛</span> {profile.historicOrigin}
                    </div>
                  )}
                </div>

                <div className="panel-body">
                  <Piece3DViewer
                    kind={profile.kind}
                    label={profile.name}
                    initialFinish="ivory"
                  />

                  <p className="panel-subtitle" style={{ lineHeight: 1.58 }}>
                    {profile.story}
                  </p>

                  <div className="principle-box">
                    <span className="principle-label">How It Moves</span>
                    {profile.movementSummary}
                  </div>

                  {/* Quality Stat Bars */}
                  <div className="qualities-block">
                    <div className="control-label">Piece Qualities</div>
                    <div className="stat-bar-list">
                      {STAT_META.map(({ key, label, icon: Icon }) => {
                        const val = profile.stats[key];
                        return (
                          <div key={key} className="stat-bar-row">
                            <span className="stat-bar-label">
                              <Icon size={13} />
                              {label}
                            </span>
                            <div className="stat-bar-track">
                              <div
                                className="stat-bar-fill"
                                style={{ width: `${val}%` }}
                              />
                            </div>
                            <span className="stat-bar-num">{val}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Strengths & Weaknesses */}
                  <div className="sw-grid">
                    <div className="sw-card strengths">
                      <h4>Strengths</h4>
                      <ul>
                        {profile.strengths.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="sw-card weaknesses">
                      <h4>Weaknesses</h4>
                      <ul>
                        {profile.weaknesses.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Official Rules for This Piece */}
                  <div className="piece-rules-list">
                    <div className="control-label">Official Rules for the {profile.name}</div>
                    {profile.rules.map((r) => (
                      <div key={r.title} className="piece-rule-item">
                        <strong>{r.title}</strong>
                        <p>{r.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Playable Character Board (2D or 3D) */}
            <div className="piece-play-col">
              <div className="studio-panel">
                <div className="panel-header">
                  <div className="lesson-meta-row">
                    <div className="mode-pill-switch" role="group" aria-label="Board dimension">
                      <button
                        type="button"
                        id="academy-board-2d-btn"
                        className={`dim-btn ${boardViewMode === '2d' ? 'active' : ''}`}
                        onClick={() => onChangeBoardViewMode('2d')}
                      >
                        2D
                      </button>
                      <button
                        type="button"
                        id="academy-board-3d-btn"
                        className={`dim-btn ${boardViewMode === '3d' ? 'active' : ''}`}
                        onClick={() => onChangeBoardViewMode('3d')}
                      >
                        3D
                      </button>
                    </div>
                    <button
                      type="button"
                      id="piece-board-reset-btn"
                      className="btn-ghost btn-sm"
                      onClick={() => resetForProfile(profile)}
                    >
                      <RotateCcw size={14} />
                      <span>Reset Board</span>
                    </button>
                  </div>
                  <h3 className="panel-title" style={{ fontSize: '1.22rem' }}>
                    {isTrial ? profile.trialTitle : `Playable ${profile.name} Playground`}
                  </h3>
                  <p className="panel-subtitle">
                    {isTrial
                      ? trialDone
                        ? `Completed! You mastered the ${profile.name}.`
                        : currentTurn?.prompt
                      : profile.sandboxTip}
                  </p>
                </div>

                <div className="mode-tabs" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  <button
                    type="button"
                    id="piece-mode-playground"
                    className={`mode-tab ${playMode === 'playground' ? 'active' : ''}`}
                    onClick={() => setPlayMode('playground')}
                  >
                    <Compass size={14} />
                    <span>Move Playground</span>
                  </button>
                  <button
                    type="button"
                    id="piece-mode-trial"
                    className={`mode-tab ${playMode === 'trial' ? 'active' : ''}`}
                    onClick={() => setPlayMode('trial')}
                  >
                    <Target size={14} />
                    <span>Playable Trial</span>
                  </button>
                </div>

                <div className="panel-body">
                  {boardViewMode === '3d' ? (
                    <ChessBoard3D
                      fen={boardFen}
                      boardTheme={boardTheme}
                      orientation="white"
                      interactive={isTrial ? !trialDone && !waitingReply : true}
                      lastMove={boardLastMove}
                      arrows={boardArrows}
                      highlights={boardHighlights}
                      onMove={isTrial ? handleTrialMove : handlePlaygroundMove}
                    />
                  ) : (
                    <ChessBoard
                      fen={boardFen}
                      orientation="white"
                      interactive={isTrial ? !trialDone && !waitingReply : true}
                      lastMove={boardLastMove}
                      arrows={boardArrows}
                      highlights={boardHighlights}
                      onMove={isTrial ? handleTrialMove : handlePlaygroundMove}
                    />
                  )}

                  {isTrial ? (
                    <>
                      {trialFeedback && (
                        <div className={`practice-feedback ${trialFeedback.type}`}>
                          {trialFeedback.type === 'success' ? (
                            <CheckCircle2
                              size={17}
                              style={{ color: 'var(--emerald)', flexShrink: 0, marginTop: 2 }}
                            />
                          ) : trialFeedback.type === 'error' ? (
                            <AlertCircle
                              size={17}
                              style={{ color: 'var(--crimson)', flexShrink: 0, marginTop: 2 }}
                            />
                          ) : (
                            <Lightbulb
                              size={17}
                              style={{ color: 'var(--sky)', flexShrink: 0, marginTop: 2 }}
                            />
                          )}
                          <span>{trialFeedback.text}</span>
                        </div>
                      )}

                      <div className="practice-actions">
                        {!trialDone && (
                          <button
                            type="button"
                            id="piece-trial-hint-btn"
                            className="btn-secondary btn-sm"
                            onClick={() => setHintLevel((l) => (l === 0 ? 1 : 2))}
                          >
                            <Lightbulb size={14} />
                            <span>
                              {hintLevel === 0
                                ? 'Hint: Highlight Piece'
                                : hintLevel === 1
                                  ? 'Hint: Show Arrow'
                                  : 'Arrow Shown'}
                            </span>
                          </button>
                        )}
                        {nextProfile ? (
                          <button
                            type="button"
                            id="piece-next-char-btn"
                            className="btn-primary btn-sm"
                            onClick={() => {
                              selectCharacter(nextProfile.kind);
                              setPlayMode('playground');
                            }}
                          >
                            <span>Next: {nextProfile.name}</span>
                            <ArrowRight size={14} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            onClick={onStartCurriculum}
                          >
                            <span>Start Lesson 1</span>
                            <ArrowRight size={14} />
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="playground-footer-box">
                      <div>
                        <div className="move-strip-label">
                          Your Moves ({pgMoves.length})
                        </div>
                        <div className="move-strip">
                          {pgMoves.length === 0 ? (
                            <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                              Click the highlighted {profile.name} on{' '}
                              {profile.sandboxFocusSquare} to see all legal squares!
                            </span>
                          ) : (
                            pgMoves.map((m, i) => (
                              <span key={`${m}-${i}`} className="move-chip">
                                {m}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                      <div className="practice-actions">
                        <button
                          type="button"
                          id="start-piece-trial-cta"
                          className="btn-primary btn-sm"
                          onClick={() => setPlayMode('trial')}
                        >
                          <Target size={14} />
                          <span>Take the {profile.name} Trial</span>
                        </button>
                        {nextProfile && (
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => selectCharacter(nextProfile.kind)}
                          >
                            <span>Next: {nextProfile.name}</span>
                            <ArrowRight size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COMPLETE CHESS RULES */}
      {tab === 'rules' && (
        <div className="rules-hub">
          <div className="rules-grid">
            {CHESS_RULES_SECTIONS.map((sec) => (
              <article key={sec.id} className="rule-card">
                <div className="lesson-meta-row">
                  <span className="tier-badge">{sec.badge}</span>
                </div>
                <h2 className="rule-card-title">{sec.title}</h2>
                <p className="rule-card-summary">{sec.summary}</p>
                <ul className="rule-bullets">
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="principle-box">
                  <span className="principle-label">Quick Memory Rule</span>
                  {sec.memoryTip}
                </div>
              </article>
            ))}
          </div>

          <section className="notation-card">
            <div>
              <span className="control-label">Instant Cheat Sheet</span>
              <h2 className="panel-title" style={{ marginTop: '0.25rem' }}>
                Decode Chess Notation in Seconds
              </h2>
            </div>
            <div className="notation-grid">
              {NOTATION_CHEAT_EXAMPLES.map((item) => (
                <div key={item.san} className="notation-item">
                  <code className="notation-code">{item.san}</code>
                  <span>{item.meaning}</span>
                </div>
              ))}
            </div>
            <div className="practice-actions" style={{ marginTop: '0.5rem' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={onStartCurriculum}
              >
                <span>Start the 36-Lesson Path</span>
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={onOpenSimulator}
              >
                <span>Play on the 3D/2D Simulator</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: QUALITIES & COMPARISON MATRIX */}
      {tab === 'qualities' && (
        <div className="comparison-card">
          <div className="comparison-header">
            <div>
              <span className="control-label">All 6 Chess Characters</span>
              <h2 className="panel-title" style={{ marginTop: '0.25rem' }}>
                Piece Qualities & Comparison Matrix
              </h2>
              <p className="panel-subtitle">
                Click any character row to open its sculpted 3D turntable and playable board.
              </p>
            </div>
          </div>

          <div className="table-scroll">
            <table className="qualities-table">
              <thead>
                <tr>
                  <th>Character</th>
                  <th>Value</th>
                  <th>Count</th>
                  <th>Can Jump?</th>
                  <th>Color-Bound?</th>
                  <th>Mobility</th>
                  <th>Attack</th>
                  <th>Defense</th>
                  <th>Endgame</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {PIECE_PROFILES.map((p) => (
                  <tr key={p.kind} onClick={() => selectCharacter(p.kind)}>
                    <td>
                      <div className="table-piece-cell">
                        <span className="table-piece-icon">
                          <ChessPiece code={p.code} className="piece-svg" />
                        </span>
                        <div>
                          <strong>{p.name}</strong>
                          <div className="table-piece-sub">{p.epithet}</div>
                        </div>
                      </div>
                    </td>
                    <td className="mono-cell">{p.valueLabel}</td>
                    <td className="mono-cell">{p.startingCount}</td>
                    <td>{p.canJump ? 'Yes ✓' : 'No'}</td>
                    <td>{p.colorBound ? 'Yes (1 color)' : 'No (Both)'}</td>
                    <td className="mono-cell">{p.stats.mobility}</td>
                    <td className="mono-cell">{p.stats.attack}</td>
                    <td className="mono-cell">{p.stats.defense}</td>
                    <td className="mono-cell">{p.stats.endgame}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-ghost btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectCharacter(p.kind);
                        }}
                      >
                        3D & Play <ArrowRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
