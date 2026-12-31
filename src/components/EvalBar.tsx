import React, { useMemo } from 'react';
import { evaluatePosition } from '../utils/chessEngine';

interface EvalBarProps {
  fen: string;
  orientation?: 'white' | 'black';
}

export const EvalBar: React.FC<EvalBarProps> = ({
  fen,
  orientation = 'white',
}) => {
  const evaluation = useMemo(() => evaluatePosition(fen), [fen]);
  const whiteWinning = evaluation.scoreCp >= 0;

  // In white orientation, White fill grows from the bottom; in black orientation, White fill grows from the top.
  const whiteStyle: React.CSSProperties =
    orientation === 'white'
      ? { height: `${evaluation.whitePct}%`, bottom: 0 }
      : { height: `${evaluation.whitePct}%`, top: 0 };

  const labelAtBottom =
    (orientation === 'white' && whiteWinning) ||
    (orientation === 'black' && !whiteWinning);

  return (
    <div
      className="eval-bar"
      role="meter"
      aria-label={`Position evaluation ${evaluation.label}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={evaluation.whitePct}
      title={`Engine evaluation: ${evaluation.label}`}
    >
      <div className="eval-white-fill" style={whiteStyle} />
      <span
        className={`eval-score-label ${
          labelAtBottom ? 'bottom' : 'top'
        } ${whiteWinning ? 'on-white' : 'on-black'}`}
      >
        {evaluation.label}
      </span>
    </div>
  );
};
