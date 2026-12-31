import type { Lesson } from '../../types/chess';

export const TIER5_LESSONS: Lesson[] = [
  {
    id: 'l26-knight-outposts',
    tierId: 'tier5',
    number: 26,
    title: 'Dominant Knight Outposts',
    category: 'Positional Strategy',
    elo: 1850,
    orientation: 'white',
    summary:
      'Anchor a Knight deep in enemy territory where NO enemy pawn can ever kick it away — transforming it into a monster stronger than a Rook.',
    keyPrinciple:
      'An outpost is a square on the 4th–6th rank guarded by your pawn that can never be attacked by an enemy pawn.',
    initialFen: 'r2q1rk1/pp2bppp/4pn2/2pp4/3P4/2PBPN2/PP3PPP/R2Q1RK1 w - - 0 1',
    simulationSteps: [
      {
        title: 'Spotting the Hole on e5',
        explanation:
          'Black’s d- and f-pawns? Once Black has no d- or f-pawn guarding e5, a Knight stationed on e5 radiates terror over the entire kingside.',
        conceptTag: 'Outpost Criteria',
        highlights: [{ square: 'e5', type: 'key', label: 'Outpost' }],
      },
      {
        move: 'Ne5',
        title: 'Planting the Eternal Knight',
        explanation:
          'The Knight drops into e5, controlling c6, d7, f7, and g6 while preparing f4 to cement it permanently.',
        conceptTag: 'Outpost',
        arrows: [
          { from: 'e5', to: 'f7', color: 'gold' },
          { from: 'e5', to: 'g6', color: 'gold' },
          { from: 'e5', to: 'c6', color: 'sky' },
        ],
      },
    ],
    practiceFen: '2r2rk1/pp1n1ppp/4p3/3pP3/3P4/5N2/PP3PPP/2R2RK1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Rc3', 'Rxc8', 'Rc2'],
        prompt: 'Contest the only open file on the board with your c1-Rook!',
        successNote: 'Strong positional thinking! Fighting for the open c-file builds long-term pressure.',
        hintPiece: 'c1',
        hintArrow: { from: 'c1', to: 'c3', color: 'emerald' },
        wrongMoveHint: 'Activate your c1-Rook by doubling on the c-file (Rc3/Rc2) or trading on c8.',
      },
    ],
  },
  {
    id: 'l27-pigs-on-7th',
    tierId: 'tier5',
    number: 27,
    title: 'Open Files & Pigs on the 7th Rank',
    category: 'Positional Strategy',
    elo: 1920,
    orientation: 'white',
    summary:
      'Seize open files with doubled Rooks and invade the enemy’s 7th rank ("Pigs on the 7th") to devour pawns and cage the King forever.',
    keyPrinciple:
      'Two Rooks connected on the 7th rank almost always force either perpetual devastation or a decisive mating net.',
    initialFen: '3r2k1/pp3ppp/8/8/8/8/PP3PPP/3RR1K1 w - - 0 1',
    simulationSteps: [
      {
        title: 'Contested Open File',
        explanation:
          'Doubling Rooks on an open file creates overwhelming pressure toward the 7th and 8th ranks.',
        conceptTag: 'Rook Battery',
        arrows: [{ from: 'd1', to: 'd8', color: 'emerald' }],
      },
      {
        move: 'Rxd8#',
        title: 'Instant Open-File Breakthrough!',
        explanation: 'Because Black’s King lacks breathing room, seizing the open d-file ends the game immediately with Back-Rank Checkmate.',
        conceptTag: 'Back Rank Bonus',
      },
    ],
    practiceFen: '6k1/ppR2ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Rd8#'],
        prompt: 'Use your doubled control of the 7th and 8th ranks to finish cleanly!',
        successNote: 'Instant checkmate! Control of the 7th and 8th ranks turns Rooks into monsters.',
        hintPiece: 'd1',
        hintArrow: { from: 'd1', to: 'd8', color: 'crimson' },
        wrongMoveHint: 'Slide the d1-Rook to d8.',
      },
    ],
  },
  {
    id: 'l28-color-complex',
    tierId: 'tier5',
    number: 28,
    title: 'Exploiting Weak Color Complexes',
    category: 'Positional Strategy',
    elo: 2000,
    orientation: 'white',
    summary:
      'When your opponent trades away their dark-squared Bishop after pushing pawns onto light squares, every dark square around their King becomes Swiss cheese.',
    keyPrinciple:
      'Pawns fix color weaknesses permanently. Never give away your fianchettoed Bishop defending your castled King unless you have a concrete tactic.',
    initialFen: 'r4rk1/pp3p1p/3p2p1/3P4/8/2N2B2/PPP2PPP/R2Q1RK1 w - - 0 1',
    simulationSteps: [
      {
        title: 'The Swiss-Cheese Dark Squares',
        explanation:
          'Black’s pawns on f7, g6, and h7 leave f6 and h6 fatally weak with NO dark-squared Bishop left to guard them!',
        conceptTag: 'Color Weakness',
        highlights: [
          { square: 'f6', type: 'danger', label: 'Hole' },
          { square: 'h6', type: 'danger', label: 'Hole' },
          { square: 'g7', type: 'danger', label: 'Weak' },
        ],
      },
      {
        move: 'Qd4',
        title: 'Infiltrating the Weak Complex',
        explanation:
          'White plants the Queen on the long dark diagonal attacking a7 and eyeing h8/f6/h6 with permanent pressure.',
        conceptTag: 'Diagonal Control',
        arrows: [{ from: 'd4', to: 'h8', color: 'emerald' }],
      },
    ],
    practiceFen: 'r4rk1/pp3p1p/3p2p1/3P4/8/2N5/PPP2PPP/R2Q1RK1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['Qd4', 'Re1'],
        prompt: 'Target Black’s weakened dark squares on the long diagonal or claim the open e-file.',
        successNote: 'Strong Grandmaster intuition! Your Queen controls the critical h8–a1 diagonal.',
        hintPiece: 'd1',
        hintArrow: { from: 'd1', to: 'd4', color: 'emerald' },
        wrongMoveHint: 'Centralize your Queen to d4 to dominate the dark squares around Black’s King.',
      },
    ],
  },
  {
    id: 'l29-minority-attack',
    tierId: 'tier5',
    number: 29,
    title: 'The Minority Attack',
    category: 'Positional Strategy',
    elo: 2080,
    orientation: 'white',
    summary:
      'Use just two queenside pawns (a & b) to smash into three enemy pawns (a, b, c) and manufacture a permanent weak backward pawn target.',
    keyPrinciple:
      'Attacking a larger pawn group with a smaller one breaks up their shelter and leaves a chronic weakness to besiege.',
    initialFen: 'r2q1rk1/pp3ppp/2n1pn2/3p4/1PP5/2N2NP1/P4PBP/R2Q1RK1 w - - 0 1',
    simulationSteps: [
      {
        title: 'Launching b4–b5',
        explanation:
          'White’s queenside pawn thrust attacks Black’s c-pawn/c6-Knight structure, creating long-term pressure against the weak c-file.',
        conceptTag: 'Structure Break',
        arrows: [{ from: 'b4', to: 'b5', color: 'emerald' }],
      },
      {
        move: 'b5',
        title: 'Forcing Concessions',
        explanation: 'White pushes b5 with tempo, driving the c6-Knight away and fracturing Black’s queenside.',
        conceptTag: 'Minority Attack',
      },
    ],
    practiceFen: 'r2q1rk1/pp3ppp/2n1pn2/3p4/1P1P4/2N2N2/P4PPP/R2Q1RK1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['b5'],
        opponentReply: 'Ne7',
        prompt: 'Launch the classic Minority Attack pawn thrust with tempo!',
        successNote: 'Excellent! Black’s Knight retreats passively and the c6/c7 squares belong to you.',
        hintPiece: 'b4',
        hintArrow: { from: 'b4', to: 'b5', color: 'emerald' },
        wrongMoveHint: 'Push your b4-pawn to b5 to attack the Knight and crack open Black’s queenside.',
      },
    ],
  },
  {
    id: 'l30-prophylaxis',
    tierId: 'tier5',
    number: 30,
    title: 'Prophylaxis (Stopping the Opponent’s Plan)',
    category: 'Grandmaster Thinking',
    elo: 2150,
    orientation: 'white',
    summary:
      'Think like Petrosian, Karpov, and Carlsen: before pushing your own plan, ask "What does my opponent WANT to play?" and shut it down first.',
    keyPrinciple:
      'A quiet move like h3, a4, or Kh1 that kills your opponent’s ONLY counterplay is often worth more than an aggressive attack.',
    initialFen: 'r2q1rk1/ppp2ppp/2n1pn2/3p4/3P2b1/2NBPN2/PPP2PPP/R2Q1RK1 w - - 0 1',
    simulationSteps: [
      {
        title: 'Reading Black’s Threat',
        explanation:
          'Black’s g4-Bishop pins White’s f3-Knight and aims to trade on f3 or clamp down on the center. A quiet prophylactic move like h3 asks the Bishop the question right now!',
        conceptTag: 'Prophylaxis',
        arrows: [{ from: 'h2', to: 'h3', color: 'gold' }],
      },
      {
        move: 'h3',
        title: 'Asking the Question',
        explanation: '1. h3 simultaneously prevents ...Bg4 ideas forever, gives the King safe back-rank luft, and forces Black to declare intentions.',
        conceptTag: 'Preventive Luft',
      },
      {
        move: 'Bh5',
        title: 'Maintaining the Pin',
        explanation: 'Black steps back keeping pressure on the diagonal.',
        conceptTag: 'Tension',
      },
      {
        move: 'Re1',
        title: 'Ready to Control the Center',
        explanation: 'With King air secured, White improves the Rook calmly toward e4.',
        conceptTag: 'Improvement',
      },
    ],
    practiceFen: 'r2q1rk1/pp2bppp/2n1pn2/2pp4/3P4/2NBPN2/PPP2PPP/R2Q1RK1 w - - 0 1',
    practiceTurns: [
      {
        playerMoves: ['h3', 'a3', 'dxc5'],
        prompt: 'Stop ...Bg4 or ...Nb4 before launching your own central play (h3 or a3).',
        successNote: 'Classic Karpovian prophylaxis! Denying counterplay makes winning feel effortless.',
        hintPiece: 'h2',
        hintArrow: { from: 'h2', to: 'h3', color: 'gold' },
        wrongMoveHint: 'Try a quiet preventive move like h3 (stops ...Bg4) or a3 (stops ...Nb4).',
      },
    ],
  },
];
