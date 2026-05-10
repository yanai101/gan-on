import React from 'react';

interface PillProps {
  children: React.ReactNode;
  color?: string;
  bg?: string;
  size?: 'sm' | 'md';
}

export const Pill: React.FC<PillProps> = ({ children, color, bg, size = "md" }) => {
  const padding = size === "sm" ? "4px 10px" : "6px 14px";
  const fontSize = size === "sm" ? 12 : 13;
  return (
    <span style={{
      display: "inline-flex", 
      alignItems: "center", 
      gap: 6,
      padding, 
      borderRadius: 999, 
      fontSize, 
      fontWeight: 600,
      color: color || "#5C4F42", 
      background: bg || "#F2EBE0",
      whiteSpace: "nowrap",
    }}>{children}</span>
  );
};
