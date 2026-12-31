import type { Lesson } from '../../types/chess';

export const TIER1_LESSONS: Lesson[] = [
  {
    id: 'l06-scholars-mate',
    tierId: 'tier1',
    number: 6,
    title: 'Scholar’s Mate & How to Refute It',
    category: 'Checkmates',
    elo: 450,
    orientation: 'white',
    summary:
      'Recognize the most famous 4-move checkmate trap targeting f7 — and learn how to punish greedy early Queen attacks.',
    keyPrinciple:
      'The f7 (and f2) square is only defended by the King at the start of the game.',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    simulationSteps: [
      {
        title: 'The Vulnerable f7 Square',
        explanation:
          'Right at the start, f7 is guarded solely by Black’s King. Scholar’s Mate teams up the Queen and Bishop to hit f7 simultaneously.',
        conceptTag: 'Weak Point',
        highlights: [{ square: 'f7', type: 'danger', label: 'Weak' }],
      },
      {
        move: 'e4',
        title: 'Open the Bishop & Queen',
        explanation: '1. e4 releases both the f1-Bishop and the d1-Queen.',
        conceptTag: 'Development',
      },
      {
        move: 'e5',
        title: 'Black Mirrors',
        explanation: 'Standard central response.',
        conceptTag: 'Symmetry',
      },
      {
        move: 'Bc4',
        title: 'First Attacker on f7',
        explanation: 'The Bishop aims directly at the soft f7-pawn.',
        conceptTag: 'Battery Part 1',
        arrows: [{ from: 'c4', to: 'f7', color: 'gold' }],
      },
      {
        move: 'Nc6',
        title: 'Developing Without Noticing',
        explanation: 'Black develops normally — still fine for now.',
        conceptTag: 'Setup',
      },
      {
        move: 'Qh5',
        title: 'Second Attacker on f7',
        explanation:
          'Now BOTH Queen and Bishop strike f7! If Black ignores the threat (like 3... Bc5?? or 3... Nf6??), White mates on move 4.',
        conceptTag: 'Battery Part 2',
        arrows: [
          { from: 'h5', to: 'f7', color: 'crimson' },
          { from: 'c4', to: 'f7', color: 'crimson' },
        ],
      },
      {
        move: 'Nf6',
        title: 'The Blunder!',
        explanation:
          '3... Nf6?? attacks the Queen, forgetting it is one step too late — Qxf7# ends the game instantly.',
        conceptTag: 'Blunder',
      },
      {
        move: 'Qxf7#',
        title: 'Scholar’s Mate!',
        explanation:
          'Checkmate! The Black King cannot capture on f7 because the c4-Bishop protects the Queen.',
        conceptTag: 'Checkmate',
        arrows: [{ from: 'c4', to: 'f7', color: 'emerald' }],
        highlights: [{ square: 'e8', type: 'danger', label: 'Mate' }],
      },
    ],
    practiceFen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
    practiceTurns: [
      {
        playerMoves: ['g6', 'Qe7', 'Nh6'],
        opponentReply: 'Qf3',
        prompt: 'Stop White’s checkmate threat on f7! (Best move: attack the Queen with g6.)',
        successNote: 'Brilliant defense! You blocked the diagonal and chased White’s Queen away.',
        hintPiece: 'g7',
        hintArrow: { from: 'g7', to: 'g6', color: 'emerald' },
        wrongMoveHint: 'Block the h5–f7 attack using a pawn push (g6) or defend f7 with Qe7.',
      },
      {
        playerMoves: ['Nf6'],
        prompt: 'White tried again with Qf3! Block the f-file and develop a piece simultaneously.',
        successNote: 'Checkmate completely refuted! Black now has smooth development.',
        hintPiece: 'g8',
        hintArrow: { from: 'g8', to: 'f6', color: 'emerald' },
        wrongMoveHint: 'Jump your g8-Knight to f6 to shield f7 and develop actively.',
      },
    ],
  },
  {
    id: 'l07-back-rank-mate',
    tierId: 'tier1',
    number: 7,
    title: 'Back-Rank Checkmate',
    category: 'Checkmates',
    elo: 500,
    orientation: 'white',
    summary:
      'Trap an unguarded enemy King behind its own wall of pawns using a Rook or Queen on the 8th rank.',
    keyPrinciple:
      'Always give your castled King "luft" (a breathing square like h3/h6) before your opponent strikes your back rank.',
    initialFen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    simulationSteps: [
      {
        title: 'Trapped Behind Friendly Pawns',
        explanation:
          'Black’s pawns on f7, g7, and h7 form a wall. They protect the King from frontal checks — but steal every escape square on the 7th rank!',
        conceptTag: 'Corridor Trap',
        highlights: [
          { square: 'f7', type: 'danger', label: 'Blocked' },
          { square: 'g7', type: 'danger', label: 'Blocked' },
          { square: 'h7', type: 'danger', label: 'Blocked' },
        ],
        arrows: [{ from: 'd1', to: 'd8', color: 'emerald' }],
      },
      {
        move: 'Rd8#',
        title: 'Instant Back-Rank Checkmate',
        explanation:
          'One vertical glide to d8 seals the game! The Black King has no square on the 8th rank and cannot jump past its own pawns.',
        conceptTag: 'Checkmate',
        arrows: [{ from: 'd8', to: 'g8', color: 'crimson' }],
      },
    ],
    practiceFen: '5rk1/5ppp/8/8/8/8/5PPP/R3R1K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Ra8', 'Re8'],
        opponentReply: 'Rxa8',
        prompt: 'Break through the back rank! Even if Black captures, your second Rook follows up.',
        successNote: 'Decoy executed! Black’s Rook was forced away from defending the 8th rank.',
        hintPiece: 'a1',
        hintArrow: { from: 'a1', to: 'a8', color: 'emerald' },
        wrongMoveHint: 'Send one of your Rooks straight to the 8th rank (e8 or a8) to overload Black’s Rook.',
      },
      {
        playerMoves: ['Re8#'],
        prompt: 'Finish the pattern with checkmate!',
        successNote: 'Back-Rank Checkmate! Remember this double-Rook battering ram pattern forever.',
        hintPiece: 'e1',
        hintArrow: { from: 'e1', to: 'e8', color: 'crimson' },
        wrongMoveHint: 'Deliver the killing blow on e8.',
      },
    ],
  },
  {
    id: 'l08-two-rook-ladder',
    tierId: 'tier1',
    number: 8,
    title: 'The Two-Rook Ladder Mate',
    category: 'Checkmates',
    elo: 580,
    orientation: 'white',
    summary:
      'Use two Rooks as alternating lawnmowers to push the lone enemy King smoothly to the edge of the board and deliver checkmate.',
    keyPrinciple:
      'One Rook holds the fence (cuts off a rank), the other Rook delivers check and forces the King back.',
    initialFen: '4k3/8/8/8/R7/1R6/8/4K3 w - - 0 1',
    simulationSteps: [
      {
        title: 'The Fence & The Roller',
        explanation:
          'White’s a4-Rook keeps the Black King trapped on ranks 5–8. Alternating rank checks march the King upward like climbing a ladder.',
        conceptTag: 'Lawnmower Method',
        arrows: [
          { from: 'a4', to: 'h4', color: 'sky' },
          { from: 'b3', to: 'b5', color: 'emerald' },
        ],
      },
      {
        move: 'Rb5',
        title: 'Cutting Off the 5th Rank',
        explanation: 'The b3-Rook rises above the a4-Rook to shrink Black’s prison to just four ranks.',
        conceptTag: 'Fence',
      },
      {
        move: 'Kd7',
        title: 'King Steps Closer',
        explanation: 'Black marches down trying to bother one of the Rooks.',
        conceptTag: 'Counterplay',
      },
      {
        move: 'Ra6',
        title: 'Climb the Ladder',
        explanation: 'The a4-Rook hops cleanly above the b5-Rook, cutting off the 6th rank!',
        conceptTag: 'Alternating Ranks',
        arrows: [{ from: 'a6', to: 'h6', color: 'emerald' }],
      },
      {
        move: 'Kc7',
        title: 'Forced Back',
        explanation: 'Black steps sideways toward the Rooks. Stay alert — when the King attacks a Rook, slide the Rooks to the far side of the board!',
        conceptTag: 'Safe Distance',
      },
      {
        move: 'Rh5',
        title: 'Swing to the Far Wing',
        explanation: 'Keeping the Rooks far away from the King lets them resume rolling the ladder effortlessly on the kingside.',
        conceptTag: 'Reset Ladder',
        arrows: [{ from: 'b5', to: 'h5', color: 'gold' }],
      },
    ],
    practiceFen: '3k4/R7/8/8/8/8/1R6/4K3 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Rb8#'],
        prompt: 'The a7-Rook already cuts off the entire 7th rank! Deliver Ladder Mate in one move.',
        successNote: 'Clean Ladder Mate! One Rook guards the escape rank, the second delivers mate.',
        hintPiece: 'b2',
        hintArrow: { from: 'b2', to: 'b8', color: 'emerald' },
        wrongMoveHint: 'Slide the b2-Rook straight up to the 8th rank.',
      },
    ],
  },
  {
    id: 'l09-kq-box-mate',
    tierId: 'tier1',
    number: 9,
    title: 'King & Queen Box Checkmate',
    category: 'Checkmates',
    elo: 650,
    orientation: 'white',
    summary:
      'Shrink the enemy King’s box like a Knight’s jump away, walk your own King over, and deliver the final kiss-of-death mate without stalemating!',
    keyPrinciple:
      'Keep your Queen a Knight’s leap away to shrink the box fast — then stop before stalemate and bring your King.',
    initialFen: 'k7/8/1K6/8/8/8/6Q1/8 w - - 0 1',
    simulationSteps: [
      {
        title: 'Cornered on the Edge',
        explanation:
          'White’s King on b6 already guards a7, b7, and c7, locking Black’s King on the a8 corner! Only one Queen move is needed to finish.',
        conceptTag: 'Final Net',
        highlights: [
          { square: 'a7', type: 'danger' },
          { square: 'b7', type: 'danger' },
        ],
      },
      {
        move: 'Qb7#',
        title: 'Kiss of Death Checkmate!',
        explanation:
          'Protected by the b6-King, the Queen steps right next to the enemy King. Black cannot take the Queen and has zero escape squares.',
        conceptTag: 'Checkmate',
        arrows: [{ from: 'b6', to: 'b7', color: 'gold' }],
      },
    ],
    practiceFen: '4k3/8/4K3/8/8/8/3Q4/8 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Qd7+', 'Qa5', 'Qb4'],
        opponentReply: 'Kf8',
        prompt: 'Drive Black’s King toward the corner to complete a forced Mate in 2!',
        successNote: 'Sharp check! Black’s King is boxed right onto the back rank.',
        hintPiece: 'd2',
        hintArrow: { from: 'd2', to: 'd7', color: 'emerald' },
        wrongMoveHint: 'Check on d7 so your e6-King protects the Queen.',
      },
      {
        playerMoves: ['Qf7#', 'Qd8#'],
        prompt: 'Deliver checkmate right in front of your supporting King!',
        successNote: 'Kiss of Death Mate! Notice how your King protects the Queen up close.',
        hintPiece: 'd7',
        hintArrow: { from: 'd7', to: 'f7', color: 'crimson' },
        wrongMoveHint: 'Move the Queen to f7 (protected by e6-King) for checkmate.',
      },
    ],
  },
  {
    id: 'l10-stalemate-awareness',
    tierId: 'tier1',
    number: 10,
    title: 'Recognizing & Avoiding Stalemate',
    category: 'Checkmates',
    elo: 740,
    orientation: 'white',
    summary:
      'Stalemate turns a completely winning game into a tragic draw! Learn the danger geometry and how to give the enemy King one breathing square.',
    keyPrinciple:
      'Before moving when way ahead in material, always ask: "If this is NOT check, does my opponent have at least one legal move?"',
    initialFen: 'k7/8/1Q6/8/8/8/8/5K2 w - - 0 1',
    simulationSteps: [
      {
        title: 'The Deadly Stalemate Trap',
        explanation:
          'When White’s Queen sits on b6, it controls a7, b7, and b8! Moving passively with the King (like Kf2??) would leave Black with zero legal moves and zero checks — an instant stalemate draw.',
        conceptTag: 'Stalemate Alert',
        highlights: [
          { square: 'a7', type: 'danger', label: 'No!' },
          { square: 'b7', type: 'danger', label: 'No!' },
          { square: 'b8', type: 'danger', label: 'No!' },
        ],
      },
      {
        move: 'Qa6+',
        title: 'Keep Checking or Give Air',
        explanation:
          'Instead of accidentally stalemating, White checks on a6 so Black has a legal escape square to b8!',
        conceptTag: 'Avoid Stalemate',
        arrows: [{ from: 'a6', to: 'a8', color: 'emerald' }],
      },
      {
        move: 'Kb8',
        title: 'Black King Steps Out',
        explanation: 'Now the King is free to walk back and forth on the 8th rank while White brings the King closer for checkmate.',
        conceptTag: 'Safe Continuation',
      },
      {
        move: 'Ke2',
        title: 'March the King Up',
        explanation: 'With Black having the legal square c7/c8 available, White calmly marches the King forward to assist checkmate.',
        conceptTag: 'Winning Technique',
        arrows: [{ from: 'e2', to: 'b6', color: 'gold' }],
      },
    ],
    practiceFen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Qg7#', 'Qf8#', 'Qh7#'],
        prompt: 'White is completely winning — do NOT accidentally stalemate Black! Deliver checkmate in 1.',
        successNote: 'Brilliant! Instead of a careless draw, you delivered checkmate immediately.',
        hintPiece: 'f7',
        hintArrow: { from: 'f7', to: 'g7', color: 'emerald' },
        wrongMoveHint: 'Give CHECK with the Queen on g7, f8, or h7 (protected by your King!).',
      },
    ],
  },
];
