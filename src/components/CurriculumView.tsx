import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Play,
} from 'lucide-react';
import {
  ALL_LESSONS,
  getLessonsByTier,
  TIERS,
} from '../data/curriculum';
import type { Lesson, TierId } from '../types/chess';

interface CurriculumViewProps {
  completedLessonIds: string[];
  elo: number;
  rankTitle: string;
  progressPct: number;
  onSelectLesson: (lesson: Lesson) => void;
  onOpenSimulator: () => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  completedLessonIds,
  elo,
  rankTitle,
  progressPct,
  onSelectLesson,
  onOpenSimulator,
}) => {
  const [filterTier, setFilterTier] = useState<'all' | TierId>('all');

  const completedSet = new Set(completedLessonIds);
  const nextLesson =
    ALL_LESSONS.find((l) => !completedSet.has(l.id)) ?? ALL_LESSONS[0];
  const visibleTiers =
    filterTier === 'all' ? TIERS : TIERS.filter((t) => t.id === filterTier);

  return (
    <div>
      <section className="hero-editorial">
        <div>
          <div className="hero-eyebrow">Interactive 7-Tier Chess Curriculum</div>
          <h1 className="hero-title">
            From Your First Move to Grandmaster Thinking
          </h1>
          <p className="hero-lead">
            Simulate every essential pattern move-by-move with visual arrows, guided
            practice drills, a live Board Vision Heatmap, and built-in AI sparring —
            guiding complete beginners step-by-step to 2600+ mastery.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              id="hero-start-lesson-btn"
              className="btn-primary"
              onClick={() => onSelectLesson(nextLesson)}
            >
              <Play size={16} fill="currentColor" />
              <span>
                {completedLessonIds.length === 0
                  ? 'Start Lesson 1'
                  : completedLessonIds.length >= ALL_LESSONS.length
                    ? 'Review Lesson 1'
                    : `Continue Lesson ${nextLesson.number}`}
              </span>
            </button>
            <button
              type="button"
              id="hero-open-sim-btn"
              className="btn-secondary"
              onClick={onOpenSimulator}
            >
              <Compass size={16} />
              <span>Open Free Simulator</span>
            </button>
          </div>
        </div>

        <aside className="mastery-summary-card" aria-label="Mastery progress">
          <div className="mastery-top">
            <div>
              <div className="mastery-label">Estimated Mastery</div>
              <div className="mastery-elo-big">{elo} Elo</div>
            </div>
            <div className="mastery-rank">{rankTitle}</div>
          </div>

          <div className="progress-track" aria-hidden="true">
            <div
              className="progress-fill"
              style={{ width: `${Math.max(progressPct, 0)}%` }}
            />
          </div>

          <div className="mastery-stats">
            <div>
              <div className="stat-value">
                {completedLessonIds.length}/{ALL_LESSONS.length}
              </div>
              <div className="stat-caption">Lessons Mastered</div>
            </div>
            <div>
              <div className="stat-value">{TIERS.length} Tiers</div>
              <div className="stat-caption">0 to 2600+ GM</div>
            </div>
            <div>
              <div className="stat-value">{progressPct}%</div>
              <div className="stat-caption">Path Complete</div>
            </div>
          </div>
        </aside>
      </section>

      <div className="tier-filter-bar" role="tablist" aria-label="Filter by tier">
        <button
          type="button"
          id="filter-all"
          className={`filter-chip ${filterTier === 'all' ? 'active' : ''}`}
          onClick={() => setFilterTier('all')}
        >
          All 36 Lessons
        </button>
        {TIERS.map((tier) => (
          <button
            key={tier.id}
            type="button"
            id={`filter-${tier.id}`}
            className={`filter-chip ${filterTier === tier.id ? 'active' : ''}`}
            onClick={() => setFilterTier(tier.id)}
          >
            {tier.badge}
          </button>
        ))}
      </div>

      {visibleTiers.map((tier) => {
        const tierLessons = getLessonsByTier(tier.id);
        const doneCount = tierLessons.filter((l) => completedSet.has(l.id)).length;

        return (
          <section key={tier.id} className="tier-section" id={`section-${tier.id}`}>
            <div className="tier-header">
              <div>
                <div className="tier-eyebrow">
                  <span className="tier-badge">{tier.badge}</span>
                  <span className="tier-elo">{tier.eloRange}</span>
                </div>
                <h2 className="tier-title">{tier.title}</h2>
                <p className="tier-desc">{tier.description}</p>
              </div>
              <div className="tier-completion">
                {doneCount}/{tierLessons.length} completed
              </div>
            </div>

            <div className="lesson-grid">
              {tierLessons.map((lesson) => {
                const isDone = completedSet.has(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    id={`lesson-card-${lesson.id}`}
                    className={`lesson-card ${isDone ? 'completed' : ''}`}
                    onClick={() => onSelectLesson(lesson)}
                  >
                    <div className="lesson-card-top">
                      <span className="lesson-num">
                        Lesson {String(lesson.number).padStart(2, '0')} · {lesson.elo} Elo
                      </span>
                      {isDone ? (
                        <span className="lesson-status-done">
                          <CheckCircle2 size={14} /> Mastered
                        </span>
                      ) : (
                        <span className="lesson-cat">{lesson.category}</span>
                      )}
                    </div>
                    <h3 className="lesson-card-title">{lesson.title}</h3>
                    <p className="lesson-card-summary">{lesson.summary}</p>
                    <div className="lesson-card-footer">
                      <span>
                        {lesson.simulationSteps.filter((s) => s.move).length} moves ·{' '}
                        {lesson.practiceTurns.length} drill
                        {lesson.practiceTurns.length > 1 ? 's' : ''}
                      </span>
                      <span className="lesson-card-cta">
                        {isDone ? 'Replay' : 'Simulate'} <ArrowRight size={13} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
