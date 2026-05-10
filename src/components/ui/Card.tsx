 import React, { useState } from 'react';

interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  onClick?: () => void;
  hover?: boolean;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, style, onClick, hover, className }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={className}
      style={{
        background: "#FFFFFF",
        borderRadius: 24,
        boxShadow: isHovered && hover ? "0 8px 24px rgba(120,90,60,0.12)" : "0 2px 8px rgba(120,90,60,0.06)",
        transition: "box-shadow 180ms ease, transform 180ms ease",
        transform: isHovered && hover ? "translateY(-2px)" : "none",
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
