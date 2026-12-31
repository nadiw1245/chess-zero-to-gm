import type { Lesson } from '../../types/chess';

export const TIER0_LESSONS: Lesson[] = [
  {
    id: 'l01-battlefield-center',
    tierId: 'tier0',
    number: 1,
    title: 'The 64-Square Battlefield & Center Control',
    category: 'Foundations',
    elo: 100,
    orientation: 'white',
    summary:
      'Learn how files (a–h), ranks (1–8), and the golden center squares (d4, e4, d5, e5) shape every single game of chess.',
    keyPrinciple:
      'Pieces standing near the center control more squares and reach both wings faster.',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    simulationSteps: [
      {
        title: 'The Starting Battlefield',
        explanation:
          'Every chess game starts on an 8×8 grid: files run left-to-right (a to h) and ranks bottom-to-top (1 to 8). The four central squares — e4, d4, e5, d5 — are the high ground.',
        conceptTag: 'Board Geometry',
        highlights: [
          { square: 'e4', type: 'key', label: 'Center' },
          { square: 'd4', type: 'key', label: 'Center' },
          { square: 'e5', type: 'target', label: 'Center' },
          { square: 'd5', type: 'target', label: 'Center' },
        ],
      },
      {
        move: 'e4',
        title: 'Claiming Space with the King’s Pawn',
        explanation:
          '1. e4 plants a pawn firmly on the center, attacks d5 and f5, and immediately opens diagonals for both the Queen and the f1-Bishop.',
        conceptTag: 'Central Space',
        arrows: [
          { from: 'e4', to: 'd5', color: 'emerald' },
          { from: 'e4', to: 'f5', color: 'emerald' },
          { from: 'f1', to: 'c4', color: 'gold' },
        ],
        highlights: [{ square: 'e4', type: 'key' }],
      },
      {
        move: 'e5',
        title: 'Black Fights Back in the Center',
        explanation:
          'Black mirrors with 1... e5 to stake an equal claim in the center, halt the e4-pawn from marching further, and open lines for the f8-Bishop and Queen.',
        conceptTag: 'Mirror Response',
        arrows: [
          { from: 'e5', to: 'd4', color: 'crimson' },
          { from: 'e5', to: 'f4', color: 'crimson' },
        ],
      },
      {
        move: 'Nf3',
        title: 'Develop Toward the Center',
        explanation:
          'A Knight on f3 attacks e5 and controls d4. Compare that to placing a Knight on h3 on the rim — it loses half of its jumping power.',
        conceptTag: 'Development',
        arrows: [
          { from: 'f3', to: 'e5', color: 'emerald' },
          { from: 'f3', to: 'd4', color: 'sky' },
        ],
      },
      {
        move: 'Nc6',
        title: 'Defend While Developing',
        explanation:
          '2... Nc6 develops a fresh piece AND defends the e5-pawn at the same time. Doing two jobs with one move is the hallmark of strong chess.',
        conceptTag: 'Dual Purpose',
        arrows: [{ from: 'c6', to: 'e5', color: 'gold' }],
        highlights: [{ square: 'e5', type: 'key', label: 'Safe' }],
      },
    ],
    practiceFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    practiceTurns: [
      {
        playerMoves: ['e4', 'd4'],
        opponentReply: 'e5',
        prompt: 'Take control of a central square with your pawn (try e4 or d4).',
        successNote: 'Strong opening move! You immediately claimed the center and freed your pieces.',
        hintPiece: 'e2',
        hintArrow: { from: 'e2', to: 'e4', color: 'emerald' },
        wrongMoveHint: 'Move the pawn in front of your King (e2) or Queen (d2) two squares forward into the center.',
      },
      {
        playerMoves: ['Nf3', 'Nc3'],
        prompt: 'Now develop a Knight toward the center to join the battle.',
        successNote: 'Well played! Bringing knights toward the center before moving wing pawns builds a strong army.',
        hintPiece: 'g1',
        hintArrow: { from: 'g1', to: 'f3', color: 'emerald' },
        wrongMoveHint: 'Develop the g1-Knight to f3 or the b1-Knight to c3.',
      },
    ],
  },
  {
    id: 'l02-rook-and-bishop',
    tierId: 'tier0',
    number: 2,
    title: 'The Rook & The Bishop (Lines & Diagonals)',
    category: 'Piece Movement',
    elo: 150,
    orientation: 'white',
    summary:
      'Master the two long-range sliders: the Rook rules straight files and ranks, while the Bishop slices across its own color diagonal.',
    keyPrinciple:
      'Rooks love open files with no pawns; Bishops love long unobstructed diagonals.',
    initialFen: '4k3/1p1p4/8/8/3R4/8/6B1/4K3 w - - 0 1',
    simulationSteps: [
      {
        title: 'Two Complementary Powerhouses',
        explanation:
          'White’s Rook on d4 slides horizontally and vertically like a plus sign (+). White’s Bishop on g2 slides diagonally like an X and stays on light squares forever.',
        conceptTag: 'Linear vs Diagonal',
        arrows: [
          { from: 'd4', to: 'd7', color: 'emerald' },
          { from: 'd4', to: 'h4', color: 'sky' },
          { from: 'g2', to: 'b7', color: 'gold' },
        ],
      },
      {
        move: 'Rxd7',
        title: 'Vertical Rook Capture',
        explanation:
          'Sliding straight up the d-file, the Rook captures Black’s d7-pawn cleanly.',
        conceptTag: 'File Control',
        arrows: [{ from: 'd7', to: 'b7', color: 'emerald' }],
      },
      {
        move: 'Kxd7',
        title: 'Checking Protection',
        explanation:
          'Even strong pieces must watch out! Black’s King steps over to recapture the undefended Rook — let’s instead see how the Bishop snipes from afar.',
        conceptTag: 'Recapture',
      },
      {
        move: 'Bxb7',
        title: 'Long-Range Diagonal Sniper',
        explanation:
          'Gliding along the light-square diagonal g2–f3–e4–d5–c6–b7, the Bishop safely captures Black’s b7-pawn from across the board!',
        conceptTag: 'Diagonal Reach',
        arrows: [{ from: 'g2', to: 'b7', color: 'gold' }],
      },
    ],
    practiceFen: '4k3/1p1p4/8/8/3R4/8/6B1/4K3 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Rxd7'],
        opponentReply: 'b6',
        prompt: 'Use your Rook to capture the undefended Black pawn on the d-file.',
        successNote: 'Clean vertical capture! The Rook can capture any enemy piece on its straight line.',
        hintPiece: 'd4',
        hintArrow: { from: 'd4', to: 'd7', color: 'emerald' },
        wrongMoveHint: 'Look straight up the d-file from your Rook on d4.',
      },
      {
        playerMoves: ['Bc6'],
        prompt: 'Now slide your light-squared Bishop along the long diagonal to attack the b7-pawn and cut off the board.',
        successNote: 'Great diagonal control! Your Bishop slices cleanly across the light squares.',
        hintPiece: 'g2',
        hintArrow: { from: 'g2', to: 'c6', color: 'gold' },
        wrongMoveHint: 'Follow the light-square diagonal from g2 toward the center: g2 → f3 → e4 → d5 → c6.',
      },
    ],
  },
  {
    id: 'l03-queen-and-knight',
    tierId: 'tier0',
    number: 3,
    title: 'The Queen & The Knight’s Leap',
    category: 'Piece Movement',
    elo: 200,
    orientation: 'white',
    summary:
      'Combine the Queen’s unstoppable all-direction reach with the Knight’s unique L-shaped jump over blocking pieces.',
    keyPrinciple:
      'A Knight is the only piece that can leap over other pieces — and it always lands on the opposite square color.',
    initialFen: '4k3/2p2r2/4p3/8/8/2N5/8/3QK3 w - - 0 1',
    simulationSteps: [
      {
        title: 'All Lines vs The L-Jump',
        explanation:
          'The Queen (d1) moves like a Rook and Bishop combined. The Knight (c3) moves two squares one way and one square sideways — leaping cleanly right over crowded pawns.',
        conceptTag: 'Unique Movement',
        arrows: [
          { from: 'c3', to: 'd5', color: 'gold' },
          { from: 'c3', to: 'e4', color: 'gold' },
          { from: 'd1', to: 'd7', color: 'emerald' },
        ],
      },
      {
        move: 'Nd5',
        title: 'Jumping Into a Central Outpost',
        explanation:
          'The Knight leaps straight to d5, attacking both c7 and e6 — and notice it landed on a dark square (it started on light square c3).',
        conceptTag: 'Knight Leap',
        arrows: [
          { from: 'd5', to: 'c7', color: 'crimson' },
          { from: 'd5', to: 'e6', color: 'crimson' },
        ],
      },
      {
        move: 'exd5',
        title: 'Checking the Guard',
        explanation:
          'Even powerful jumps must respect enemy pawns! Black captures the Knight on d5.',
        conceptTag: 'Safety Check',
      },
      {
        move: 'Qh5',
        title: 'The Queen Enters Along the Diagonal',
        explanation:
          'Sliding diagonally to h5, the Queen puts immediate pressure on Black’s f7-Rook and sweeps across the entire kingside.',
        conceptTag: 'Queen Reach',
        arrows: [{ from: 'h5', to: 'f7', color: 'emerald' }],
      },
    ],
    practiceFen: '4k3/2p2r2/8/8/8/2N5/8/3QK3 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Nb5'],
        opponentReply: 'c6',
        prompt: 'Jump your Knight in an L-shape to attack the c7-pawn.',
        successNote: 'Nice jump! Notice how the c7-pawn gets pressured into moving forward.',
        hintPiece: 'c3',
        hintArrow: { from: 'c3', to: 'b5', color: 'gold' },
        wrongMoveHint: 'Move the c3-Knight two squares up and one square left to b5.',
      },
      {
        playerMoves: ['Nd6+'],
        prompt: 'Leap your Knight again to fork the Black King and Rook simultaneously!',
        successNote: 'Awesome Knight fork! Your Knight leaps over the center and strikes both the King (e8) and Rook (f7) at once.',
        hintPiece: 'b5',
        hintArrow: { from: 'b5', to: 'd6', color: 'emerald' },
        wrongMoveHint: 'Jump your b5-Knight to d6 with check!',
      },
    ],
  },
  {
    id: 'l04-pawn-en-passant-promotion',
    tierId: 'tier0',
    number: 4,
    title: 'The Pawn, En Passant & Promotion',
    category: 'Special Rules',
    elo: 280,
    orientation: 'white',
    summary:
      'Pawns only march forward and capture diagonally — learn their two secret powers: En Passant and turning into a brand-new Queen.',
    keyPrinciple:
      'A pawn that crosses the board becomes a Queen (worth 9× more). Never ignore passed pawns.',
    initialFen: '4k3/P2p4/8/4P3/8/8/8/4K3 w - - 0 1',
    simulationSteps: [
      {
        title: 'Two Secret Pawn Rules',
        explanation:
          'White has two powerful pawns: e5 sits on the 5th rank ready to catch any neighbor pawn stepping two squares beside it (en passant), while a7 is one step from becoming a Queen!',
        conceptTag: 'Pawn Powers',
        highlights: [
          { square: 'a8', type: 'target', label: 'Promote!' },
          { square: 'e5', type: 'key', label: '5th Rank' },
        ],
      },
      {
        move: 'a8=Q+',
        title: 'Promotion to Queen!',
        explanation:
          'Stepping onto the 8th rank transforms the humble a7-pawn into a full Queen with immediate check to the Black King.',
        conceptTag: 'Promotion',
        arrows: [{ from: 'a8', to: 'e8', color: 'crimson' }],
      },
      {
        move: 'Ke7',
        title: 'Black King Steps Aside',
        explanation:
          'The King flees out of check to e7, trying to escape the newly promoted Queen.',
        conceptTag: 'Escape',
      },
      {
        move: 'Qc6',
        title: 'Dominate the Board',
        explanation:
          'With a brand-new Queen, White controls key diagonals and cuts off the d7-pawn from moving forward freely.',
        conceptTag: 'Conversion',
        arrows: [
          { from: 'c6', to: 'd7', color: 'emerald' },
          { from: 'c6', to: 'e8', color: 'gold' },
        ],
      },
    ],
    practiceFen: '4k3/8/8/4Pp2/8/8/8/4K3 w - f6 0 1',
    practiceTurns: [
      {
        playerMoves: ['exf6'],
        opponentReply: 'Kd7',
        prompt: 'Black just leaped f7–f5 right past your pawn! Capture it En Passant.',
        successNote: 'En Passant mastered! You captured on f6 as if the Black pawn had moved only one square.',
        hintPiece: 'e5',
        hintArrow: { from: 'e5', to: 'f6', color: 'emerald' },
        wrongMoveHint: 'Move your e5-pawn diagonally to f6 to capture the passing f5-pawn (must be done immediately!).',
      },
      {
        playerMoves: ['f7'],
        prompt: 'Now march your passed pawn toward promotion on f8.',
        successNote: 'Your pawn is one square from becoming a Queen!',
        hintPiece: 'f6',
        hintArrow: { from: 'f6', to: 'f7', color: 'gold' },
        wrongMoveHint: 'Push your f6-pawn forward to f7.',
      },
    ],
  },
  {
    id: 'l05-king-check-castling',
    tierId: 'tier0',
    number: 5,
    title: 'The King, Escaping Check & Castling',
    category: 'Special Rules',
    elo: 350,
    orientation: 'white',
    summary:
      'Learn the 3 ways to escape check (Capture, Block, Run) and how Castling tucks your King into safety while activating your Rook in one move.',
    keyPrinciple:
      'When attacked (Check), remember C-B-R: Capture the attacker, Block the line, or Run the King away.',
    initialFen: 'r3k2r/pppp1ppp/8/8/4P3/5N2/PPPP1PPP/R3K2R w KQkq - 0 1',
    simulationSteps: [
      {
        title: 'Why Castling Matters',
        explanation:
          'White’s King sits exposed in the center e-file. Because neither the King nor Rook has moved, no pieces stand between them, and none of e1/f1/g1 are attacked, White can Castle Kingside (O-O).',
        conceptTag: 'Castling Rules',
        arrows: [
          { from: 'e1', to: 'g1', color: 'emerald' },
          { from: 'h1', to: 'f1', color: 'gold' },
        ],
        highlights: [
          { square: 'g1', type: 'key', label: 'Safe' },
          { square: 'f1', type: 'plan', label: 'Rook' },
        ],
      },
      {
        move: 'O-O',
        title: 'Two Pieces Move as One',
        explanation:
          'The King glides two squares toward the Rook (e1→g1), and the Rook hops over to f1. In one tempo, your King is sheltered and your Rook eyes the center!',
        conceptTag: 'King Safety',
        highlights: [{ square: 'g1', type: 'key' }],
      },
      {
        move: 'O-O',
        title: 'Black Castles Too',
        explanation:
          'Black copies the safety move on the kingside (e8→g8, h8→f8). Both sides have now secured their Kings before starting the middlegame attack.',
        conceptTag: 'Mutual Safety',
      },
      {
        move: 'Rfe1',
        title: 'Centralize the Castled Rook',
        explanation:
          'Now White swings the f1-Rook onto the open e-file, aiming straight down the center toward Black’s future weaknesses.',
        conceptTag: 'Open File',
        arrows: [{ from: 'e1', to: 'e8', color: 'emerald' }],
      },
    ],
    practiceFen: '4k3/8/8/8/1b6/8/3P4/R3K2R w KQ - 0 1',
    practiceTurns: [
      {
        playerMoves: ['O-O', 'O-O-O'],
        opponentReply: 'Bd6',
        prompt: 'First, castle your King into safety (kingside or queenside).',
        successNote: 'Perfect! Castling protects your King and brings a Rook into the game.',
        hintPiece: 'e1',
        hintArrow: { from: 'e1', to: 'g1', color: 'emerald' },
        wrongMoveHint: 'Move your King two squares toward either Rook (e1→g1 or e1→c1).',
      },
      {
        playerMoves: ['Rfe1', 'Rae1', 'd3', 'd4'],
        prompt: 'Claim central space or activate your Rook on the open e-file.',
        successNote: 'Nice follow-up! Now your King is safe and your army is active.',
        hintPiece: 'f1',
        hintArrow: { from: 'f1', to: 'e1', color: 'gold' },
        wrongMoveHint: 'Push your d-pawn forward or place a Rook on the open e-file.',
      },
    ],
  },
];
