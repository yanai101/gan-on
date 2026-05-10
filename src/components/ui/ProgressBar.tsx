import React from 'react';

interface ProgressBarProps {
  value: number;
  max: number;
  color?: string;
  bg?: string;
  height?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  color = '#A85D3D',
  bg = '#F0E6D6',
  height = 8,
}) => {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      style={{
        width: '100%',
        height,
        background: bg,
        borderRadius: 999,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          background: color,
          borderRadius: 999,
          transition: 'width 360ms cubic-bezier(0.16, 1, 0.3, 1), background 220ms ease',
        }}
      />
    </div>
  );
};
