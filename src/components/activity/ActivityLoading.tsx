import React from 'react';
import { Card } from '~/components/ui/Card';
import { Icon } from '~/components/ui/Icon';

interface Props {
  onStop?: () => void;
}

export function ActivityLoading({ onStop }: Props) {
  return (
    <Card style={{ padding: 24, background: 'linear-gradient(135deg, #FFFFFF, #FCEBE0)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#A85D3D', fontWeight: 700, fontSize: 14 }}>
        <span className="gan-pulse-dot" style={{
          width: 10, height: 10, borderRadius: '50%', background: '#A85D3D',
          animation: 'gan-pulse 1.2s ease-in-out infinite',
        }} />
        ה-AI חושבת על פעילות מצוינת…
      </div>

      <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Bar w="55%" />
        <Bar w="90%" />
        <Bar w="80%" />
        <Bar w="70%" />
        <Bar w="60%" />
      </div>

      {onStop && (
        <button
          onClick={onStop}
          style={{
            marginTop: 18, padding: '8px 14px', borderRadius: 10,
            background: '#FFF', border: '1px solid #E6DCC9',
            cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 600,
            color: '#5C4F42', display: 'inline-flex', alignItems: 'center', gap: 6,
          }}
        >
          <Icon name="x" size={14} color="#5C4F42" /> עצרי
        </button>
      )}
    </Card>
  );
}

function Bar({ w }: { w: string }) {
  return (
    <div style={{
      width: w, height: 14, borderRadius: 7,
      background: 'linear-gradient(90deg, #EFE7DA, #F7F1E5, #EFE7DA)',
      backgroundSize: '200% 100%', animation: 'gan-shimmer 1.4s linear infinite',
    }} />
  );
}
