import React, { useEffect, useMemo, useState } from 'react';
import { ALL_LESSONS, computeMasteryElo } from './data/curriculum';
import type { AppView, BoardTheme, Lesson, UserProgress } from './types/chess';
import { setSoundEnabled } from './utils/sound';
import { CurriculumView } from './components/CurriculumView';
import { Header } from './components/Header';
import { LessonStudio } from './components/LessonStudio';
import { SandboxSimulator } from './components/SandboxSimulator';

const STORAGE_KEY = 'grandmaster_path_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  completedLessonIds: [],
  watchedLessonIds: [],
  streak: 0,
  boardTheme: 'walnut',
  darkMode: false,
  soundEnabled: true,
};

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      watchedLessonIds: Array.isArray(parsed.watchedLessonIds)
        ? parsed.watchedLessonIds
        : [],
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      lastActiveDate: parsed.lastActiveDate,
      boardTheme:
        parsed.boardTheme === 'emerald' ||
        parsed.boardTheme === 'slate' ||
        parsed.boardTheme === 'walnut'
          ? parsed.boardTheme
          : 'walnut',
      darkMode: Boolean(parsed.darkMode),
      soundEnabled: parsed.soundEnabled !== false,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function parseRouteHash(): { view: AppView; lesson: Lesson } {
  if (typeof window === 'undefined') {
    return { view: 'curriculum', lesson: ALL_LESSONS[0] };
  }
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === 'simulator') {
    return { view: 'simulator', lesson: ALL_LESSONS[0] };
  }
  if (hash.startsWith('lesson=')) {
    const id = decodeURIComponent(hash.slice('lesson='.length));
    const found = ALL_LESSONS.find((l) => l.id === id);
    if (found) return { view: 'studio', lesson: found };
  }
  return { view: 'curriculum', lesson: ALL_LESSONS[0] };
}

export const App: React.FC = () => {
  const initialRoute = useMemo(() => parseRouteHash(), []);
  const [progress, setProgress] = useState<UserProgress>(loadProgress);
  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [activeLesson, setActiveLesson] = useState<Lesson>(initialRoute.lesson);

  // Sync URL hash back/forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteHash();
      setActiveView(next.view);
      if (next.view === 'studio') {
        setActiveLesson(next.lesson);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Update URL hash & document title cleanly
  useEffect(() => {
    const desiredHash =
      activeView === 'studio'
        ? `#lesson=${encodeURIComponent(activeLesson.id)}`
        : activeView === 'simulator'
          ? '#simulator'
          : '#curriculum';

    if (window.location.hash !== desiredHash) {
      window.history.replaceState(null, '', desiredHash);
    }

    if (activeView === 'studio') {
      document.title = `Lesson ${activeLesson.number}: ${activeLesson.title} — Grandmaster Path`;
    } else if (activeView === 'simulator') {
      document.title = 'Free Chess Simulator & Coach AI — Grandmaster Path';
    } else {
      document.title = 'Grandmaster Path — Learn Chess from 0 to Grandmaster';
    }
  }, [activeView, activeLesson]);

  // Persist to localStorage & sync visual theme attributes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
    document.documentElement.setAttribute(
      'data-theme',
      progress.darkMode ? 'dark' : 'light'
    );
    document.documentElement.setAttribute('data-board', progress.boardTheme);
    setSoundEnabled(progress.soundEnabled);
  }, [progress]);

  const { elo, title: rankTitle, progressPct } = useMemo(
    () => computeMasteryElo(progress.completedLessonIds),
    [progress.completedLessonIds]
  );

  const handleSelectLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setActiveView('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkComplete = (lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessonIds.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessonIds: [...prev.completedLessonIds, lessonId],
      };
    });
  };

  const handleResetProgress = () => {
    setProgress((prev) => ({
      ...prev,
      completedLessonIds: [],
      watchedLessonIds: [],
      streak: 0,
    }));
  };

  const handleChangeBoardTheme = (theme: BoardTheme) => {
    setProgress((prev) => ({ ...prev, boardTheme: theme }));
  };

  const handleToggleDark = () => {
    setProgress((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const handleToggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  return (
    <>
      <Header
        activeView={activeView}
        onChangeView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        elo={elo}
        rankTitle={rankTitle}
        boardTheme={progress.boardTheme}
        onChangeBoardTheme={handleChangeBoardTheme}
        darkMode={progress.darkMode}
        onToggleDark={handleToggleDark}
        soundEnabled={progress.soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <main className="app-main">
        {activeView === 'curriculum' && (
          <CurriculumView
            completedLessonIds={progress.completedLessonIds}
            elo={elo}
            rankTitle={rankTitle}
            progressPct={progressPct}
            onSelectLesson={handleSelectLesson}
            onOpenSimulator={() => setActiveView('simulator')}
            onResetProgress={handleResetProgress}
          />
        )}

        {activeView === 'studio' && (
          <LessonStudio
            key={activeLesson.id}
            lesson={activeLesson}
            completedLessonIds={progress.completedLessonIds}
            onSelectLesson={handleSelectLesson}
            onMarkComplete={handleMarkComplete}
          />
        )}

        {activeView === 'simulator' && <SandboxSimulator />}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            <strong>Grandmaster Path</strong> — Open-Source 0-to-2600+ Chess Academy
          </span>
          <span>
            36 validated lessons · Keyboard shortcuts: ← / → step moves, F flip board
          </span>
        </div>
      </footer>
    </>
  );
};

export default App;
