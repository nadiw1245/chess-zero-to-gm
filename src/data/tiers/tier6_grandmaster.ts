import type { Lesson } from '../../types/chess';

export const TIER6_LESSONS: Lesson[] = [
  {
    id: 'l31-opposition-key-squares',
    tierId: 'tier6',
    number: 31,
    title: 'King & Pawn: Direct Opposition & Key Squares',
    category: 'Grandmaster Endgames',
    elo: 2240,
    orientation: 'white',
    summary:
      'Count squares like a Grandmaster: claim direct opposition with your King in front of your pawn to guarantee promotion — or steal the draw when defending.',
    keyPrinciple:
      'The player who stands face-to-face with one square between Kings (and forces the opponent to move!) holds the Opposition.',
    initialFen: '4k3/8/8/4K3/4P3/8/8/8 w - - 0 1',
    simulationSteps: [
      {
        title: 'King in Front of the Pawn!',
        explanation:
          'Never rush the pawn forward! First march your King to the 6th rank in front of the pawn. Claiming e6 puts Black face-to-face in Direct Opposition.',
        conceptTag: 'Opposition',
        highlights: [
          { square: 'd6', type: 'key', label: 'Key' },
          { square: 'e6', type: 'key', label: 'Opposition' },
          { square: 'f6', type: 'key', label: 'Key' },
        ],
      },
      {
        move: 'Ke6',
        title: 'Seizing Direct Opposition',
        explanation: 'White stands squarely in front of the Black King with one square between them. Black MUST give way!',
        conceptTag: 'Direct Opposition',
        arrows: [{ from: 'e6', to: 'e8', color: 'emerald' }],
      },
      {
        move: 'Kd8',
        title: 'Black Yields Left',
        explanation: 'The defending King is forced off the e-file.',
        conceptTag: 'Forced Yield',
      },
      {
        move: 'Kf7',
        title: 'Outflanking to Control e8!',
        explanation: 'White walks forward to guard the promotion path, guaranteeing e4→e5→e6→e7→e8=Q!',
        conceptTag: 'Outflanking',
        arrows: [{ from: 'f7', to: 'e8', color: 'gold' }],
      },
    ],
    practiceFen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Kf6', 'Kd6'],
        opponentReply: 'Kf8',
        prompt: 'White to move! Do NOT push e6 yet — step sideways to outflank the Black King and reach the promotion lane.',
        successNote: 'Pure GM endgame precision! Never push the pawn prematurely.',
        hintPiece: 'e6',
        hintArrow: { from: 'e6', to: 'f6', color: 'emerald' },
        wrongMoveHint: 'Step your King sideways to f6 or d6 instead of pushing the pawn.',
      },
      {
        playerMoves: ['e6'],
        prompt: 'Now that Black’s King stepped back to f8, advance your pawn with winning control!',
        successNote: 'Winning pawn endgame! e6→e7→e8=Q is unstoppable.',
        hintPiece: 'e5',
        hintArrow: { from: 'e5', to: 'e6', color: 'gold' },
        wrongMoveHint: 'Push your pawn forward to e6.',
      },
    ],
  },
  {
    id: 'l32-rule-of-square',
    tierId: 'tier6',
    number: 32,
    title: 'The Rule of the Square (Passed Pawn Race)',
    category: 'Grandmaster Endgames',
    elo: 2300,
    orientation: 'white',
    summary:
      'Skip counting 6 moves one-by-one! Draw an instant imaginary square from a passed pawn to the 8th rank to know if the enemy King can catch it.',
    keyPrinciple:
      'If the enemy King can step INSIDE the pawn’s square on its move, it catches the pawn. If it stays outside, the pawn queens by force!',
    initialFen: '8/8/8/P7/8/5k2/8/4K3 w - - 0 1',
    simulationSteps: [
      {
        title: 'The Imaginary 4×4 Square',
        explanation:
          'White’s a5-pawn needs 3 pushes (a6, a7, a8). Draw a square from a5 to a8 and across to d8–d5. Black’s King on f3 is OUTSIDE that square — so a6 wins effortlessly!',
        conceptTag: 'Geometry Trick',
        highlights: [
          { square: 'a5', type: 'key' },
          { square: 'a8', type: 'target', label: 'Queen!' },
          { square: 'd8', type: 'plan' },
          { square: 'd5', type: 'plan' },
        ],
      },
      {
        move: 'a6',
        title: 'Shrinking the Square',
        explanation: 'Now the square shrinks to a6–a8–c8–c6. Black’s King on f3 can never reach c6 in time!',
        conceptTag: 'Unstoppable',
      },
      {
        move: 'Ke4',
        title: 'Too Slow',
        explanation: 'Even racing diagonally leaves the King miles short.',
        conceptTag: 'Out of Reach',
      },
      {
        move: 'a7',
        title: 'One Step Away',
        explanation: 'Promotion on a8 is unstoppable.',
        conceptTag: 'Decisive',
      },
    ],
    practiceFen: '8/8/8/P7/8/5k2/8/4K3 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['a6'],
        opponentReply: 'Ke3',
        prompt: 'Check the Rule of the Square! Can Black catch your passed pawn if you push now?',
        successNote: 'NO! Black’s King is outside the square — push it straight to a Queen!',
        hintPiece: 'a5',
        hintArrow: { from: 'a5', to: 'a6', color: 'emerald' },
        wrongMoveHint: 'Advance the passed a5-pawn immediately.',
      },
      {
        playerMoves: ['a7'],
        prompt: 'Keep marching to promotion!',
        successNote: 'Next move a8=Q wins cleanly!',
        hintPiece: 'a6',
        hintArrow: { from: 'a6', to: 'a7', color: 'gold' },
        wrongMoveHint: 'Push the a6-pawn to a7.',
      },
    ],
  },
  {
    id: 'l33-lucena-position',
    tierId: 'tier6',
    number: 33,
    title: 'The Lucena Position (Building a Bridge)',
    category: 'Grandmaster Endgames',
    elo: 2380,
    orientation: 'white',
    summary:
      'The single most important winning Rook endgame in chess history: lift your Rook to the 4th rank, march your King out, and shield against checks by "building a bridge"!',
    keyPrinciple:
      'To free your King from in front of your 7th-rank pawn, play Rc4 (the 4th-rank bridge) BEFORE walking the King out!',
    initialFen: '3K4/1k1P4/8/8/8/8/4r3/2R5 w - - 0 1',
    simulationSteps: [
      {
        title: 'The Legendary Lucena Setup',
        explanation:
          'White’s Rook on c1 cuts off Black’s King on the b-file while the pawn stands one step from promotion. Now lift the Rook to the 4th rank to build the winning Bridge!',
        conceptTag: 'Lucena Setup',
        highlights: [
          { square: 'c4', type: 'key', label: 'Lift!' },
          { square: 'd4', type: 'target', label: 'Bridge' },
        ],
      },
      {
        move: 'Rc4',
        title: 'Step 1: Lift to the 4th Rank!',
        explanation:
          'The Rook rises to c4, ready to slide across to d4 and block Black’s vertical checks later.',
        conceptTag: '4th-Rank Bridge',
        arrows: [{ from: 'c4', to: 'd4', color: 'gold' }],
      },
      {
        move: 'Rd2',
        title: 'Black Guards the d-File',
        explanation: 'Black attacks the pawn from behind to try to freeze White’s King.',
        conceptTag: 'Defense',
      },
      {
        move: 'Ke7',
        title: 'Marching the King Out',
        explanation: 'White steps away from the pawn to prepare promoting on d8.',
        conceptTag: 'Free the Pawn',
      },
      {
        move: 'Re2+',
        title: 'Check from Behind',
        explanation: 'Black begins spamming rear checks.',
        conceptTag: 'Harassment',
      },
      {
        move: 'Kd6',
        title: 'Zigzagging Toward the Bridge',
        explanation: 'White advances toward the Rook sitting safely on the 4th rank.',
        conceptTag: 'Zigzag',
      },
      {
        move: 'Rd2+',
        title: 'One More Check',
        explanation: 'Black keeps checking vertically.',
        conceptTag: 'Final Check',
      },
      {
        move: 'Ke6',
        title: 'Keeping the Pawn Guarded',
        explanation: 'Stepping beside the d-file readies d5 and the final Rook block.',
        conceptTag: 'Approach',
      },
      {
        move: 'Re2+',
        title: 'Still Checking',
        explanation: 'One step closer to the magic square.',
        conceptTag: 'Persistence',
      },
      {
        move: 'Kd5',
        title: 'Ready to Drop the Bridge!',
        explanation: 'White reaches the 5th rank directly above d4!',
        conceptTag: 'Bridge Ready',
        highlights: [{ square: 'd4', type: 'key', label: 'Block!' }],
      },
      {
        move: 'Rd2+',
        title: 'The Final Check',
        explanation: 'Now Black’s checks come to a permanent halt.',
        conceptTag: 'Last Check',
      },
      {
        move: 'Rd4',
        title: 'The Bridge Is Built!',
        explanation:
          'CHECK STOPPED! Guarded by the d5-King, the Rook shuts the door on Black’s checks forever — d8=Q is completely unstoppable!',
        conceptTag: 'Lucena Victory',
        arrows: [{ from: 'd7', to: 'd8', color: 'emerald' }],
      },
    ],
    practiceFen: '3K4/1k1P4/8/8/8/8/4r3/2R5 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Rc4'],
        opponentReply: 'Rd2',
        prompt: 'Start the famous Lucena winning technique! Lift your Rook to the 4th rank to prepare the Bridge.',
        successNote: 'Perfect! Keeping the King cut off on the b-file while lifting to c4 sets up the Bridge.',
        hintPiece: 'c1',
        hintArrow: { from: 'c1', to: 'c4', color: 'emerald' },
        wrongMoveHint: 'Slide your c1-Rook up to the 4th rank (Rc4).',
      },
      {
        playerMoves: ['Ke7'],
        opponentReply: 'Re2+',
        prompt: 'Now march your King out from in front of the pawn toward the Bridge!',
        successNote: 'Textbook Lucena! From here Kd6→Ke6→Kd5→Rd4 stops all checks and promotes.',
        hintPiece: 'd8',
        hintArrow: { from: 'd8', to: 'e7', color: 'gold' },
        wrongMoveHint: 'Step your King out to e7 while keeping the Rook safe.',
      },
    ],
  },
  {
    id: 'l34-philidor-position',
    tierId: 'tier6',
    number: 34,
    title: 'The Philidor Position (3rd-Rank Rook Defense)',
    category: 'Grandmaster Endgames',
    elo: 2440,
    orientation: 'black',
    summary:
      'Draw almost ANY down-a-pawn Rook endgame effortlessly: park your Rook passively on the 6th rank (your 3rd rank), then drop behind to spam rear checks the second the pawn advances!',
    keyPrinciple:
      'Hold the 3rd rank to keep the enemy King out. The moment the pawn crosses onto that rank, drop immediately to the back rank and check from behind!',
    initialFen: '4k3/8/r7/4P3/4K3/8/8/6R1 b - - 0 1',
    simulationSteps: [
      {
        title: 'The Wall on the 6th Rank',
        explanation:
          'Black’s Rook slices across the 6th rank (Black’s 3rd rank!), preventing White’s King from stepping past the pawn.',
        conceptTag: '3rd-Rank Shield',
        arrows: [{ from: 'a6', to: 'h6', color: 'emerald' }],
      },
      {
        move: 'Rb6',
        title: 'Waiting Patiently on the 6th',
        explanation: 'As long as White’s pawn remains on e5, Black simply keeps sliding horizontally along the 6th rank.',
        conceptTag: 'Passive Shield',
      },
      {
        move: 'e6',
        title: 'White Pushes the Pawn!',
        explanation: 'NOW the Golden Rule triggers: the instant the pawn crosses to the 6th rank, leave the 6th rank and sprint behind White’s King!',
        conceptTag: 'Trigger Move',
      },
      {
        move: 'Rb2',
        title: 'Dropping Behind for Rear Checks!',
        explanation: 'White’s King no longer has a pawn shield behind it! Whenever White steps up (like Kf5), Black delivers endless checks from behind (Rf2+, etc.).',
        conceptTag: 'Rear Attack',
        arrows: [{ from: 'b2', to: 'f2', color: 'gold' }],
      },
      {
        move: 'Kf5',
        title: 'Trying to Shelter',
        explanation: 'White marches forward trying to force mate.',
        conceptTag: 'Push',
      },
      {
        move: 'Rf2+',
        title: 'Perpetual Check Secured!',
        explanation: 'The King cannot hide anywhere without abandoning the e6-pawn. Textbook Philidor Draw!',
        conceptTag: 'Easy Draw',
        arrows: [{ from: 'f2', to: 'f5', color: 'emerald' }],
      },
    ],
    practiceFen: '4k3/8/1r6/4P3/4K3/8/8/6R1 b - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Ra6', 'Rc6', 'Rh6', 'Rb4+', 'Rb5'],
        opponentReply: 'Kf5',
        prompt: 'Hold the Philidor Defense as Black! Slide your Rook cleanly along your 3rd rank (the 6th rank).',
        successNote: 'Rock-solid shield! Keeping the Rook on the 6th stops White’s King from infiltrating.',
        hintPiece: 'b6',
        hintArrow: { from: 'b6', to: 'a6', color: 'emerald' },
        wrongMoveHint: 'Keep your Rook guarding the entire 6th rank (e.g., Ra6 or Rc6).',
      },
    ],
  },
  {
    id: 'l35-zugzwang-triangulation',
    tierId: 'tier6',
    number: 35,
    title: 'Zugzwang & Triangulation',
    category: 'Grandmaster Endgames',
    elo: 2510,
    orientation: 'white',
    summary:
      'Force your opponent into the dreaded "obligation to move" where every legal move destroys their own position — turning a tiny pawn edge into forced victory.',
    keyPrinciple:
      'When your opponent has zero spare moves, place them in Zugzwang so their own turn hands you the winning square.',
    initialFen: '6k1/8/5KP1/8/8/8/8/8 w - - 0 1',
    simulationSteps: [
      {
        title: 'Forcing Zugzwang on the Edge',
        explanation:
          'White has just one tiny pawn, yet 1. g7 forces Black into absolute Zugzwang — every legal move drops straight into a promoted Queen!',
        conceptTag: 'Zugzwang',
        highlights: [
          { square: 'g7', type: 'key', label: 'Key Sq' },
          { square: 'h7', type: 'danger', label: 'Forced' },
        ],
      },
      {
        move: 'g7',
        title: 'Stealing the Escape Squares',
        explanation: 'Black has ONLY ONE legal move on the entire board: 1... Kh7.',
        conceptTag: 'Forcing Pawn',
      },
      {
        move: 'Kh7',
        title: 'The Sole Legal Move',
        explanation: 'Now watch how Kf7 seals the win immediately.',
        conceptTag: 'Forced Move',
      },
      {
        move: 'Kf7',
        title: 'Total Zugzwang!',
        explanation: 'Black must step aside to h6 — and g8=Q queens effortlessly next move!',
        conceptTag: 'Promotion Locked',
        arrows: [{ from: 'g7', to: 'g8', color: 'emerald' }],
      },
    ],
    practiceFen: '6k1/8/5KP1/8/8/8/8/8 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['g7'],
        opponentReply: 'Kh7',
        prompt: 'Find the precise winning move that puts Black into complete Zugzwang!',
        successNote: 'Surgical accuracy! Black’s King is forced right to h7.',
        hintPiece: 'g6',
        hintArrow: { from: 'g6', to: 'g7', color: 'emerald' },
        wrongMoveHint: 'Advance the pawn to g7 — watch how Black has only one legal move.',
      },
      {
        playerMoves: ['Kf7'],
        prompt: 'Deliver the final Zugzwang step guaranteeing promotion on g8!',
        successNote: 'Unstoppable promotion! Zugzwang converts quiet endgames into clean wins.',
        hintPiece: 'f6',
        hintArrow: { from: 'f6', to: 'f7', color: 'gold' },
        wrongMoveHint: 'Step your King to f7 to escort the g7-pawn onto g8.',
      },
    ],
  },
  {
    id: 'l36-gm-breakthrough',
    tierId: 'tier6',
    number: 36,
    title: 'Grandmaster Pawn Breakthrough & Dynamic Sacrifice',
    category: 'Grandmaster Endgames',
    elo: 2600,
    orientation: 'white',
    summary:
      'Shatter an apparently equal pawn wall by sacrificing two pawns simultaneously to create an unstoppable runaway Queen — pure Grandmaster artistry.',
    keyPrinciple:
      'Material means nothing when your final pawn crosses the finish line first. Calculate the famous 3-vs-3 Pawn Breakthrough!',
    initialFen: '8/5ppp/8/5PPP/8/8/8/4k2K w - - 0 1',
    simulationSteps: [
      {
        title: 'The Famous 3-vs-3 Breakthrough',
        explanation:
          'Equal pawns, equal material — yet White wins ON THE SPOT with a dazzling pawn sacrifice!',
        conceptTag: 'GM Masterpiece',
        highlights: [
          { square: 'g6', type: 'target', label: 'Break!' },
          { square: 'f5', type: 'key' },
          { square: 'g5', type: 'key' },
          { square: 'h5', type: 'key' },
        ],
      },
      {
        move: 'g6',
        title: 'The First Pawn Sacrifice!',
        explanation: '1. g6! strikes BOTH f7 and h7 at the exact same moment. Whichever way Black recaptures, the opposite flank pawn crashes right through!',
        conceptTag: 'Breakthrough',
        arrows: [
          { from: 'g6', to: 'f7', color: 'crimson' },
          { from: 'g6', to: 'h7', color: 'crimson' },
        ],
      },
      {
        move: 'fxg6',
        title: 'Black Captures Toward the Center',
        explanation: 'Seems solid — now watch the stunning second sacrifice!',
        conceptTag: 'Response',
      },
      {
        move: 'h6',
        title: 'The Decisive Second Sacrifice!',
        explanation: 'h6 breaks open the final wall. After 2... gxh6 3. f6!, the f-pawn races straight to f8=Q.',
        conceptTag: 'Double Deflection',
        arrows: [{ from: 'f5', to: 'f6', color: 'gold' }],
      },
      {
        move: 'gxh6',
        title: 'Black Accepts Again',
        explanation: 'Now the f-file explodes wide open.',
        conceptTag: 'Deflected',
      },
      {
        move: 'f6',
        title: 'Unstoppable Promotion!',
        explanation: 'White’s f-pawn races straight to f8=Q — pure chess beauty.',
        conceptTag: 'Runaway Pawn',
        arrows: [{ from: 'f6', to: 'f8', color: 'emerald' }],
      },
    ],
    practiceFen: '8/5ppp/8/5PPP/8/8/8/4k2K w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['g6'],
        opponentReply: 'fxg6',
        prompt: 'Find the Grandmaster 3-vs-3 Pawn Breakthrough sacrifice!',
        successNote: 'Brilliant! Now deliver the second pawn sacrifice on the opposite wing.',
        hintPiece: 'g5',
        hintArrow: { from: 'g5', to: 'g6', color: 'crimson' },
        wrongMoveHint: 'Sacrifice your center g-pawn straight forward to g6!',
      },
      {
        playerMoves: ['h6'],
        opponentReply: 'gxh6',
        prompt: 'Deflect the g7-pawn away so your f5-pawn becomes unstoppable!',
        successNote: 'Stunning sacrifice! Now unleash the passed pawn.',
        hintPiece: 'h5',
        hintArrow: { from: 'h5', to: 'h6', color: 'gold' },
        wrongMoveHint: 'Sacrifice your h5-pawn on h6 to clear the path for the f-pawn.',
      },
      {
        playerMoves: ['f6'],
        prompt: 'Push your runaway pawn past the enemy defense!',
        successNote: 'GRANDMASTER LEVEL UNLOCKED! Your f-pawn queens irresistibly on f8.',
        hintPiece: 'f5',
        hintArrow: { from: 'f5', to: 'f6', color: 'emerald' },
        wrongMoveHint: 'Push your f5-pawn to f6!',
      },
    ],
  },
];
