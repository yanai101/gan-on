import React from 'react';
import { Card } from '~/components/ui/Card';
import { Icon } from '~/components/ui/Icon';

interface Props {
  message: string;
  onRetry?: () => void;
}

export function ActivityError({ message, onRetry }: Props) {
  return (
    <Card style={{ padding: 22, background: '#FCE6E0' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <Icon name="alert" size={20} color="#9B3B22" />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, color: '#9B3B22', marginBottom: 6 }}>משהו השתבש</div>
          <div style={{ color: '#5C4F42', fontSize: 14, lineHeight: 1.5 }}>
            לא הצלחנו לייצר פעילות כרגע. נסי שוב, או בדקי שמפתח OpenAI מוגדר בשרת.
          </div>
          <div style={{
            marginTop: 8, fontSize: 12, color: '#7A6651', background: '#FFFFFF',
            padding: 8, borderRadius: 8, fontFamily: 'monospace', wordBreak: 'break-word',
          }}>
            {message}
          </div>
          {onRetry && (
            <button onClick={onRetry} style={{
              marginTop: 12, padding: '8px 14px', borderRadius: 10,
              background: '#A85D3D', color: '#FFF', border: 'none',
              cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 700,
            }}>
              נסי שוב
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
