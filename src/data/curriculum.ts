import type { Lesson, TierId, TierMeta } from '../types/chess';
import { TIER0_LESSONS } from './tiers/tier0_scratch';
import { TIER1_LESSONS } from './tiers/tier1_mates';
import { TIER2_LESSONS } from './tiers/tier2_tactics';
import { TIER3_LESSONS } from './tiers/tier3_openings';
import { TIER4_LESSONS } from './tiers/tier4_advanced_tactics';
import { TIER5_LESSONS } from './tiers/tier5_strategy';
import { TIER6_LESSONS } from './tiers/tier6_grandmaster';

export const TIERS: TierMeta[] = [
  {
    id: 'tier0',
    order: 0,
    title: 'Tier 0 · From Scratch',
    subtitle: 'Board Geometry, Every Piece & Special Rules',
    eloRange: '0 – 400 Elo',
    badge: 'Foundation',
    description:
      'Start at absolute zero. Understand the 64 squares, how every piece moves, En Passant, Promotion, and Castling.',
  },
  {
    id: 'tier1',
    order: 1,
    title: 'Tier 1 · Essential Checkmates',
    subtitle: 'Winning Patterns & Avoiding Stalemate',
    eloRange: '400 – 800 Elo',
    badge: 'Checkmates',
    description:
      'Master the mating nets every club player must know instantly: Scholar’s Mate defense, Back Rank, Ladder, and Queen Box.',
  },
  {
    id: 'tier2',
    order: 2,
    title: 'Tier 2 · Tactical Motifs',
    subtitle: 'Forks, Pins, Skewers & Discovered Attacks',
    eloRange: '800 – 1200 Elo',
    badge: 'Tactics',
    description:
      'Train your eyes to spot winning combinations in seconds and punish hanging or aligned enemy pieces.',
  },
  {
    id: 'tier3',
    order: 3,
    title: 'Tier 3 · Openings & Systems',
    subtitle: 'Classical Principles & Iconic Repertoires',
    eloRange: '1200 – 1500 Elo',
    badge: 'Openings',
    description:
      'Learn why Grandmasters play the Italian, Queen’s Gambit, Sicilian Defense, and London System — without blind memorization.',
  },
  {
    id: 'tier4',
    order: 4,
    title: 'Tier 4 · Attacking Patterns',
    subtitle: 'Sacrifices, Smothered Mate & Zwischenzug',
    eloRange: '1500 – 1800 Elo',
    badge: 'Mastery',
    description:
      'Unleash devastating attacking sacrifices like the Greek Gift, Anastasia’s Mate, Clearance Sacrifices, and in-between moves.',
  },
  {
    id: 'tier5',
    order: 5,
    title: 'Tier 5 · Positional Strategy',
    subtitle: 'Outposts, Files, Color Complexes & Prophylaxis',
    eloRange: '1800 – 2200 Elo',
    badge: 'Strategy',
    description:
      'Outplay strong opponents even when no tactics exist using permanent outposts, minority attacks, and prophylactic thinking.',
  },
  {
    id: 'tier6',
    order: 6,
    title: 'Tier 6 · Grandmaster Endgames',
    subtitle: 'Opposition, Lucena, Philidor & Breakthroughs',
    eloRange: '2200 – 2600+ GM',
    badge: 'Grandmaster',
    description:
      'Convert winning endgames cleanly and save impossible ones with textbook Opposition, Rule of the Square, Lucena, and Philidor.',
  },
];

export const ALL_LESSONS: Lesson[] = [
  ...TIER0_LESSONS,
  ...TIER1_LESSONS,
  ...TIER2_LESSONS,
  ...TIER3_LESSONS,
  ...TIER4_LESSONS,
  ...TIER5_LESSONS,
  ...TIER6_LESSONS,
];

export function getLessonsByTier(tierId: TierId): Lesson[] {
  return ALL_LESSONS.filter((l) => l.tierId === tierId);
}

export function getTierMeta(tierId: TierId): TierMeta {
  return TIERS.find((t) => t.id === tierId) ?? TIERS[0];
}

export function computeMasteryElo(completedIds: string[]): {
  elo: number;
  title: string;
  progressPct: number;
} {
  const total = ALL_LESSONS.length;
  const count = completedIds.filter((id) => ALL_LESSONS.some((l) => l.id === id)).length;
  const ratio = total > 0 ? count / total : 0;
  const elo = Math.round(ratio * 2600);

  let title = 'Beginner';
  if (elo >= 2500) title = 'Grandmaster';
  else if (elo >= 2200) title = 'International Master';
  else if (elo >= 1800) title = 'Candidate Master';
  else if (elo >= 1400) title = 'Expert';
  else if (elo >= 900) title = 'Club Player';
  else if (elo >= 400) title = 'Apprentice';

  return { elo, title, progressPct: Math.round(ratio * 100) };
}
