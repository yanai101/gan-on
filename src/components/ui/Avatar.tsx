import React from 'react';
import { Child } from '../../types';

interface AvatarProps {
  child: Child;
  size?: number;
}

export const Avatar: React.FC<AvatarProps> = ({ child, size = 48 }) => {
  return (
    <div style={{
      width: size, 
      height: size, 
      borderRadius: "50%",
      background: child.color, 
      display: "flex",
      alignItems: "center", 
      justifyContent: "center",
      fontSize: size * 0.5, 
      flexShrink: 0,
      boxShadow: "inset 0 -2px 0 rgba(0,0,0,0.05)",
    }}>{child.avatar}</div>
  );
};
