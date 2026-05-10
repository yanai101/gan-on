import React from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { Icon } from '../ui/Icon';
import { useIsMobile } from '~/utils/hooks';
import { useGanStore } from '~/utils/ganStore';

export const SideNav: React.FC = () => {
  const location = useLocation();
  const isMobile = useIsMobile();
  const { kindergarten, children, isSuperUser } = useGanStore();
  const isGanDefined = !!kindergarten.name;

  const items = [
    { to: "/", label: "בית", icon: "home" },
    { to: "/groups", label: "קבוצות", icon: "users" },
    { to: "/task-bank", label: "בנק משימות", icon: "book" },
    { to: "/pick-kids", label: "פעילות", icon: "sparkle", badge: "⚡" },
    { to: "/reports", label: "דוחות", icon: "clipboard" },
    { to: "/compare", label: "השוואה", icon: "chart" },
    { to: "/ai-activities", label: "AI", icon: "sparkle" },
    { to: "/settings", label: "הגדרות", icon: "settings" },
    ...(isSuperUser
      ? [{ to: "/admin", label: "אדמין", icon: "settings" }]
      : []),
  ];

  const mobileItems = [
    { to: "/", label: "בית", icon: "home" },
    { to: "/groups", label: "קבוצות", icon: "users" },
    { to: "/task-bank", label: "בנק משימות", icon: "book" },
    { to: "/reports", label: "דוחות", icon: "clipboard" },
    { to: "/settings", label: "הגדרות", icon: "settings" },
    ...(isSuperUser
      ? [{ to: "/admin", label: "אדמין", icon: "settings" }]
      : []),
  ];

  const isActive = (to: string) => {
    if (to === "/") return location.pathname === "/" || location.pathname.startsWith("/child") || location.pathname.startsWith("/mapping") || location.pathname.startsWith("/summary");
    return location.pathname.startsWith(to);
  };

  if (isMobile) {
    return (
      <nav style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 68,
        background: '#FFFFFF',
        borderTop: '1px solid #EFE7DA',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: '0 8px',
        zIndex: 900,
        boxShadow: '0 -4px 20px rgba(0,0,0,0.03)'
      }}>
        {mobileItems.map(it => {
          const isNavDisabled = !isGanDefined && it.to !== '/settings';
          return (
          <Link key={it.to} to={it.to} disabled={isNavDisabled} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            textDecoration: 'none',
            color: isActive(it.to) ? '#A85D3D' : '#9B8E7E',
            fontSize: 11,
            fontWeight: isActive(it.to) ? 700 : 500,
            padding: '8px 12px',
            borderRadius: 12,
            background: isActive(it.to) ? '#FCEBE0' : 'transparent',
            transition: 'all 0.2s',
            opacity: isNavDisabled ? 0.4 : 1,
            pointerEvents: isNavDisabled ? 'none' : 'auto',
          }}>
            <Icon name={it.icon} size={22} color={isActive(it.to) ? '#A85D3D' : '#9B8E7E'} />
            <span>{it.label}</span>
          </Link>
        )})}
      </nav>
    );
  }

  return (
    <nav style={{
      width: 240, 
      flexShrink: 0,
      background: "#FFFFFF",
      padding: "32px 20px",
      display: "flex", 
      flexDirection: "column", 
      gap: 6,
      borderInlineStart: "1px solid #EFE7DA",
      height: "100vh",
      position: "sticky",
      top: 0,
    }}>
      <div style={{ padding: "0 8px 32px", display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{
          width: 56, height: 56,
          display: "flex", alignItems: "center", justifyContent: "center",
          overflow: "hidden",
          mixBlendMode: 'multiply'
        }}>
          <img src="/logo.png" alt="Logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: -0.5, color: '#3D352C' }}>גן-און</div>
          <div style={{ fontSize: 12, color: "#9B8E7E", marginTop: 2, fontWeight: 500 }}>{kindergarten.name || "גן חדש"}</div>
        </div>
      </div>

      {items.map(it => {
        const isNavDisabled = !isGanDefined && it.to !== '/settings';
        return (
        <Link key={it.to} to={it.to} disabled={isNavDisabled} style={{
          display: "flex", 
          alignItems: "center", 
          gap: 14,
          padding: "12px 14px", 
          borderRadius: 14,
          background: isActive(it.to) ? "#FCEBE0" : "transparent",
          color: isActive(it.to) ? "#A85D3D" : "#5C4F42",
          textDecoration: "none",
          fontFamily: "inherit", 
          fontSize: 15,
          fontWeight: isActive(it.to) ? 700 : 500,
          cursor: isNavDisabled ? "not-allowed" : "pointer", 
          textAlign: "right", 
          width: "100%",
          boxSizing: "border-box",
          transition: "background 160ms",
          opacity: isNavDisabled ? 0.4 : 1,
          pointerEvents: isNavDisabled ? 'none' : 'auto',
        }}>
          <Icon name={it.icon} size={20} color={isActive(it.to) ? "#A85D3D" : "#9B8E7E"} />
          <span style={{ flex: 1 }}>{it.label}</span>
          {it.badge && <span style={{
            fontSize: 10, fontWeight: 700, padding: "2px 8px",
            background: "#5BA987", color: "#FFF", borderRadius: 999,
          }}>{it.badge}</span>}
        </Link>
      )})}

      <div style={{ flex: 1 }} />

      <div style={{
        padding: 16, borderRadius: 18,
        background: "linear-gradient(135deg, #FCEBE0, #FBEFD0)",
        fontSize: 12, color: "#7A6651", lineHeight: 1.5,
      }}>
        <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 13, color: "#5C4F42" }}>{kindergarten.yearStart || "שנה״ל תשפ״ה"}</div>
        <div>{children.length} ילדים</div>
      </div>
    </nav>
  );
};
