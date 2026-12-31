import type { Lesson } from '../../types/chess';

export const TIER4_LESSONS: Lesson[] = [
  {
    id: 'l21-smothered-mate',
    tierId: 'tier4',
    number: 21,
    title: 'Smothered Mate (Philidor’s Legacy)',
    category: 'Attacking Patterns',
    elo: 1520,
    orientation: 'white',
    summary:
      'One of chess’s most breathtaking combinations: sacrifice your Queen to force the enemy King to trap itself inside its own pieces for a lone Knight mate!',
    keyPrinciple:
      'When a Knight and Queen team up along the a2–g8 diagonal against a boxed-in corner King, always calculate the Qg8+ sacrifice.',
    initialFen: '5rk1/5Npp/8/8/8/1Q6/5PPP/6K1 w - - 0 1',
    simulationSteps: [
      {
        title: 'The Classic Philidor Legacy Setup',
        explanation:
          'White’s Queen on b3 slices cleanly along the a2–g8 diagonal straight behind the f7-Knight! Jumping the Knight unveils a devastating Double Check.',
        conceptTag: 'Loaded Battery',
        arrows: [
          { from: 'b3', to: 'g8', color: 'crimson' },
          { from: 'f7', to: 'h6', color: 'gold' },
        ],
      },
      {
        move: 'Nh6+',
        title: 'Devastating Double Check!',
        explanation:
          'BOTH the h6-Knight and the b3-Queen give check at the same moment! Black CANNOT capture either piece — the King is forced into the h8 corner.',
        conceptTag: 'Double Check',
        arrows: [
          { from: 'b3', to: 'g8', color: 'emerald' },
          { from: 'h6', to: 'g8', color: 'gold' },
        ],
      },
      {
        move: 'Kh8',
        title: 'Forced Into the Corner',
        explanation: 'g8 is sealed by Double Check, so h8 is the sole legal escape square.',
        conceptTag: 'Forced Move',
      },
      {
        move: 'Qg8+',
        title: 'The Immortal Queen Sacrifice!',
        explanation:
          'CHECK! The h8-King cannot capture on g8 because the h6-Knight protects the Queen. Black MUST capture with the Rook!',
        conceptTag: 'Queen Sacrifice',
        arrows: [{ from: 'h6', to: 'g8', color: 'gold' }],
      },
      {
        move: 'Rxg8',
        title: 'Trapping Its Own King',
        explanation: 'Black’s own Rook now steals the final escape square next to the King.',
        conceptTag: 'Smothered',
      },
      {
        move: 'Nf7#',
        title: 'Smothered Mate!',
        explanation:
          'A lone Knight delivers checkmate! Black’s King is completely smothered by its own Rook and pawns.',
        conceptTag: 'Checkmate',
        highlights: [{ square: 'h8', type: 'danger', label: 'Mate!' }],
      },
    ],
    practiceFen: '5rk1/5Npp/8/8/8/1Q6/5PPP/6K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Nh6+'],
        opponentReply: 'Kh8',
        prompt: 'Unleash Philidor’s Legacy! Find the Double Check that forces Black into the corner.',
        successNote: 'Brilliant double check! Now sacrifice your Queen on g8.',
        hintPiece: 'f7',
        hintArrow: { from: 'f7', to: 'h6', color: 'emerald' },
        wrongMoveHint: 'Jump your f7-Knight to h6 to deliver Double Check with your b3-Queen.',
      },
      {
        playerMoves: ['Qg8+'],
        opponentReply: 'Rxg8',
        prompt: 'Force Black’s Rook to smother its own King with a breathtaking sacrifice!',
        successNote: 'Incredible Queen sacrifice! Finish with the Knight.',
        hintPiece: 'b3',
        hintArrow: { from: 'b3', to: 'g8', color: 'crimson' },
        wrongMoveHint: 'Sacrifice your Queen on g8 (protected by your h6-Knight!).',
      },
      {
        playerMoves: ['Nf7#'],
        prompt: 'Deliver the iconic Smothered Checkmate!',
        successNote: 'MASTERPIECE! Philidor’s Legacy unlocked.',
        hintPiece: 'h6',
        hintArrow: { from: 'h6', to: 'f7', color: 'gold' },
        wrongMoveHint: 'Jump your h6-Knight back to f7 for checkmate!',
      },
    ],
  },
  {
    id: 'l22-greek-gift',
    tierId: 'tier4',
    number: 22,
    title: 'The Greek Gift Sacrifice (Bxh7+)',
    category: 'Attacking Patterns',
    elo: 1580,
    orientation: 'white',
    summary:
      'Destroy Black’s castled kingside by sacrificing your Bishop on h7, pulling the King into the open field for a decisive Knight + Queen mating attack.',
    keyPrinciple:
      'Check the 3 Green Lights before Bxh7+: (1) No f6-Knight guarding h7, (2) Knight ready for Ng5+, (3) Queen ready for Qh5!',
    initialFen: 'r1bq1rk1/ppp2ppp/2n1p3/3pP3/3P4/2PB1N2/PP3PPP/R2QK2R w KQ - 0 1',
    simulationSteps: [
      {
        title: 'All 3 Green Lights Are Lit!',
        explanation:
          'Black lacks a Knight on f6, White’s e5-pawn locks out Black’s defenders, the d3-Bishop aims at h7, f3-Knight eyes g5, and d1-Queen aims at h5!',
        conceptTag: 'Checklist Ready',
        arrows: [
          { from: 'd3', to: 'h7', color: 'crimson' },
          { from: 'f3', to: 'g5', color: 'emerald' },
          { from: 'd1', to: 'h5', color: 'gold' },
        ],
        highlights: [{ square: 'h7', type: 'danger', label: 'Target' }],
      },
      {
        move: 'Bxh7+',
        title: 'The Greek Gift Sacrifice!',
        explanation: 'White smashes open the h7-pawn shelter, dragging Black’s King out into a mating net.',
        conceptTag: 'Sacrifice',
      },
      {
        move: 'Kxh7',
        title: 'Accepting the Gift',
        explanation: 'Black captures the Bishop — now the King is dangerously exposed.',
        conceptTag: 'Lure',
      },
      {
        move: 'Ng5+',
        title: 'The Knight Joins with Check',
        explanation: 'Clearing the diagonal for the Queen to leap straight to h5!',
        conceptTag: 'Clearance Check',
        arrows: [{ from: 'd1', to: 'h5', color: 'emerald' }],
      },
      {
        move: 'Kg8',
        title: 'Retreating Too Late',
        explanation: 'Returning to g8 allows Qh5 threatening immediate mate on h7 and h8.',
        conceptTag: 'King Hunt',
      },
      {
        move: 'Qh5',
        title: 'Unstoppable Mate Threat!',
        explanation: 'White threatens Qh7# AND Qh8#! Black must give up the Queen or massive material just to survive a few more moves.',
        conceptTag: 'Crushing Attack',
        arrows: [
          { from: 'h5', to: 'h7', color: 'crimson' },
          { from: 'h5', to: 'h8', color: 'crimson' },
        ],
      },
    ],
    practiceFen: 'r1bq1rk1/ppp2ppp/2n1p3/3pP3/3P4/2PB1N2/PP3PPP/R2QK2R w KQ - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Bxh7+'],
        opponentReply: 'Kxh7',
        prompt: 'All 3 Greek Gift conditions are met! Unleash the classic Bishop sacrifice.',
        successNote: 'Bold strike! The Black King is ripped out into the open.',
        hintPiece: 'd3',
        hintArrow: { from: 'd3', to: 'h7', color: 'crimson' },
        wrongMoveHint: 'Sacrifice your light-squared Bishop on h7.',
      },
      {
        playerMoves: ['Ng5+'],
        opponentReply: 'Kg8',
        prompt: 'Bring the Knight in with check to open the Queen’s path to h5.',
        successNote: 'Now the h-file and d1–h5 diagonal are wide open!',
        hintPiece: 'f3',
        hintArrow: { from: 'f3', to: 'g5', color: 'emerald' },
        wrongMoveHint: 'Jump your f3-Knight to g5 with check.',
      },
      {
        playerMoves: ['Qh5'],
        prompt: 'Deliver the devastating mating threat on h7.',
        successNote: 'Textbook Greek Gift mastery! Black cannot stop the attack without huge losses.',
        hintPiece: 'd1',
        hintArrow: { from: 'd1', to: 'h5', color: 'gold' },
        wrongMoveHint: 'Swing your Queen straight to h5.',
      },
    ],
  },
  {
    id: 'l23-anastasias-mate',
    tierId: 'tier4',
    number: 23,
    title: 'Anastasia’s Mate',
    category: 'Attacking Patterns',
    elo: 1640,
    orientation: 'white',
    summary:
      'Use a Knight on e7 to slice off the g8 and g6 escape squares while sacrificing your Queen on h7 to unleash a lethal Rook mate on the h-file.',
    keyPrinciple:
      'A Knight on e7 + a Rook sliding onto the h-file creates an inescapable corridor along the edge of the board.',
    initialFen: '5rk1/4Nppp/8/7Q/8/4R3/6PP/6K1 w - - 0 1',
    simulationSteps: [
      {
        title: 'The Edge Corridor',
        explanation:
          'White’s Knight on e7 controls g8 AND g6. Once Black’s King is lured onto h7, the e3-Rook swings smoothly to h3 for checkmate!',
        conceptTag: 'Knight Wall',
        highlights: [
          { square: 'g8', type: 'danger', label: 'Covered' },
          { square: 'g6', type: 'danger', label: 'Covered' },
        ],
        arrows: [
          { from: 'h5', to: 'h7', color: 'crimson' },
          { from: 'e3', to: 'h3', color: 'emerald' },
        ],
      },
      {
        move: 'Qxh7+',
        title: 'The Queen Sacrifice!',
        explanation:
          'White blasts open h7 with check! Because the e7-Knight guards g8, Black’s ONLY legal move is capturing the Queen.',
        conceptTag: 'Decoy Sacrifice',
      },
      {
        move: 'Kxh7',
        title: 'Forced onto the Open h-File',
        explanation: 'The King steps right into the deadly corridor beside its own g7-pawn.',
        conceptTag: 'Forced Move',
      },
      {
        move: 'Rh3#',
        title: 'Anastasia’s Checkmate!',
        explanation:
          'The Rook slides to h3 delivering checkmate! g8 and g6 are guarded by the Knight, g7 is blocked by Black’s own pawn.',
        conceptTag: 'Checkmate',
        arrows: [{ from: 'h3', to: 'h7', color: 'crimson' }],
      },
    ],
    practiceFen: '5rk1/4Nppp/8/7Q/8/4R3/6PP/6K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Qxh7+'],
        opponentReply: 'Kxh7',
        prompt: 'Spot Anastasia’s Mate! Sacrifice your Queen to drag the Black King onto the h-file.',
        successNote: 'Fearless sacrifice! Now deliver the finishing blow.',
        hintPiece: 'h5',
        hintArrow: { from: 'h5', to: 'h7', color: 'crimson' },
        wrongMoveHint: 'Capture on h7 with your Queen — the e7-Knight traps the King!',
      },
      {
        playerMoves: ['Rh3#'],
        prompt: 'Swing the Rook to the open h-file for checkmate!',
        successNote: 'Textbook Anastasia’s Mate! Pure geometric beauty.',
        hintPiece: 'e3',
        hintArrow: { from: 'e3', to: 'h3', color: 'emerald' },
        wrongMoveHint: 'Slide your e3-Rook to h3.',
      },
    ],
  },
  {
    id: 'l24-decoy-clearance',
    tierId: 'tier4',
    number: 24,
    title: 'Decoy & Clearance Sacrifice',
    category: 'Calculation',
    elo: 1700,
    orientation: 'white',
    summary:
      'Clear a critical square or lure the King forward by sacrificing your Rook with tempo — opening the highway for an unstoppable Queen checkmate.',
    keyPrinciple:
      'When your own piece stands in the way of a winning blow, sacrifice it with check so your opponent cannot decline!',
    initialFen: '5rk1/5pp1/8/8/8/3B1Q2/5PP1/6KR w - - 0 1',
    simulationSteps: [
      {
        title: 'The Clearance Idea',
        explanation:
          'White’s Rook on h1 aims straight at h8, while the d3-Bishop already guards h7! Sacrificing the Rook clears the h-file with check and forces the King right into a mating net.',
        conceptTag: 'Clearance',
        arrows: [
          { from: 'h1', to: 'h8', color: 'crimson' },
          { from: 'd3', to: 'h7', color: 'gold' },
        ],
      },
      {
        move: 'Rh8+',
        title: 'Rook Sacrifice on h8!',
        explanation:
          'Because f8 is occupied and the d3-Bishop guards h7, Black’s King MUST capture on h8.',
        conceptTag: 'Forced Deflection',
      },
      {
        move: 'Kxh8',
        title: 'King Steps Into the Trap',
        explanation: 'White’s Queen now sprints onto the wide-open h-file.',
        conceptTag: 'Forced Move',
      },
      {
        move: 'Qh5+',
        title: 'Queen Enters with Check!',
        explanation: 'Only one legal move remains for Black.',
        conceptTag: 'Tempo',
      },
      {
        move: 'Kg8',
        title: 'Cornered Again',
        explanation: 'Forced right back in front of the Bishop battery.',
        conceptTag: 'Forced Move',
      },
      {
        move: 'Qh7#',
        title: 'Checkmate!',
        explanation: 'Protected by the d3-Bishop, the Queen seals the game on h7.',
        conceptTag: 'Checkmate',
        arrows: [{ from: 'd3', to: 'h7', color: 'gold' }],
      },
    ],
    practiceFen: '5rk1/5pp1/8/8/8/3B1Q2/5PP1/6KR w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Rh8+'],
        opponentReply: 'Kxh8',
        prompt: 'Find the forced Mate in 3! Sacrifice your Rook to clear the h-file for the Queen.',
        successNote: 'Electric clearance sacrifice! Now bring the Queen onto the open h-file.',
        hintPiece: 'h1',
        hintArrow: { from: 'h1', to: 'h8', color: 'crimson' },
        wrongMoveHint: 'Send your h1-Rook straight to h8 with check!',
      },
      {
        playerMoves: ['Qh5+'],
        opponentReply: 'Kg8',
        prompt: 'Deliver check on the h-file to drive the King back to g8.',
        successNote: 'One move left — finish the pattern!',
        hintPiece: 'f3',
        hintArrow: { from: 'f3', to: 'h5', color: 'emerald' },
        wrongMoveHint: 'Slide your Queen from f3 to h5 with check.',
      },
      {
        playerMoves: ['Qh7#'],
        prompt: 'Deliver checkmate supported by your light-squared Bishop!',
        successNote: 'Flawless Mate in 3! Always look for forcing sacrifices that open files.',
        hintPiece: 'h5',
        hintArrow: { from: 'h5', to: 'h7', color: 'gold' },
        wrongMoveHint: 'Move the Queen to h7 for checkmate.',
      },
    ],
  },
  {
    id: 'l25-zwischenzug',
    tierId: 'tier4',
    number: 25,
    title: 'Zwischenzug (The In-Between Move)',
    category: 'Calculation',
    elo: 1760,
    orientation: 'white',
    summary:
      'Break automatic "you take, I take" autopilot by inserting an unexpected intermediate check or threat BEFORE recapturing.',
    keyPrinciple:
      'Always ask before an automatic recapture: "Do I have a stronger CHECK or Queen threat first?"',
    initialFen: 'r3k2r/ppp2ppp/2n5/3q4/3P4/3B4/PPP2PPP/R2QR1K1 w kq - 0 1',
    simulationSteps: [
      {
        title: 'Think Beyond Automatic Moves',
        explanation:
          'Grandmasters scan for an intermezzo (Zwischenzug) — a forcing check or line attack that wins material before your opponent can finish their idea!',
        conceptTag: 'Intermediate Move',
      },
      {
        move: 'Be4',
        title: 'The Power of Tempo',
        explanation: 'White attacks the Queen while X-raying Black’s a8-Rook and c6-Knight along the a8–h1 diagonal!',
        conceptTag: 'Skewer / Pin',
        arrows: [{ from: 'e4', to: 'a8', color: 'emerald' }],
      },
      {
        move: 'Qd7',
        title: 'Queen Retreats',
        explanation: 'Black steps back to protect the Knight — too late!',
        conceptTag: 'Retreat',
      },
      {
        move: 'Bxc6',
        title: 'Winning the Knight with Pin!',
        explanation: 'Black faces crushing tactical pressure along the e-file and dark squares — White wins material decisively.',
        conceptTag: 'Tactical Surge',
        arrows: [{ from: 'c6', to: 'e8', color: 'crimson' }],
      },
    ],
    practiceFen: '4k3/ppp2ppp/2n5/3q4/8/3B4/PPP2PPP/R2QR1K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Be4', 'Bg6+'],
        opponentReply: 'Qe6',
        prompt: 'Insert a sharp intermediate Bishop move that attacks the Queen or delivers discovered check!',
        successNote: 'Classic Zwischenzug! Forcing tempo moves turn good positions into winning ones.',
        hintPiece: 'd3',
        hintArrow: { from: 'd3', to: 'e4', color: 'emerald' },
        wrongMoveHint: 'Move your d3-Bishop to e4 (or g6+) to unleash a powerful tempo attack.',
      },
    ],
  },
];
