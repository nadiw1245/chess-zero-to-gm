export type TierId =
  | 'tier0'
  | 'tier1'
  | 'tier2'
  | 'tier3'
  | 'tier4'
  | 'tier5'
  | 'tier6';

export type BoardTheme = 'walnut' | 'emerald' | 'slate';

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

export interface UserProgress {
  completedLessonIds: string[];
  watchedLessonIds: string[];
  streak: number;
  lastActiveDate?: string;
  boardTheme: BoardTheme;
  darkMode: boolean;
  soundEnabled: boolean;
}

export type AppView = 'curriculum' | 'studio' | 'simulator';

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
