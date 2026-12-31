export type TierId =
  | 'tier0'
  | 'tier1'
  | 'tier2'
  | 'tier3'
  | 'tier4'
  | 'tier5'
  | 'tier6';

export type BoardTheme = 'walnut' | 'emerald' | 'slate';

export type BoardViewMode = '2d' | '3d';

export type PieceFinish = 'ivory' | 'obsidian' | 'gold' | 'emerald';

export type PieceKind = 'p' | 'r' | 'n' | 'b' | 'q' | 'k';

export type ArrowColor = 'emerald' | 'gold' | 'crimson' | 'sky';

export interface TierMeta {
  id: TierId;
  order: number;
  title: string;
  subtitle: string;
  eloRange: string;
  badge: string;
  description: string;
}

export interface BoardArrow {
  from: string;
  to: string;
  color: ArrowColor;
}

export interface SquareHighlight {
  square: string;
  type: 'key' | 'target' | 'danger' | 'plan';
  label?: string;
}

export interface SimulationStep {
  move?: string;
  title: string;
  explanation: string;
  conceptTag?: string;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
}

export interface PracticeTurn {
  playerMoves: string[];
  opponentReply?: string;
  prompt: string;
  successNote: string;
  hintPiece?: string;
  hintArrow?: BoardArrow;
  wrongMoveHint?: string;
}

export interface Lesson {
  id: string;
  tierId: TierId;
  number: number;
  title: string;
  category: string;
  elo: number;
  orientation: 'white' | 'black';
  summary: string;
  keyPrinciple: string;
  initialFen: string;
  simulationSteps: SimulationStep[];
  practiceFen: string;
  practiceTurns: PracticeTurn[];
}

export interface PieceRuleItem {
  title: string;
  detail: string;
}

export interface PieceProfile {
  kind: PieceKind;
  code: string; // e.g. 'wP', 'wN'
  name: string;
  epithet: string;
  historicOrigin?: string;
  valueLabel: string;
  points: number | null; // null = infinite (King)
  startingCount: number;
  movementSummary: string;
  story: string;
  canJump: boolean;
  colorBound: boolean;
  stats: {
    mobility: number; // 0..100
    attack: number;
    defense: number;
    endgame: number;
  };
  strengths: string[];
  weaknesses: string[];
  rules: PieceRuleItem[];
  sandboxFen: string;
  sandboxFocusSquare: string;
  sandboxTip: string;
  trialTitle: string;
  trialFen: string;
  trialTurns: PracticeTurn[];
}

export interface UserProgress {
  completedLessonIds: string[];
  completedPieceKinds: PieceKind[];
  watchedLessonIds: string[];
  streak: number;
  lastActiveDate?: string;
  boardTheme: BoardTheme;
  boardViewMode: BoardViewMode;
  darkMode: boolean;
  soundEnabled: boolean;
}

export type AppView = 'pieces' | 'curriculum' | 'studio' | 'simulator';

export type StudioMode = 'watch' | 'practice' | 'explore';

export type AiDifficulty = 'human' | 'beginner' | 'club' | 'master';

export interface SquareControl {
  whiteAttackers: number;
  blackAttackers: number;
}

export interface MaterialDiff {
  whiteCaptured: string[];
  blackCaptured: string[];
  balance: number; // positive = white up material
}
