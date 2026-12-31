import React from 'react';
import {
  BookOpen,
  Box,
  Compass,
  Moon,
  PlaySquare,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppView, BoardTheme } from '../types/chess';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  elo: number;
  rankTitle: string;
  boardTheme: BoardTheme;
  onChangeBoardTheme: (theme: BoardTheme) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const BOARD_SWATCHES: { id: BoardTheme; label: string; light: string; dark: string }[] = [
  { id: 'walnut', label: 'Walnut', light: '#f0d9b5', dark: '#b58863' },
  { id: 'emerald', label: 'Emerald', light: '#eeeed2', dark: '#769656' },
  { id: 'slate', label: 'Slate', light: '#e6e9ed', dark: '#7d8b9b' },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onChangeView,
  elo,
  rankTitle,
  boardTheme,
  onChangeBoardTheme,
  darkMode,
  onToggleDark,
  soundEnabled,
  onToggleSound,
}) => {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          id="brand-home-btn"
          className="brand-btn"
          onClick={() => onChangeView('curriculum')}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 64 64" fill="currentColor">
              <path d="M18 50h28v6H18zm3-5 2.4-13.5-8-2.2 1.2-5.6 8-7.8-3.4-8 8 3.2c6.8 0 12.6 4.6 15 12.2 2.2 6.8 1.2 14.5-1.2 21.7H21zm10.5-27.5a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z" />
            </svg>
          </span>
          <span>
            <div className="brand-title">Grandmaster Path</div>
            <div className="brand-sub">Royal Chess Salon · 0 to 2600+ GM</div>
          </span>
        </button>

        <nav className="header-nav" aria-label="Main navigation">
          <button
            type="button"
            id="nav-pieces"
            className={`nav-tab ${activeView === 'pieces' ? 'active' : ''}`}
            onClick={() => onChangeView('pieces')}
          >
            <Box size={15} />
            <span className="nav-label-full">Pieces (3D)</span>
            <span className="nav-label-short">Pieces</span>
          </button>
          <button
            type="button"
            id="nav-curriculum"
            className={`nav-tab ${activeView === 'curriculum' ? 'active' : ''}`}
            onClick={() => onChangeView('curriculum')}
          >
            <BookOpen size={15} />
            <span className="nav-label-full">Curriculum</span>
            <span className="nav-label-short">Lessons</span>
          </button>
          <button
            type="button"
            id="nav-studio"
            className={`nav-tab ${activeView === 'studio' ? 'active' : ''}`}
            onClick={() => onChangeView('studio')}
          >
            <PlaySquare size={15} />
            <span className="nav-label-full">Learning Studio</span>
            <span className="nav-label-short">Studio</span>
          </button>
          <button
            type="button"
            id="nav-simulator"
            className={`nav-tab ${activeView === 'simulator' ? 'active' : ''}`}
            onClick={() => onChangeView('simulator')}
          >
            <Compass size={15} />
            <span className="nav-label-full">Free Simulator</span>
            <span className="nav-label-short">Play</span>
          </button>
        </nav>

        <div className="header-tools">
          <div className="elo-badge" title={`Current rank: ${rankTitle}`}>
            <Trophy size={13} />
            <span className="elo-num">{elo}</span>
            <span className="elo-rank-text">{rankTitle}</span>
          </div>

          <div className="theme-swatches" role="group" aria-label="Board theme">
            {BOARD_SWATCHES.map((sw) => (
              <button
                key={sw.id}
                type="button"
                id={`board-theme-${sw.id}`}
                className={`swatch-btn ${boardTheme === sw.id ? 'active' : ''}`}
                onClick={() => onChangeBoardTheme(sw.id)}
                title={`${sw.label} board`}
                aria-label={`${sw.label} board theme`}
              >
                <span style={{ background: sw.light }} />
                <span style={{ background: sw.dark }} />
                <span style={{ background: sw.dark }} />
                <span style={{ background: sw.light }} />
              </button>
            ))}
          </div>

          <button
            type="button"
            id="toggle-sound-btn"
            className={`icon-btn ${soundEnabled ? 'active' : ''}`}
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            aria-label="Toggle sound effects"
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            id="toggle-dark-btn"
            className="icon-btn"
            onClick={onToggleDark}
            title={darkMode ? 'Light parchment theme' : 'Dark mahogany theme'}
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
};
