import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Card } from '~/components/ui/Card';
import { Icon } from '~/components/ui/Icon';
import { ProgressBar } from '~/components/ui/ProgressBar';
import { AI_PLANS, Plan } from '~/ai/credits/config';
import { formatCredits } from '~/ai/credits/helpers';

interface Props {
  compact?: boolean;
}

export const CreditStatus: React.FC<Props> = ({ compact }) => {
  const status = useQuery(api.aiCredits.getCreditStatus, {});
  const prevRemaining = useRef<number | null>(null);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!status) return;
    if (prevRemaining.current != null && status.remaining < prevRemaining.current) {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 600);
      return () => clearTimeout(t);
    }
    prevRemaining.current = status.remaining;
  }, [status]);

  if (!status) {
    return (
      <Card style={{ padding: 14, marginBottom: 14 }}>
        <div style={{ height: 18, background: '#F0E6D6', borderRadius: 6, width: '40%' }} />
      </Card>
    );
  }

  const plan = (status.plan as Plan) ?? 'free';
  const ratio = status.monthlyCredits > 0 ? status.remaining / status.monthlyCredits : 0;
  const low = ratio < 0.2;
  const color = low ? '#E8A845' : '#A85D3D';
  const resetDate = new Date(status.creditsResetAt).toLocaleDateString('he-IL', {
    day: 'numeric',
    month: 'long',
  });

  return (
    <Card style={{ padding: compact ? 12 : 16, marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <Icon name="sparkle" size={18} color={color} />
        <div style={{ fontWeight: 800, color: '#3D352C', fontSize: 14 }}>
          {AI_PLANS[plan].labelHe}
        </div>
        <div
          style={{
            marginInlineStart: 'auto',
            fontWeight: 800,
            color: '#3D352C',
            fontSize: compact ? 14 : 16,
            fontVariantNumeric: 'tabular-nums',
            transform: pulse ? 'scale(1.1)' : 'scale(1)',
            transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <span style={{ color }}>{formatCredits(status.remaining)}</span>
          <span style={{ color: '#9B8E7E' }}> / {formatCredits(status.monthlyCredits)}</span>
          <span style={{ color: '#9B8E7E', fontSize: 12, fontWeight: 600 }}> קרדיטים</span>
        </div>
      </div>

      <ProgressBar
        value={status.remaining}
        max={status.monthlyCredits}
        color={color}
        height={compact ? 6 : 8}
      />

      <div
        style={{
          marginTop: 8,
          fontSize: 12,
          color: low ? '#A85D3D' : '#9B8E7E',
          fontWeight: 600,
          display: 'flex',
          gap: 6,
          alignItems: 'center',
        }}
      >
        {low && <span>⚠ נותרו לך מעט קרדיטים</span>}
        <span style={{ marginInlineStart: 'auto' }}>מתאפס ב־{resetDate}</span>
      </div>
    </Card>
  );
};
