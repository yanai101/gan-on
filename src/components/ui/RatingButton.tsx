import React from 'react';
import { Rating } from '../../types';

interface RatingButtonProps {
  value: Rating;
  current?: Rating;
  onClick: () => void;
  label: string;
}

export const RatingButton: React.FC<RatingButtonProps> = ({ value, current, onClick, label }) => {
  const active = current === value;
  const colors: Record<Rating, { bg: string; active: string; border: string }> = {
    1: { bg: "#FBE0DC", active: "#D96B5C", border: "#F2C7C0" },
    2: { bg: "#FBEFD0", active: "#E8A845", border: "#F2DDA8" },
    3: { bg: "#E0F0E5", active: "#5BA987", border: "#C2DFCC" },
  };
  const c = colors[value];
  
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, 
        minWidth: 0,
        padding: "12px 8px",
        borderRadius: 16,
        background: active ? c.active : c.bg,
        color: active ? "#FFFFFF" : "#5C4F42",
        border: active ? `2px solid ${c.active}` : `2px solid transparent`,
        fontFamily: "inherit",
        fontWeight: active ? 700 : 600,
        fontSize: 13,
        cursor: "pointer",
        transition: "all 160ms ease",
        display: "flex", 
        flexDirection: "column", 
        alignItems: "center", 
        gap: 4,
      }}>
      <span style={{ fontSize: 18, fontWeight: 700 }}>{value}</span>
      <span style={{ fontSize: 11, opacity: 0.9 }}>{label}</span>
    </button>
  );
};
