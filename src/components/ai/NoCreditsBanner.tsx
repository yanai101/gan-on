import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card } from '~/components/ui/Card';
import { Icon } from '~/components/ui/Icon';

export type NoCreditsKind = 'NO_CREDITS' | 'RATE_LIMITED' | 'NO_USER';

interface Props {
  kind: NoCreditsKind;
  message?: string;
  onRetry?: () => void;
}

const TITLE: Record<NoCreditsKind, string> = {
  NO_CREDITS: 'נגמרו הקרדיטים החודשיים',
  RATE_LIMITED: 'יותר מדי בקשות',
  NO_USER: 'לא נמצאה גננת פעילה',
};

const BODY: Record<NoCreditsKind, string> = {
  NO_CREDITS:
    'הגעת למכסת הקרדיטים החודשית של תוכנית החינם. שדרוג לתוכנית Pro יפתח עד 500 פעילויות AI בחודש — או צרי משימה ידנית עכשיו, ללא קרדיטים.',
  RATE_LIMITED:
    'יצרת הרבה פעילויות בזמן קצר — קחי שניה ונסי שוב בעוד דקה.',
  NO_USER:
    'לא הצלחנו לזהות את הגננת. רעננו את הדף או נסו שוב.',
};

export const NoCreditsBanner: React.FC<Props> = ({ kind, message, onRetry }) => {
  const navigate = useNavigate();
  return (
    <Card
      style={{
        padding: 22,
        background: 'linear-gradient(135deg, #FFF, #FCEBE0)',
        border: '1px solid #F4B08C',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 999,
            background: '#FFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="sparkle" size={20} color="#A85D3D" />
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, color: '#3D352C' }}>
          {TITLE[kind]}
        </div>
      </div>
      <div style={{ fontSize: 14, color: '#5C4F42', lineHeight: 1.7, marginBottom: 16 }}>
        {message || BODY[kind]}
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {kind === 'NO_CREDITS' && (
          <>
            <button
              onClick={() => navigate({ to: '/task-bank', search: { new: '1' } })}
              style={{
                background: '#5BA987',
                color: '#FFF',
                border: 'none',
                padding: '12px 18px',
                borderRadius: 14,
                fontWeight: 800,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Icon name="plus" size={14} color="#FFF" />
              צרי משימה ידנית
            </button>
            <button
              onClick={() => navigate({ to: '/settings', hash: 'billing' })}
              style={{
                background: '#3D352C',
                color: '#FFF',
                border: 'none',
                padding: '12px 18px',
                borderRadius: 14,
                fontWeight: 800,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Icon name="sparkle" size={14} color="#FFF" />
              שדרגו לתוכנית Pro
            </button>
          </>
        )}
        {onRetry && (
          <button
            onClick={onRetry}
            style={{
              background: '#FFF',
              color: '#3D352C',
              border: '1px solid #EFE7DA',
              padding: '12px 18px',
              borderRadius: 14,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 14,
            }}
          >
            נסי שוב
          </button>
        )}
      </div>
    </Card>
  );
};
