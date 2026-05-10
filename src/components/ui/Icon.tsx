import React from 'react';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export const Icon: React.FC<IconProps> = ({ name, size = 20, color = "currentColor", strokeWidth = 1.8 }) => {
  const props = { 
    width: size, 
    height: size, 
    viewBox: "0 0 24 24", 
    fill: "none", 
    stroke: color, 
    strokeWidth, 
    strokeLinecap: "round" as const, 
    strokeLinejoin: "round" as const 
  };
  
  const paths: Record<string, React.ReactNode> = {
    home: <><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>,
    users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3 2.7-5.5 6-5.5s6 2.5 6 5.5" /><circle cx="17" cy="9" r="2.5" /><path d="M15 20c0-2.3 1.8-4 4-4" /></>,
    spark: <><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.5 5.5l2.8 2.8M15.7 15.7l2.8 2.8M5.5 18.5l2.8-2.8M15.7 8.3l2.8-2.8" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    chevron_right: <path d="M9 6l6 6-6 6" />,
    chevron_left: <path d="M15 6l-6 6 6 6" />,
    check: <path d="M5 12l5 5L20 7" />,
    x: <path d="M6 6l12 12M6 18L18 6" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
    filter: <path d="M3 5h18M6 12h12M10 19h4" />,
    chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
    book: <><path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 0-2 2V5z" /><path d="M19 17H6" /></>,
    flame: <path d="M12 2.5s4 4 4 8.5a4 4 0 0 1-8 0c0-2 1-3 1-3s-1 5 2 5c2 0 2-2 1-4 1-2 0-4 0-6.5z" />,
    leaf: <><path d="M11 20A7 7 0 0 1 18 13c2 0 3-1 3-3 0-3-3-7-7-7-4 0-7 3-7 7 0 5 4 10 4 10z" /><path d="M11 13c-2 0-3 2-4 4" /></>,
    alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></>,
    note: <><path d="M5 4h11l3 3v13H5z" /><path d="M9 9h6M9 13h6M9 17h4" /></>,
    sparkle: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />,
    arrow_left: <><path d="M19 12H5M12 5l-7 7 7 7" /></>,
    arrow_right: <><path d="M5 12h14M12 5l7 7-7 7" /></>,
    download: <><path d="M12 4v12M6 11l6 5 6-5" /><path d="M4 20h16" /></>,
    share: <><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8 11l8-4M8 13l8 4" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 2" /></>,
    bell: <><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2H4.5z" /><path d="M10 21a2 2 0 0 0 4 0" /></>,
    edit: <><path d="M4 20h4l11-11-4-4L4 16z" /><path d="M14 5l4 4" /></>,
    refresh: <><path d="M21 12a9 9 0 1 1-9-9c2.5 0 4.7 1 6.3 2.7" /><path d="M21 3v5h-5" /></>,
    trash: <><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" /></>,
  };
  
  return <svg {...props}>{paths[name] || null}</svg>;
};
