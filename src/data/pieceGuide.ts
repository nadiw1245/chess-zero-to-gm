import type { PieceProfile } from '../types/chess';

export const PIECE_PROFILES: PieceProfile[] = [
  {
    kind: 'p',
    code: 'wP',
    name: 'Pawn',
    epithet: 'The Brave Foot Soldier',
    historicOrigin: '6th-Century India · Chaturanga Infantry (Padati)',
    valueLabel: '1 pt',
    points: 1,
    startingCount: 8,
    movementSummary: 'Moves straight forward 1 square (or 2 from its starting rank). Captures 1 square diagonally forward.',
    story:
      'You start every game with 8 pawns standing in front of your army like a living shield. Pawns look humble — they are worth just 1 point — yet they hold a magical destiny: any pawn that fights all the way to the opposite edge of the board promotes into a brand-new Queen!',
    canJump: false,
    colorBound: false,
    stats: {
      mobility: 24,
      attack: 30,
      defense: 58,
      endgame: 68,
    },
    strengths: [
      'Forms protective pawn chains and shields your King from attacks.',
      'Costs only 1 point, making it awesome for threatening high-value enemy pieces.',
      'Can transform into a Queen, Rook, Bishop, or Knight on the final rank.',
    ],
    weaknesses: [
      'Cannot move or capture backward — every pawn push is permanent.',
      'Blocked easily if an enemy piece parks directly in front of it.',
      'Isolated pawns with no neighbors become easy targets.',
    ],
    rules: [
      {
        title: 'Opening Two-Square Step',
        detail: 'On its very first move (from rank 2 for White or rank 7 for Black), a pawn may march 1 or 2 squares forward if the path is clear.',
      },
      {
        title: 'Diagonal Captures Only',
        detail: 'Pawns march straight but capture strictly 1 square diagonally forward — never straight ahead.',
      },
      {
        title: 'En Passant ("In Passing")',
        detail: 'If an enemy pawn leaps 2 squares beside your pawn on the 5th rank, you may capture it diagonally on the very next turn as if it moved only 1 square.',
      },
      {
        title: 'Promotion',
        detail: 'Reach rank 8 (White) or rank 1 (Black) and immediately promote into a Queen, Rook, Bishop, or Knight.',
      },
    ],
    sandboxFen: '4k3/8/8/3p1p2/4P3/8/PPPP1PPP/4K3 w - - 0 1',
    sandboxFocusSquare: 'e4',
    sandboxTip: 'Click the pawn on e4! Notice it can march straight to e5 OR capture diagonally on d5 or f5.',
    trialTitle: 'Pawn Trial: Diagonal Capture & Promotion',
    trialFen: '4k3/5P2/8/3p4/4P3/8/8/4K3 w - - 0 1',
    trialTurns: [
      {
        playerMoves: ['exd5'],
        opponentReply: 'Ke7',
        prompt: 'Capture the Black pawn on d5 diagonally with your e4-pawn.',
        successNote: 'Clean diagonal capture! Now fulfill the pawn’s greatest dream.',
        hintPiece: 'e4',
        hintArrow: { from: 'e4', to: 'd5', color: 'emerald' },
        wrongMoveHint: 'Remember: pawns capture diagonally! Click e4, then d5.',
      },
      {
        playerMoves: ['f8=Q+'],
        prompt: 'Push your f7-pawn onto the 8th rank and promote it to a Queen!',
        successNote: 'Pawn Mastered! From a humble 1-point soldier to a 9-point Queen.',
        hintPiece: 'f7',
        hintArrow: { from: 'f7', to: 'f8', color: 'gold' },
        wrongMoveHint: 'Advance the f7-pawn to f8 and select the Queen in the promotion menu.',
      },
    ],
  },
  {
    kind: 'r',
    code: 'wR',
    name: 'Rook',
    epithet: 'The Fortress Tower',
    historicOrigin: 'Ancient Persia · Rukh War Chariot',
    valueLabel: '5 pts',
    points: 5,
    startingCount: 2,
    movementSummary: 'Slides any number of open squares straight horizontally (ranks) or vertically (files).',
    story:
      'Standing guard in the four corners of the board like stone castle towers, Rooks are pure straight-line artillery. They dominate open lanes where pawns have cleared out, and two Rooks connected together form one of the strongest partnerships in chess.',
    canJump: false,
    colorBound: false,
    stats: {
      mobility: 76,
      attack: 78,
      defense: 82,
      endgame: 90,
    },
    strengths: [
      'Controls up to 14 squares from anywhere on an empty board.',
      'Reaches both light and dark squares equally.',
      'Excels in endgames and loves invading the enemy 7th rank.',
    ],
    weaknesses: [
      'Cannot move diagonally or jump over blocking pawns and pieces.',
      'Often trapped quietly in the corners during the early opening.',
      'Vulnerable to diagonal pins and forks from nimble Knights.',
    ],
    rules: [
      {
        title: 'Straight Lines Only',
        detail: 'Move left, right, up, or down in a crisp plus (+) pattern across any number of empty squares.',
      },
      {
        title: 'No Jumping',
        detail: 'The Rook stops immediately before friendly pieces or on the square of an enemy piece it captures.',
      },
      {
        title: 'Castling Partner',
        detail: 'Once per game, an unmoved Rook can hop over the King during Castling to activate quickly and shelter the King.',
      },
    ],
    sandboxFen: '4k3/3p4/8/1p1R2p1/8/8/8/4K3 w - - 0 1',
    sandboxFocusSquare: 'd5',
    sandboxTip: 'Click the Rook on d5! Watch its straight plus (+) rays aim right at d7, b5, and g5.',
    trialTitle: 'Rook Trial: File & Rank Sweep',
    trialFen: '4k3/1p1p4/8/8/3R4/8/8/4K3 w - - 0 1',
    trialTurns: [
      {
        playerMoves: ['Rxd7'],
        opponentReply: 'Kf8',
        prompt: 'Slide your Rook straight up the d-file to capture the d7-pawn.',
        successNote: 'Crisp vertical capture! Now sweep sideways along the 7th rank.',
        hintPiece: 'd4',
        hintArrow: { from: 'd4', to: 'd7', color: 'emerald' },
        wrongMoveHint: 'Move the d4-Rook straight up to d7.',
      },
      {
        playerMoves: ['Rxb7'],
        prompt: 'Sweep across the 7th rank to capture Black’s remaining pawn on b7!',
        successNote: 'Rook Mastered! Controlling open files and the 7th rank wins games fast.',
        hintPiece: 'd7',
        hintArrow: { from: 'd7', to: 'b7', color: 'gold' },
        wrongMoveHint: 'Slide the Rook horizontally along rank 7 to b7.',
      },
    ],
  },
  {
    kind: 'n',
    code: 'wN',
    name: 'Knight',
    epithet: 'The Acrobat Jumper',
    historicOrigin: 'Medieval Europe · Mounted Royal Cavalry',
    valueLabel: '3 pts',
    points: 3,
    startingCount: 2,
    movementSummary: 'Moves in an L-shape: 2 squares in one direction, then 1 square sideways. The ONLY piece that can jump over others!',
    story:
      'Think of the Knight as a fearless horse vaulting right over crowded castle walls. Even when the center is jammed with pawns, Knights leap smoothly from square to square — landing on the opposite square color every single turn.',
    canJump: true,
    colorBound: false,
    stats: {
      mobility: 58,
      attack: 74,
      defense: 66,
      endgame: 62,
    },
    strengths: [
      'The ONLY piece in chess capable of jumping over friendly and enemy pieces.',
      'Master of surprise double attacks ("Forks") — even against the Queen!',
      'Thrives in closed, crowded positions packed with blocked pawns.',
    ],
    weaknesses: [
      'Short range: takes multiple leaps to travel across the board.',
      'Loses half its power on the edge ("A Knight on the rim is dim").',
      'Weaker than Bishops in wide-open endgame pawn races.',
    ],
    rules: [
      {
        title: 'The L-Shape Leap',
        detail: 'Always move 2 squares straight + 1 square perpendicular (or 1 straight + 2 perpendicular).',
      },
      {
        title: 'Color-Alternating Jump',
        detail: 'A Knight standing on a light square ALWAYS lands on a dark square on its next jump, and vice versa.',
      },
      {
        title: 'Pass Right Over Blockers',
        detail: 'Pieces in between never stop a Knight — only the destination square matters (empty or enemy-occupied).',
      },
    ],
    sandboxFen: '4k3/8/2p2p2/3PPP2/3PNP2/3PPP2/8/4K3 w - - 0 1',
    sandboxFocusSquare: 'e4',
    sandboxTip: 'The Knight on e4 is completely boxed in by friendly pawns — click it to watch it leap right over them!',
    trialTitle: 'Knight Trial: Leap Over & Fork',
    trialFen: '4k3/3q4/5r2/3PPP2/3PNP2/3PPP2/8/4K3 w - - 0 1',
    trialTurns: [
      {
        playerMoves: ['Nxf6+'],
        opponentReply: 'Kf7',
        prompt: 'Leap right over the pawn wall to capture the Rook on f6 WITH CHECK — forking the Queen on d7!',
        successNote: 'Stunning Royal Fork! Now scoop up the Black Queen.',
        hintPiece: 'e4',
        hintArrow: { from: 'e4', to: 'f6', color: 'emerald' },
        wrongMoveHint: 'Jump your e4-Knight in an L-shape straight over f5 to f6!',
      },
      {
        playerMoves: ['Nxd7'],
        prompt: 'Capture the undefended Queen on d7!',
        successNote: 'Knight Mastered! Always scan for L-shaped forks targeting King + Queen.',
        hintPiece: 'f6',
        hintArrow: { from: 'f6', to: 'd7', color: 'gold' },
        wrongMoveHint: 'Jump your f6-Knight two left and one up to d7.',
      },
    ],
  },
  {
    kind: 'b',
    code: 'wB',
    name: 'Bishop',
    epithet: 'The Diagonal Sniper',
    historicOrigin: 'Persian Alfil · Royal War Elephant & Counselor',
    valueLabel: '3 pts',
    points: 3,
    startingCount: 2,
    movementSummary: 'Slides any number of open squares diagonally — staying on its starting color square forever.',
    story:
      'Every player begins with a team of two Bishops: one patrolling the light diagonals and the other patrolling the dark diagonals. Individually they see only half the board, yet together as "The Bishop Pair" they slice diagonally across the entire battlefield from afar.',
    canJump: false,
    colorBound: true,
    stats: {
      mobility: 74,
      attack: 72,
      defense: 64,
      endgame: 76,
    },
    strengths: [
      'Snipes targets from clear across the board along long open diagonals.',
      'Together, both Bishops cover all 64 squares harmoniously.',
      'Often outperforms a Knight in open positions with pawns on both wings.',
    ],
    weaknesses: [
      'Forever locked to a single square color (half the squares on the board).',
      'Can feel trapped behind its own pawns standing on the same color.',
      'Cannot jump over blocking pieces.',
    ],
    rules: [
      {
        title: 'Diagonal Rays Only',
        detail: 'Move diagonally in an X shape (NE, NW, SE, SW) as far as the line remains clear.',
      },
      {
        title: 'Color-Bound Identity',
        detail: 'Your light-squared Bishop never touches a dark square; your dark-squared Bishop never touches a light square.',
      },
      {
        title: 'No Jumping',
        detail: 'Stops before friendly pieces or on the square of a captured enemy piece.',
      },
    ],
    sandboxFen: '4k3/1p5p/8/8/4B3/8/2p3p1/4K3 w - - 0 1',
    sandboxFocusSquare: 'e4',
    sandboxTip: 'Click the light-squared Bishop on e4! All 4 diagonal rays aim cleanly at light-squared targets (b7, h7, c2, g2).',
    trialTitle: 'Bishop Trial: Diagonal Snipe Combo',
    trialFen: '4k3/8/3r4/8/5p2/8/8/2B1K3 w - - 0 1',
    trialTurns: [
      {
        playerMoves: ['Bxf4'],
        opponentReply: 'Kf7',
        prompt: 'Slice diagonally from c1 to capture the dark-squared pawn on f4!',
        successNote: 'Long-range snipe! Now pivot along the perpendicular diagonal.',
        hintPiece: 'c1',
        hintArrow: { from: 'c1', to: 'f4', color: 'emerald' },
        wrongMoveHint: 'Slide your c1-Bishop along the dark diagonal to f4.',
      },
      {
        playerMoves: ['Bxd6'],
        prompt: 'Turn along the intersecting dark diagonal to capture Black’s Rook on d6!',
        successNote: 'Bishop Mastered! Diagonal vision turns quiet positions into winning pins and skewers.',
        hintPiece: 'f4',
        hintArrow: { from: 'f4', to: 'd6', color: 'gold' },
        wrongMoveHint: 'Move your f4-Bishop diagonally up-left to d6.',
      },
    ],
  },
  {
    kind: 'q',
    code: 'wQ',
    name: 'Queen',
    epithet: 'The Sovereign Powerhouse',
    historicOrigin: '1475 Valencia · Rise of the Modern Sovereign',
    valueLabel: '9 pts',
    points: 9,
    startingCount: 1,
    movementSummary: 'Combines the Rook and Bishop — slides any number of open squares straight OR diagonally.',
    story:
      'Worth a massive 9 points (nearly equal to two Rooks!), the Queen is the fastest and most versatile warrior on the chessboard. Guard her wisely: beginners who rush the Queen out too early often lose valuable time dodging humble pawns and Knights.',
    canJump: false,
    colorBound: false,
    stats: {
      mobility: 100,
      attack: 98,
      defense: 88,
      endgame: 94,
    },
    strengths: [
      'Unmatched mobility: commands up to 27 squares from the center of the board.',
      'Combines horizontal, vertical, and diagonal threats in a single piece.',
      'Deadly finisher when teaming up with another piece against the enemy King.',
    ],
    weaknesses: [
      'Too valuable to trade lightly — losing your Queen usually decides the game.',
      'Still cannot jump over pieces or move in a Knight’s L-shape.',
      'Becomes a juicy target if brought out before minor pieces develop.',
    ],
    rules: [
      {
        title: 'Rook + Bishop Fusion',
        detail: 'In a single turn, choose ANY straight line (rank/file) OR ANY diagonal ray with open squares.',
      },
      {
        title: 'Queen on Her Own Color',
        detail: 'At setup, the White Queen always starts on a light square (d1) and the Black Queen on a dark square (d8).',
      },
      {
        title: 'Multiple Queens Allowed',
        detail: 'Nothing limits you to one Queen — pawn promotions can give you 2, 3, or even more Queens on the board!',
      },
    ],
    sandboxFen: '4k3/3p4/1p6/8/3Q2p1/8/8/4K3 w - - 0 1',
    sandboxFocusSquare: 'd4',
    sandboxTip: 'Click the Queen on d4! See both straight (+) and diagonal (X) rays light up the entire board.',
    trialTitle: 'Queen Trial: Straight & Diagonal Double Strike',
    trialFen: '4k3/3p4/8/8/3Q2r1/8/8/4K3 w - - 0 1',
    trialTurns: [
      {
        playerMoves: ['Qxg4'],
        opponentReply: 'Kf7',
        prompt: 'First act like a Rook! Slide horizontally to capture Black’s Rook on g4.',
        successNote: 'Clean straight-line capture! Now switch gears to a diagonal strike.',
        hintPiece: 'd4',
        hintArrow: { from: 'd4', to: 'g4', color: 'emerald' },
        wrongMoveHint: 'Move the d4-Queen horizontally along rank 4 to g4.',
      },
      {
        playerMoves: ['Qxd7'],
        prompt: 'Now act like a Bishop! Slice diagonally across the board to capture the d7-pawn.',
        successNote: 'Queen Mastered! Combining straight and diagonal rays makes her unstoppable.',
        hintPiece: 'g4',
        hintArrow: { from: 'g4', to: 'd7', color: 'gold' },
        wrongMoveHint: 'Slide the g4-Queen diagonally up-left to d7.',
      },
    ],
  },
  {
    kind: 'k',
    code: 'wK',
    name: 'King',
    epithet: 'The Priceless Monarch',
    historicOrigin: 'Persian Shah · Origin of “Checkmate” (Shah Mat)',
    valueLabel: '∞ (Game)',
    points: null,
    startingCount: 1,
    movementSummary: 'Moves exactly 1 square in any direction (straight or diagonal) — as long as that square is safe from enemy attack.',
    story:
      'Every single game revolves around protecting your King while trapping the opponent’s. Hide your King safely behind pawns during the opening and middlegame — then once Queens and Rooks leave the board, unleash your King as a fearless endgame fighter worth 4 points of strength!',
    canJump: false,
    colorBound: false,
    stats: {
      mobility: 34,
      attack: 42,
      defense: 70,
      endgame: 85,
    },
    strengths: [
      'Protects neighboring pawns and pieces in every direction (8 adjacent squares).',
      'Becomes a powerful active attacker during the endgame.',
      'Can leap safely into Castling with a Rook in one dramatic move.',
    ],
    weaknesses: [
      'If trapped in Checkmate, the game ends immediately regardless of material.',
      'Cannot step onto any attacked square or stay in Check.',
      'Slow — only moves 1 square per turn.',
    ],
    rules: [
      {
        title: 'Never Into Check',
        detail: 'It is strictly illegal to move your King onto a square controlled by any enemy piece, or to leave your King attacked.',
      },
      {
        title: 'C-B-R Rule When Checked',
        detail: 'Escaping Check has exactly 3 legal options: Capture the attacker, Block the line, or Run to a safe square.',
      },
      {
        title: 'Castling (Once Per Game)',
        detail: 'If neither King nor Rook has moved, squares between them are empty, and you are not in/passing through check, move the King 2 squares toward the Rook and hop the Rook over.',
      },
    ],
    sandboxFen: '4k3/8/8/8/3PK3/8/8/8 w - - 0 1',
    sandboxFocusSquare: 'e4',
    sandboxTip: 'Click the King on e4! It steps calmly 1 square in any open direction.',
    trialTitle: 'King Trial: Castle & Escape Check',
    trialFen: '4k3/8/8/8/8/8/r7/4K2R w K - 0 1',
    trialTurns: [
      {
        playerMoves: ['O-O'],
        opponentReply: 'Rg2+',
        prompt: 'Castle Kingside (move King e1 → g1) to tuck your King into safety and activate the Rook!',
        successNote: 'Textbook Castling! Uh-oh, Black just checked you on g2 — respond calmly.',
        hintPiece: 'e1',
        hintArrow: { from: 'e1', to: 'g1', color: 'emerald' },
        wrongMoveHint: 'Click your King on e1, then click g1 to castle Kingside.',
      },
      {
        playerMoves: ['Kxg2'],
        prompt: 'Black’s Rook landed right next to your King without backup! Capture it to escape Check.',
        successNote: 'King Mastered! You now know every single chess piece from scratch!',
        hintPiece: 'g1',
        hintArrow: { from: 'g1', to: 'g2', color: 'gold' },
        wrongMoveHint: 'Capture the checking Rook on g2 with your King.',
      },
    ],
  },
];

export interface RuleSection {
  id: string;
  badge: string;
  title: string;
  summary: string;
  bullets: string[];
  memoryTip: string;
}

export const CHESS_RULES_SECTIONS: RuleSection[] = [
  {
    id: 'setup',
    badge: 'Rule 01',
    title: 'Board Setup & Starting Army',
    summary: 'How to set up all 64 squares and 32 pieces accurately every single time.',
    bullets: [
      'Orient the board so each player has a light square in their bottom-right corner ("White on the Right").',
      'Place Rooks in the corners, Knights next to them, Bishops next to the Knights.',
      'Place the Queen on her own matching color (White Queen on light d1, Black Queen on dark d8) and the King beside her.',
      'Line all 8 pawns across the second rank directly in front of your major pieces.',
    ],
    memoryTip: 'White on the right • Queen on her own color.',
  },
  {
    id: 'turns-values',
    badge: 'Rule 02',
    title: 'Turns, Capturing & Point Values',
    summary: 'The universal material scale Grandmasters use to judge fair trades.',
    bullets: [
      'White always moves first; players strictly alternate one move per turn (no passing allowed).',
      'You capture an enemy piece by landing on its square and removing it from the board.',
      'Standard point scale: Pawn = 1, Knight = 3, Bishop = 3, Rook = 5, Queen = 9, King = ∞ (Game).',
      'Point values are guides, not rigid laws — checkmating the King always beats being up a Queen!',
    ],
    memoryTip: '1 · 3 · 3 · 5 · 9 · ∞ — trade equal or up, protect higher pieces.',
  },
  {
    id: 'check-mate',
    badge: 'Rule 03',
    title: 'Check, Checkmate & C-B-R Defense',
    summary: 'The single goal of chess: trap the opposing King with no legal escape.',
    bullets: [
      'Check means the King is under direct attack — you MUST resolve it immediately.',
      'Always scan C-B-R: (1) Capture the attacker, (2) Block the ray between attacker and King, or (3) Run the King to a safe square.',
      'You cannot block a Knight check (it jumps!) or a Double Check (you must run the King).',
      'If zero legal moves can escape Check, it is Checkmate — you win immediately!',
    ],
    memoryTip: 'When checked, check C-B-R: Capture · Block · Run.',
  },
  {
    id: 'special-moves',
    badge: 'Rule 04',
    title: 'The 3 Special Moves of Chess',
    summary: 'Master these three iconic rules that surprise most beginners.',
    bullets: [
      'Castling (O-O / O-O-O): Move King 2 squares toward an unmoved Rook and hop the Rook over — only if the path is clear, neither moved, and King does not start in, pass through, or land in check.',
      'En Passant: If an enemy pawn leaps 2 squares beside your pawn on rank 5 (or rank 4 for Black), capture it diagonally immediately on the next move only.',
      'Promotion: Marching a pawn to the far rank transforms it immediately into a Queen, Rook, Bishop, or Knight (even if you already have a Queen!).',
    ],
    memoryTip: 'Castling needs 4 yeses • En Passant lasts 1 turn • Promotion is instant.',
  },
  {
    id: 'draws',
    badge: 'Rule 05',
    title: 'The 5 Ways a Game Ends in a Draw',
    summary: 'Not every chess game has a winner — know how to force a save or avoid throwing away a win.',
    bullets: [
      'Stalemate: It is a player’s turn, they are NOT in check, yet they have zero legal moves anywhere on the board.',
      'Insufficient Material: Neither side can possibly checkmate (e.g., King vs King, or King + Knight vs King).',
      'Threefold Repetition: The exact same board position occurs three times with the same side to move.',
      '50-Move Rule & Agreement: 50 consecutive moves per side with no pawn push or capture, or mutual player agreement.',
    ],
    memoryTip: 'Watch for Stalemate when way ahead — always leave the opponent air unless giving Check!',
  },
  {
    id: 'notation',
    badge: 'Rule 06',
    title: 'Reading Chess Notation (SAN)',
    summary: 'Decode any chess book, lesson arrow, or Grandmaster game in 60 seconds.',
    bullets: [
      'Letters name the piece: K (King), Q (Queen), R (Rook), B (Bishop), N (Knight). Pawns use no letter — just the square (e.g. e4).',
      'x means capture (Bxh7), + means check (Ng5+), # means checkmate (Qxf7#).',
      'O-O means Kingside Castling; O-O-O means Queenside Castling.',
      '=Q (or =N) shows Pawn Promotion (e.g. e8=Q means a pawn marched to e8 and became a Queen).',
    ],
    memoryTip: 'Bxh7+ translates cleanly to: “Bishop captures on h7 with Check!”',
  },
];

export const NOTATION_CHEAT_EXAMPLES = [
  { san: 'e4', meaning: 'Pawn moves to square e4' },
  { san: 'Nf3', meaning: 'Knight jumps to f3' },
  { san: 'Bxh7+', meaning: 'Bishop captures on h7 with check' },
  { san: 'O-O', meaning: 'Castle Kingside (short castle)' },
  { san: 'e8=Q', meaning: 'Pawn promotes into a Queen on e8' },
  { san: 'Qxf7#', meaning: 'Queen captures on f7 — Checkmate!' },
];
