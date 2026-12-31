import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Eye,
  FlipVertical2,
  Lightbulb,
  List,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Target,
  X,
} from 'lucide-react';
import { ALL_LESSONS, getLessonsByTier, getTierMeta, TIERS } from '../data/curriculum';
import type {
  BoardArrow,
  BoardTheme,
  BoardViewMode,
  Lesson,
  SquareHighlight,
  StudioMode,
} from '../types/chess';
import { getMaterialDiff, safeLoadChess } from '../utils/chessEngine';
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
import { EvalBar } from './EvalBar';

interface LessonStudioProps {
  lesson: Lesson;
  completedLessonIds: string[];
  boardTheme: BoardTheme;
  boardViewMode: BoardViewMode;
  onChangeBoardViewMode: (mode: BoardViewMode) => void;
  onSelectLesson: (lesson: Lesson) => void;
  onMarkComplete: (lessonId: string) => void;
}

interface SimFrame {
  fen: string;
  lastMove: { from: string; to: string } | null;
  moveSan?: string;
}

export const LessonStudio: React.FC<LessonStudioProps> = ({
  lesson,
  completedLessonIds,
  boardTheme,
  boardViewMode,
  onChangeBoardViewMode,
  onSelectLesson,
  onMarkComplete,
}) => {
  const [mode, setMode] = useState<StudioMode>('watch');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [flipped, setFlipped] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedFen, setCopiedFen] = useState(false);

  // Practice state
  const [practiceFen, setPracticeFen] = useState(lesson.practiceFen);
  const [practiceLastMove, setPracticeLastMove] = useState<{ from: string; to: string } | null>(null);
  const [practiceTurnIdx, setPracticeTurnIdx] = useState(0);
  const [practiceDone, setPracticeDone] = useState(false);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [practiceFeedback, setPracticeFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [waitingReply, setWaitingReply] = useState(false);

  // Free Explore state
  const [exploreFen, setExploreFen] = useState(lesson.initialFen);
  const [exploreHistory, setExploreHistory] = useState<string[]>([]);
  const [exploreLastMove, setExploreLastMove] = useState<{ from: string; to: string } | null>(null);

  const tierMeta = getTierMeta(lesson.tierId);
  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const isMastered = completedSet.has(lesson.id);

  // Precompute all simulation frames cleanly
  const simFrames = useMemo<SimFrame[]>(() => {
    const frames: SimFrame[] = [];
    const g = safeLoadChess(lesson.initialFen);
    let lastMove: { from: string; to: string } | null = null;

    for (const step of lesson.simulationSteps) {
      if (step.move) {
        try {
          const mv = g.move(step.move);
          if (mv) {
            lastMove = { from: mv.from, to: mv.to };
          }
        } catch {
          // Skip safely if ever malformed
        }
      }
      frames.push({
        fen: g.fen(),
        lastMove,
        moveSan: step.move,
      });
    }
    return frames;
  }, [lesson]);

  const playStepAudio = useCallback((san?: string) => {
    if (!san) return;
    if (san.includes('#')) playVictory();
    else if (san.includes('+')) playCheck();
    else if (san.includes('x')) playCapture();
    else playMove();
  }, []);

  const goToStep = useCallback(
    (next: number, playSfx = true) => {
      const clamped = Math.max(0, Math.min(simFrames.length - 1, next));
      setStepIdx(clamped);
      if (playSfx && clamped !== stepIdx) {
        playStepAudio(simFrames[clamped]?.moveSan);
      }
    },
    [simFrames, stepIdx, playStepAudio]
  );

  const effectivePlaying =
    isPlaying && mode === 'watch' && stepIdx < simFrames.length - 1;

  // Auto-play timer for Watch & Simulate (no synchronous setState inside effect)
  useEffect(() => {
    if (!effectivePlaying) return;
    const ms = Math.round(1800 / speed);
    const timer = window.setTimeout(() => {
      const nextStep = stepIdx + 1;
      goToStep(nextStep, true);
      if (nextStep >= simFrames.length - 1) {
        setIsPlaying(false);
      }
    }, ms);
    return () => window.clearTimeout(timer);
  }, [effectivePlaying, stepIdx, simFrames.length, speed, goToStep]);

  // Keyboard shortcuts: Left/Right to step, F to flip
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (mode === 'watch' && e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        goToStep(stepIdx + 1, true);
      } else if (mode === 'watch' && e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        goToStep(stepIdx - 1, true);
      } else if (e.key.toLowerCase() === 'f') {
        setFlipped((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, stepIdx, goToStep]);

  const resetPractice = () => {
    setPracticeFen(lesson.practiceFen);
    setPracticeLastMove(null);
    setPracticeTurnIdx(0);
    setPracticeDone(false);
    setHintLevel(0);
    setPracticeFeedback(null);
    setWaitingReply(false);
  };

  const handlePracticeMove = (move: {
    from: string;
    to: string;
    promotion?: string;
  }): boolean => {
    if (practiceDone || waitingReply) return false;
    const currentTurn = lesson.practiceTurns[practiceTurnIdx];
    if (!currentTurn) return false;

    const g = safeLoadChess(practiceFen);
    let played;
    try {
      played = g.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion,
      });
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
      setPracticeFeedback({
        type: 'error',
        text:
          currentTurn.wrongMoveHint ||
          `"${played.san}" isn’t the best pattern move here. Try again or press Hint!`,
      });
      return false;
    }

    const nextFen = g.fen();
    setPracticeFen(nextFen);
    setPracticeLastMove({ from: played.from, to: played.to });
    setHintLevel(0);

    if (currentTurn.opponentReply) {
      playSuccess();
      setPracticeFeedback({
        type: 'info',
        text: `${currentTurn.successNote} Watching opponent reply...`,
      });
      setWaitingReply(true);
      window.setTimeout(() => {
        const gReply = safeLoadChess(nextFen);
        try {
          const reply = gReply.move(currentTurn.opponentReply!);
          if (reply) {
            setPracticeFen(gReply.fen());
            setPracticeLastMove({ from: reply.from, to: reply.to });
            playStepAudio(reply.san);
          }
        } catch {
          // Ignore safely
        }
        setWaitingReply(false);
        const nextIdx = practiceTurnIdx + 1;
        if (nextIdx >= lesson.practiceTurns.length) {
          setPracticeDone(true);
          onMarkComplete(lesson.id);
          playVictory();
          setPracticeFeedback({
            type: 'success',
            text: `Lesson Mastered! ${currentTurn.successNote}`,
          });
        } else {
          setPracticeTurnIdx(nextIdx);
          setPracticeFeedback({
            type: 'success',
            text: `${currentTurn.successNote} Now find the next move!`,
          });
        }
      }, 650);
    } else {
      const nextIdx = practiceTurnIdx + 1;
      if (nextIdx >= lesson.practiceTurns.length) {
        setPracticeDone(true);
        onMarkComplete(lesson.id);
        playVictory();
        setPracticeFeedback({
          type: 'success',
          text: `Lesson Mastered! ${currentTurn.successNote}`,
        });
      } else {
        playSuccess();
        setPracticeTurnIdx(nextIdx);
        setPracticeFeedback({
          type: 'success',
          text: currentTurn.successNote,
        });
      }
    }

    return true;
  };

  const handleExploreMove = (move: {
    from: string;
    to: string;
    promotion?: string;
  }): boolean => {
    const g = safeLoadChess(exploreFen);
    let mv;
    try {
      mv = g.move({ from: move.from, to: move.to, promotion: move.promotion });
    } catch {
      return false;
    }
    if (!mv) return false;
    setExploreFen(g.fen());
    setExploreLastMove({ from: mv.from, to: mv.to });
    setExploreHistory((h) => [...h, mv.san]);
    playStepAudio(mv.san);
    return true;
  };

  const activeOrientation =
    lesson.orientation === 'white'
      ? flipped
        ? 'black'
        : 'white'
      : flipped
        ? 'white'
        : 'black';

  const currentStep = lesson.simulationSteps[stepIdx];
  const currentFrame = simFrames[stepIdx] ?? { fen: lesson.initialFen, lastMove: null };

  let displayFen = currentFrame.fen;
  let displayLastMove = currentFrame.lastMove;
  let displayArrows: BoardArrow[] = currentStep?.arrows ?? [];
  let displayHighlights: SquareHighlight[] = currentStep?.highlights ?? [];
  let boardInteractive = false;
  let boardOnMove: ((m: { from: string; to: string; promotion?: string }) => boolean) | undefined;

  if (mode === 'practice') {
    const turn = lesson.practiceTurns[practiceTurnIdx];
    displayFen = practiceFen;
    displayLastMove = practiceLastMove;
    displayArrows =
      hintLevel === 2 && turn?.hintArrow ? [turn.hintArrow] : [];
    displayHighlights =
      hintLevel >= 1 && turn?.hintPiece
        ? [{ square: turn.hintPiece, type: 'target', label: 'Move' }]
        : [];
    boardInteractive = !practiceDone && !waitingReply;
    boardOnMove = handlePracticeMove;
  } else if (mode === 'explore') {
    displayFen = exploreFen;
    displayLastMove = exploreLastMove;
    displayArrows = [];
    displayHighlights = [];
    boardInteractive = true;
    boardOnMove = handleExploreMove;
  }

  const handleCopyFen = () => {
    navigator.clipboard?.writeText(displayFen).catch(() => {});
    setCopiedFen(true);
    window.setTimeout(() => setCopiedFen(false), 1600);
  };

  const displayChess = useMemo(() => {
    try {
      return new Chess(displayFen);
    } catch {
      return new Chess();
    }
  }, [displayFen]);

  const material = useMemo(() => getMaterialDiff(displayFen), [displayFen]);

  const topColor = activeOrientation === 'white' ? 'black' : 'white';
  const bottomColor = activeOrientation;

  const renderMaterialBar = (side: 'white' | 'black') => {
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
      (side === 'white' && displayChess.turn() === 'w') ||
      (side === 'black' && displayChess.turn() === 'b');

    return (
      <div className="material-strip">
        <div className="player-tag">
          <span className={`turn-dot ${isTurn ? 'active' : ''}`} />
          <span>{side === 'white' ? 'White' : 'Black'}</span>
          {isTurn && (
            <span style={{ fontSize: '0.72rem', color: 'var(--emerald)' }}>to move</span>
          )}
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

  const lessonIdx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIdx > 0 ? ALL_LESSONS[lessonIdx - 1] : null;
  const nextLesson = lessonIdx < ALL_LESSONS.length - 1 ? ALL_LESSONS[lessonIdx + 1] : null;

  return (
    <div className="studio-layout">
      {/* Left: EvalBar + Chessboard + Controls */}
      <div className="board-column">
        {renderMaterialBar(topColor)}

        <div className="board-with-eval">
          <EvalBar fen={displayFen} orientation={activeOrientation} />
          {boardViewMode === '3d' ? (
            <ChessBoard3D
              fen={displayFen}
              boardTheme={boardTheme}
              orientation={activeOrientation}
              interactive={boardInteractive}
              lastMove={displayLastMove}
              arrows={displayArrows}
              highlights={displayHighlights}
              showHeatmap={showHeatmap}
              onMove={boardOnMove}
            />
          ) : (
            <ChessBoard
              fen={displayFen}
              orientation={activeOrientation}
              interactive={boardInteractive}
              lastMove={displayLastMove}
              arrows={displayArrows}
              highlights={displayHighlights}
              showHeatmap={showHeatmap}
              onMove={boardOnMove}
            />
          )}
        </div>

        {renderMaterialBar(bottomColor)}

        <div className="board-toolbar">
          {mode === 'watch' ? (
            <div className="playback-group">
              <button
                type="button"
                id="sim-first-btn"
                className="ctrl-btn"
                onClick={() => {
                  setIsPlaying(false);
                  goToStep(0, false);
                }}
                disabled={stepIdx === 0}
                title="First step"
                aria-label="First step"
              >
                <SkipBack size={15} />
              </button>
              <button
                type="button"
                id="sim-prev-btn"
                className="ctrl-btn"
                onClick={() => {
                  setIsPlaying(false);
                  goToStep(stepIdx - 1, true);
                }}
                disabled={stepIdx === 0}
                title="Previous step (Left arrow)"
                aria-label="Previous step"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                id="sim-play-btn"
                className="ctrl-btn primary"
                onClick={() => {
                  if (stepIdx >= simFrames.length - 1) {
                    setStepIdx(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                title={effectivePlaying ? 'Pause simulation' : 'Play simulation'}
              >
                {effectivePlaying ? (
                  <Pause size={15} />
                ) : (
                  <Play size={15} fill="currentColor" />
                )}
                <span>
                  {effectivePlaying
                    ? 'Pause'
                    : stepIdx >= simFrames.length - 1
                      ? 'Replay'
                      : 'Simulate'}
                </span>
              </button>
              <button
                type="button"
                id="sim-next-btn"
                className="ctrl-btn"
                onClick={() => {
                  setIsPlaying(false);
                  goToStep(stepIdx + 1, true);
                }}
                disabled={stepIdx >= simFrames.length - 1}
                title="Next step (Right arrow)"
                aria-label="Next step"
              >
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                id="sim-last-btn"
                className="ctrl-btn"
                onClick={() => {
                  setIsPlaying(false);
                  goToStep(simFrames.length - 1, true);
                }}
                disabled={stepIdx >= simFrames.length - 1}
                title="Final step"
                aria-label="Final step"
              >
                <SkipForward size={15} />
              </button>
              <select
                aria-label="Playback speed"
                className="speed-select"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              >
                <option value={0.75}>0.75×</option>
                <option value={1}>1×</option>
                <option value={1.5}>1.5×</option>
              </select>
            </div>
          ) : (
            <div className="playback-group">
              <button
                type="button"
                id="studio-reset-btn"
                className="ctrl-btn"
                onClick={() => {
                  if (mode === 'practice') {
                    resetPractice();
                  } else {
                    setExploreFen(lesson.initialFen);
                    setExploreHistory([]);
                    setExploreLastMove(null);
                  }
                }}
              >
                <RotateCcw size={14} />
                <span>Reset Board</span>
              </button>
            </div>
          )}

          <div className="utility-group">
            <button
              type="button"
              id="studio-3d-toggle-btn"
              className={`ctrl-btn ${boardViewMode === '3d' ? 'active' : ''}`}
              onClick={() => onChangeBoardViewMode(boardViewMode === '3d' ? '2d' : '3d')}
              title="Toggle 2D / 3D Sculpted Board"
            >
              <span>{boardViewMode === '3d' ? '3D' : '2D'}</span>
            </button>
            <button
              type="button"
              id="studio-heatmap-btn"
              className={`ctrl-btn ${showHeatmap ? 'active' : ''}`}
              onClick={() => setShowHeatmap((v) => !v)}
              title="Toggle Board Vision Heatmap (White/Black attackers)"
            >
              <Eye size={14} />
              <span>Vision</span>
            </button>
            <button
              type="button"
              id="studio-copy-fen-btn"
              className="ctrl-btn"
              onClick={handleCopyFen}
              title="Copy current FEN position"
            >
              {copiedFen ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedFen ? 'Copied' : 'FEN'}</span>
            </button>
            <button
              type="button"
              id="studio-flip-btn"
              className="ctrl-btn"
              onClick={() => setFlipped((v) => !v)}
              title="Flip board (F)"
            >
              <FlipVertical2 size={14} />
              <span>Flip</span>
            </button>
          </div>
        </div>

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
              Contested square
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

      {/* Right: Studio Coaching Panel */}
      <aside className="studio-panel">
        <div className="panel-header">
          <div className="lesson-meta-row">
            <div className="lesson-breadcrumb">
              <span>{tierMeta.badge}</span>
              <span>·</span>
              <span>
                Lesson {String(lesson.number).padStart(2, '0')} / {ALL_LESSONS.length}
              </span>
              <span>·</span>
              <span>{lesson.elo} Elo</span>
            </div>
            <button
              type="button"
              id="open-lesson-drawer-btn"
              className="btn-ghost btn-sm"
              onClick={() => setDrawerOpen(true)}
            >
              <List size={14} />
              <span>All Lessons</span>
            </button>
          </div>
          <h1 className="panel-title">{lesson.title}</h1>
          <p className="panel-subtitle">
            {isMastered ? 'Mastered · ' : ''}
            {lesson.summary}
          </p>
        </div>

        <div className="mode-tabs" role="tablist">
          <button
            type="button"
            id="mode-tab-watch"
            className={`mode-tab ${mode === 'watch' ? 'active' : ''}`}
            onClick={() => {
              setIsPlaying(false);
              setMode('watch');
            }}
          >
            <Play size={14} />
            <span>Watch & Simulate</span>
          </button>
          <button
            type="button"
            id="mode-tab-practice"
            className={`mode-tab ${mode === 'practice' ? 'active' : ''}`}
            onClick={() => {
              setIsPlaying(false);
              setMode('practice');
            }}
          >
            <Target size={14} />
            <span>Practice Drill</span>
          </button>
          <button
            type="button"
            id="mode-tab-explore"
            className={`mode-tab ${mode === 'explore' ? 'active' : ''}`}
            onClick={() => {
              setIsPlaying(false);
              setExploreFen(displayFen);
              setExploreLastMove(displayLastMove);
              setExploreHistory([]);
              setMode('explore');
            }}
          >
            <Compass size={14} />
            <span>Free Explore</span>
          </button>
        </div>

        <div className="panel-body">
          <div className="principle-box">
            <span className="principle-label">Golden Principle</span>
            {lesson.keyPrinciple}
          </div>

          {mode === 'watch' && currentStep && (
            <>
              <div className="step-card">
                <div className="step-card-header">
                  <span className="step-index">
                    Step {stepIdx + 1} of {lesson.simulationSteps.length}
                    {currentStep.move ? ` · ${currentStep.move}` : ' · Setup'}
                  </span>
                  {currentStep.conceptTag && (
                    <span className="concept-tag">{currentStep.conceptTag}</span>
                  )}
                </div>
                <h2 className="step-title">{currentStep.title}</h2>
                <p className="step-text">{currentStep.explanation}</p>
              </div>

              <div>
                <div className="move-strip-label">Pattern Sequence (click any step)</div>
                <div className="move-strip">
                  {lesson.simulationSteps.map((st, idx) => (
                    <button
                      key={`${st.title}-${idx}`}
                      type="button"
                      className={`move-chip ${idx === stepIdx ? 'active' : ''}`}
                      onClick={() => {
                        setIsPlaying(false);
                        goToStep(idx, true);
                      }}
                    >
                      {st.move ? `${idx}. ${st.move}` : 'Start'}
                    </button>
                  ))}
                </div>
              </div>

              {stepIdx >= simFrames.length - 1 && (
                <button
                  type="button"
                  id="try-practice-cta"
                  className="btn-primary"
                  onClick={() => setMode('practice')}
                >
                  <Target size={16} />
                  <span>Try It Yourself in Practice Mode</span>
                </button>
              )}
            </>
          )}

          {mode === 'practice' && (
            <>
              <div className="practice-prompt">
                <div className="step-card-header">
                  <span className="step-index">
                    {practiceDone
                      ? 'Drill Complete'
                      : `Move ${practiceTurnIdx + 1} of ${lesson.practiceTurns.length}`}
                  </span>
                  <span className="concept-tag">
                    {practiceDone ? 'Mastered' : 'Your Turn'}
                  </span>
                </div>
                <p className="step-text">
                  {practiceDone
                    ? 'You executed every move of this pattern flawlessly! Advance to the next lesson or replay the drill anytime.'
                    : lesson.practiceTurns[practiceTurnIdx]?.prompt}
                </p>
              </div>

              {practiceFeedback && (
                <div className={`practice-feedback ${practiceFeedback.type}`}>
                  {practiceFeedback.type === 'success' ? (
                    <CheckCircle2
                      size={18}
                      style={{ flexShrink: 0, color: 'var(--emerald)', marginTop: 2 }}
                    />
                  ) : practiceFeedback.type === 'error' ? (
                    <AlertCircle
                      size={18}
                      style={{ flexShrink: 0, color: 'var(--crimson)', marginTop: 2 }}
                    />
                  ) : (
                    <Lightbulb
                      size={18}
                      style={{ flexShrink: 0, color: 'var(--sky)', marginTop: 2 }}
                    />
                  )}
                  <span>{practiceFeedback.text}</span>
                </div>
              )}

              <div className="practice-actions">
                {!practiceDone && (
                  <button
                    type="button"
                    id="practice-hint-btn"
                    className="btn-secondary btn-sm"
                    onClick={() => {
                      setHintLevel((lvl) => (lvl === 0 ? 1 : 2));
                    }}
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
                <button
                  type="button"
                  id="practice-retry-btn"
                  className="btn-ghost btn-sm"
                  onClick={resetPractice}
                >
                  <RotateCcw size={14} />
                  <span>Restart Drill</span>
                </button>
              </div>

              {practiceDone && nextLesson && (
                <button
                  type="button"
                  id="practice-next-lesson-btn"
                  className="btn-primary"
                  onClick={() => onSelectLesson(nextLesson)}
                >
                  <span>
                    Next: Lesson {nextLesson.number} — {nextLesson.title}
                  </span>
                  <ChevronRight size={16} />
                </button>
              )}
            </>
          )}

          {mode === 'explore' && (
            <>
              <div className="step-card">
                <div className="step-card-header">
                  <span className="step-index">Sandbox Exploration</span>
                  <span className="concept-tag">Both Sides</span>
                </div>
                <p className="step-text">
                  Play any legal move for White or Black to test "what if" variations! Toggle{' '}
                  <strong>Vision</strong> below the board to inspect square control live.
                </p>
              </div>
              <div>
                <div className="move-strip-label">Exploration Moves</div>
                <div className="move-strip">
                  {exploreHistory.length === 0 ? (
                    <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                      Click or drag any piece to experiment...
                    </span>
                  ) : (
                    exploreHistory.map((m, i) => (
                      <span key={`${m}-${i}`} className="move-chip">
                        {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}
                        {m}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="panel-footer">
          <button
            type="button"
            id="prev-lesson-btn"
            className="btn-ghost btn-sm"
            disabled={!prevLesson}
            onClick={() => prevLesson && onSelectLesson(prevLesson)}
          >
            <ChevronLeft size={15} />
            <span>{prevLesson ? `Lesson ${prevLesson.number}` : 'First'}</span>
          </button>

          {!isMastered && (
            <button
              type="button"
              id="mark-mastered-btn"
              className="btn-secondary btn-sm"
              onClick={() => {
                onMarkComplete(lesson.id);
                playSuccess();
              }}
            >
              <CheckCircle2 size={14} />
              <span>Mark Done</span>
            </button>
          )}

          <button
            type="button"
            id="next-lesson-btn"
            className="btn-ghost btn-sm"
            disabled={!nextLesson}
            onClick={() => nextLesson && onSelectLesson(nextLesson)}
          >
            <span>{nextLesson ? `Lesson ${nextLesson.number}` : 'End'}</span>
            <ChevronRight size={15} />
          </button>
        </div>
      </aside>

      {/* Collapsible Lesson Picker Drawer */}
      {drawerOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Lesson picker"
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h3 style={{ fontSize: '1.15rem' }}>All 36 Lessons</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close lesson picker"
              >
                <X size={16} />
              </button>
            </div>
            <div className="drawer-list">
              {TIERS.map((tier) => (
                <div key={tier.id}>
                  <div className="drawer-tier-title">
                    {tier.badge} · {tier.eloRange}
                  </div>
                  {getLessonsByTier(tier.id).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      className={`drawer-lesson-btn ${l.id === lesson.id ? 'active' : ''}`}
                      onClick={() => {
                        onSelectLesson(l);
                        setDrawerOpen(false);
                      }}
                    >
                      <span>
                        {String(l.number).padStart(2, '0')}. {l.title}
                      </span>
                      {completedSet.has(l.id) && (
                        <CheckCircle2
                          size={14}
                          style={{ color: 'var(--emerald)', flexShrink: 0 }}
                        />
                      )}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
