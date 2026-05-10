import React, { useEffect, useState } from 'react';

const PALETTE = ['#F4B08C', '#F8C8DC', '#A8D5BA', '#FFD9A0', '#B8D9E8', '#E8C5E8'];

const MESSAGES = [
  'מסדרים את הגן…',
  'אוספים את הילדים למפגש…',
  'מחממים את החצר…',
  'פותחים את ארגז המשחקים…',
  'מכינים את הצבעים…',
];

interface LoaderProps {
  message?: string;
  fullscreen?: boolean;
}

export function Loader({ message, fullscreen = false }: LoaderProps) {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (message) return;
    const id = setInterval(() => setMsgIdx(i => (i + 1) % MESSAGES.length), 1800);
    return () => clearInterval(id);
  }, [message]);

  const wrapStyle: React.CSSProperties = fullscreen
    ? {
        position: 'fixed', inset: 0, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        background: '#FAF6EF', zIndex: 200,
      }
    : {
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '60px 20px', minHeight: 240,
      };

  return (
    <div style={wrapStyle}>
      <style>{`
        @keyframes ganon-wave {
          0%, 60%, 100% { transform: translateY(0) scale(1); }
          30%           { transform: translateY(-18px) scale(1.15); }
        }
        @keyframes ganon-ring {
          0%   { transform: rotate(0deg);   opacity: 0.85; }
          100% { transform: rotate(360deg); opacity: 0.85; }
        }
        @keyframes ganon-pulse {
          0%, 100% { transform: scale(1);    opacity: 1;   }
          50%      { transform: scale(0.85); opacity: 0.7; }
        }
        @keyframes ganon-fade {
          0%   { opacity: 0; transform: translateY(4px); }
          15%  { opacity: 1; transform: translateY(0); }
          85%  { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-4px); }
        }
      `}</style>

      <div style={{ textAlign: 'center' }}>
        {/* Orbital ring with center pulse */}
        <div style={{
          position: 'relative',
          width: 120, height: 120,
          margin: '0 auto 22px',
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            borderRadius: '50%',
            border: '2px dashed #EFE7DA',
            animation: 'ganon-ring 6s linear infinite',
          }} />
          <div style={{
            position: 'absolute',
            top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 36, height: 36,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #3D352C, #5C4F42)',
            animation: 'ganon-pulse 1.6s ease-in-out infinite',
            boxShadow: '0 6px 14px rgba(60,40,20,0.18)',
          }} />
          {/* 6 orbiting dots */}
          {PALETTE.map((color, i) => {
            const angle = (i / PALETTE.length) * Math.PI * 2;
            const r = 50;
            const x = Math.round(60 + Math.cos(angle) * r - 8);
            const y = Math.round(60 + Math.sin(angle) * r - 8);
            return (
              <div key={i} style={{
                position: 'absolute',
                left: x, top: y,
                width: 16, height: 16,
                borderRadius: '50%',
                background: color,
                boxShadow: `0 3px 8px ${color}55`,
                animation: `ganon-pulse 1.6s ${i * 0.12}s ease-in-out infinite`,
              }} />
            );
          })}
        </div>

        {/* Bouncing dots row */}
        <div style={{
          display: 'flex', gap: 10, justifyContent: 'center',
          marginBottom: 18,
        }}>
          {PALETTE.slice(0, 4).map((color, i) => (
            <div key={i} style={{
              width: 10, height: 10,
              borderRadius: '50%',
              background: color,
              animation: `ganon-wave 1.2s ${i * 0.14}s ease-in-out infinite`,
            }} />
          ))}
        </div>

        <div style={{
          fontSize: 15, fontWeight: 800, color: '#3D352C',
          letterSpacing: -0.3, marginBottom: 6,
        }}>גן-און</div>

        <div
          key={message ?? msgIdx}
          style={{
            fontSize: 13, color: '#9B8E7E', fontWeight: 500,
            animation: 'ganon-fade 1.8s ease-in-out',
            minHeight: 18,
          }}
        >
          {message ?? MESSAGES[msgIdx]}
        </div>
      </div>
    </div>
  );
}
