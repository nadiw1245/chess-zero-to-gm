import type { Lesson } from '../../types/chess';

export const TIER2_LESSONS: Lesson[] = [
  {
    id: 'l11-royal-knight-fork',
    tierId: 'tier2',
    number: 11,
    title: 'The Royal Knight Fork',
    category: 'Tactics',
    elo: 850,
    orientation: 'white',
    summary:
      'Attack two or more high-value targets simultaneously with a single Knight jump — especially the devastating King + Queen Royal Fork.',
    keyPrinciple:
      'Always scan squares that sit on the SAME color as two enemy royalty pieces (King, Queen, or Rook).',
    initialFen: 'r3k2r/pp3ppp/2n1q3/8/8/4N3/PPPP1PPP/R3R1K1 w kq - 0 1',
    simulationSteps: [
      {
        title: 'Spot the Royal Alignment',
        explanation:
          'Black’s King sits on e8 and Rook sits on a8. The square c7 attacks BOTH of them simultaneously — plus any Queen stepping into range!',
        conceptTag: 'Color Check',
        highlights: [
          { square: 'e8', type: 'target', label: 'King' },
          { square: 'a8', type: 'target', label: 'Rook' },
          { square: 'c7', type: 'key', label: 'Fork Sq' },
        ],
      },
      {
        move: 'Nd5',
        title: 'Threatening the Royal Fork!',
        explanation:
          '1. Nd5 attacks Black’s Queen AND threatens Nxc7+ forking King and Rook! Notice how the e1-Rook pins the Queen straight against the King on e8.',
        conceptTag: 'Fork Threat',
        arrows: [
          { from: 'd5', to: 'c7', color: 'gold' },
          { from: 'c7', to: 'e8', color: 'crimson' },
          { from: 'c7', to: 'a8', color: 'crimson' },
        ],
      },
      {
        move: 'Qxe1+',
        title: 'Black Sacrifices the Queen',
        explanation: 'Desperate to dodge the fork, Black captures on e1 with check.',
        conceptTag: 'Tactical Tension',
      },
      {
        move: 'Rxe1+',
        title: 'Recapture with Check',
        explanation: 'White wins Black’s Queen cleanly while keeping a crushing attack!',
        conceptTag: 'Initiative',
      },
    ],
    practiceFen: '2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Ne7+'],
        opponentReply: 'Kf8',
        prompt: 'Spot the Royal Fork! Jump your Knight to attack both Black’s King and Queen at the same time.',
        successNote: 'Royal Fork executed! Next move Nxc8 captures the Queen for free.',
        hintPiece: 'd5',
        hintArrow: { from: 'd5', to: 'e7', color: 'emerald' },
        wrongMoveHint: 'Move your d5-Knight to e7 — checking the g8-King AND attacking the c8-Queen!',
      },
      {
        playerMoves: ['Nxc8'],
        prompt: 'Collect the undefended Queen!',
        successNote: 'Crushing material gain! That Knight fork pattern wins hundreds of games.',
        hintPiece: 'e7',
        hintArrow: { from: 'e7', to: 'c8', color: 'gold' },
        wrongMoveHint: 'Capture the Queen on c8 with your Knight.',
      },
    ],
  },
  {
    id: 'l12-pins',
    tierId: 'tier2',
    number: 12,
    title: 'Absolute & Relative Pins',
    category: 'Tactics',
    elo: 940,
    orientation: 'white',
    summary:
      'Freeze an enemy piece in place by threatening a more valuable piece behind it — and learn the golden rule: "Pile Pressure on the Pinned Piece!"',
    keyPrinciple:
      'A pinned piece cannot run away. Pile up extra attackers on it (especially pawns!) until it collapses.',
    initialFen: '4k3/8/4n3/8/8/8/4Q3/4K3 w - - 0 1',
    simulationSteps: [
      {
        title: 'The Absolute Pin',
        explanation:
          'Black’s Knight on e6 is frozen by an absolute pin along the e-file against its own King on e8. Moving the Knight is literally illegal!',
        conceptTag: 'Absolute Pin',
        arrows: [{ from: 'e2', to: 'e8', color: 'emerald' }],
        highlights: [
          { square: 'e6', type: 'danger', label: 'Pinned' },
          { square: 'e8', type: 'target', label: 'King' },
        ],
      },
      {
        move: 'Qxe6+',
        title: 'Winning the Pinned Piece',
        explanation:
          'Because the Knight is completely undefended here, White simply scoops it off the board with check!',
        conceptTag: 'Cash In',
      },
    ],
    practiceFen: '4k3/8/3r1n2/8/2B5/8/8/4R1K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Re6+', 'Bb5+'],
        opponentReply: 'Kd7',
        prompt: 'Use a Bishop or Rook to pin Black’s piece against the King!',
        successNote: 'Strong pinning check! Keep piling pressure on pinned defenders.',
        hintPiece: 'c4',
        hintArrow: { from: 'c4', to: 'b5', color: 'emerald' },
        wrongMoveHint: 'Check along the a4–e8 diagonal with Bb5+ or pressure along the e-file.',
      },
    ],
  },
  {
    id: 'l13-skewer',
    tierId: 'tier2',
    number: 13,
    title: 'The Skewer (X-Ray Attack)',
    category: 'Tactics',
    elo: 1020,
    orientation: 'white',
    summary:
      'Think of a skewer as a reverse pin: strike the MORE valuable piece first, force it aside, and gobble up the prize sitting right behind it.',
    keyPrinciple:
      'Check the King along a file, rank, or diagonal whenever a Queen or Rook stands behind it on the same line.',
    initialFen: '4k2r/8/8/8/8/8/8/R5K1 w - - 0 1',
    simulationSteps: [
      {
        title: 'Setting Up the X-Ray Line',
        explanation:
          'Notice Black’s King (e8) and Rook (h8) both sit on the exact same 8th rank! If White checks from the side, the King MUST move and abandon its Rook.',
        conceptTag: 'Reverse Pin',
        arrows: [{ from: 'a8', to: 'h8', color: 'crimson' }],
        highlights: [
          { square: 'e8', type: 'target', label: 'King' },
          { square: 'h8', type: 'danger', label: 'Prize' },
        ],
      },
      {
        move: 'Ra8+',
        title: 'The Royal Skewer!',
        explanation:
          'CHECK! The Black King is forced to step off the 8th rank, completely uncovering the Rook on h8.',
        conceptTag: 'Skewer',
        arrows: [{ from: 'a8', to: 'h8', color: 'emerald' }],
      },
      {
        move: 'Kd7',
        title: 'King Must Abandon the Rook',
        explanation: 'There is no way for the King to escape AND keep protecting h8.',
        conceptTag: 'Forced Move',
      },
      {
        move: 'Rxh8',
        title: 'Free Rook!',
        explanation: 'White harvests the full Rook cleanly.',
        conceptTag: 'Material Gain',
      },
    ],
    practiceFen: '7q/8/5k2/8/8/8/8/4B1K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Bc3+'],
        opponentReply: 'Kf5',
        prompt: 'Find the diagonal Skewer! Check the King on f6 to win the Queen hiding behind it on h8.',
        successNote: 'Pure X-Ray brilliance! The King must flee and abandon the h8-Queen.',
        hintPiece: 'e1',
        hintArrow: { from: 'e1', to: 'c3', color: 'emerald' },
        wrongMoveHint: 'Slide your e1-Bishop to c3 to check along the c3–f6–h8 diagonal!',
      },
      {
        playerMoves: ['Bxh8'],
        prompt: 'Harvest the undefended Queen on h8!',
        successNote: 'Skewer mastered! Always look through the enemy King for hidden prizes.',
        hintPiece: 'c3',
        hintArrow: { from: 'c3', to: 'h8', color: 'gold' },
        wrongMoveHint: 'Capture the Queen on h8 with your Bishop.',
      },
    ],
  },
  {
    id: 'l14-discovered-attack',
    tierId: 'tier2',
    number: 14,
    title: 'Discovered Attack & Double Check',
    category: 'Tactics',
    elo: 1100,
    orientation: 'white',
    summary:
      'Step one piece out of the way to unleash a devastating ambush from a hidden Rook, Bishop, or Queen — the deadliest double threat in chess.',
    keyPrinciple:
      'In a Double Check, the opponent cannot capture or block BOTH attackers — the King MUST move.',
    initialFen: '4k3/8/8/3q4/8/4N3/8/4R1K1 w - - 0 1',
    simulationSteps: [
      {
        title: 'A Loaded Cannon on the e-File',
        explanation:
          'White’s Rook on e1 already X-rays Black’s King on e8 — only the Knight on e3 stands in between! Wherever the Knight jumps, it unleashes CHECK.',
        conceptTag: 'Hidden Battery',
        arrows: [{ from: 'e1', to: 'e8', color: 'crimson' }],
        highlights: [
          { square: 'e3', type: 'key', label: 'Trigger' },
          { square: 'd5', type: 'target', label: 'Queen' },
        ],
      },
      {
        move: 'Nxd5+',
        title: 'Discovered Check Winning the Queen!',
        explanation:
          'BOOM! The Knight captures the Queen on d5 AND simultaneously uncovers check from the e1-Rook! Black has zero time to recapture.',
        conceptTag: 'Discovered Check',
        arrows: [
          { from: 'e1', to: 'e8', color: 'emerald' },
          { from: 'd5', to: 'c7', color: 'gold' },
        ],
      },
    ],
    practiceFen: '4k3/8/8/1q6/8/4B3/8/4R1K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Bc5+'],
        opponentReply: 'Kd7',
        prompt: 'White’s e1-Rook X-rays the King on e8! Step the Bishop off the e-file to block or attack with Discovered Check.',
        successNote: 'Discovered check unleashed! Notice how stepping away fires the hidden Rook cannon behind it.',
        hintPiece: 'e3',
        hintArrow: { from: 'e3', to: 'c5', color: 'emerald' },
        wrongMoveHint: 'Move the e3-Bishop to c5 with discovered check from the e1-Rook.',
      },
    ],
  },
  {
    id: 'l15-deflection',
    tierId: 'tier2',
    number: 15,
    title: 'Deflection & Removing the Defender',
    category: 'Tactics',
    elo: 1180,
    orientation: 'white',
    summary:
      'When an enemy piece is overworked protecting two jobs at once, yank it off duty or capture it outright to collapse the whole position.',
    keyPrinciple:
      'Ask of every enemy defender: "What ELSE is it protecting?"',
    initialFen: '3r2k1/5ppp/8/8/8/8/5PPP/3QR1K1 w - - 0 1',
    simulationSteps: [
      {
        title: 'Overworked Defender',
        explanation:
          'Black’s Rook on d8 guards against back-rank checkmate on d8 AND stands face-to-face with White’s Queen. What happens if White plays 1. Qxd8#?',
        conceptTag: 'Elimination',
        arrows: [{ from: 'd1', to: 'd8', color: 'crimson' }],
      },
      {
        move: 'Qxd8#',
        title: 'Removing the Defender with Mate!',
        explanation:
          'Nothing protects d8! White captures the sole defender and delivers back-rank checkmate in one bold move.',
        conceptTag: 'Checkmate',
        arrows: [{ from: 'd8', to: 'g8', color: 'emerald' }],
      },
    ],
    practiceFen: '3r1rk1/5ppp/8/8/8/3Q4/5PPP/3R2K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Qxd8'],
        opponentReply: 'Rxd8',
        prompt: 'Black’s f8-Rook is the only piece guarding the back rank. Eliminate the d8-Rook first!',
        successNote: 'Sharp calculation! Now finish the sequence.',
        hintPiece: 'd3',
        hintArrow: { from: 'd3', to: 'd8', color: 'emerald' },
        wrongMoveHint: 'Capture on d8 with your Queen first to pull the f8-Rook away from the back rank.',
      },
      {
        playerMoves: ['Rxd8#'],
        prompt: 'Capture back with mate!',
        successNote: 'Deflection complete! Because your Rook hits the King behind Black’s pawns, it is checkmate.',
        hintPiece: 'd1',
        hintArrow: { from: 'd1', to: 'd8', color: 'crimson' },
        wrongMoveHint: 'Recapture on d8 with your Rook.',
      },
    ],
  },
];
