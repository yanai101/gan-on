import React from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Card } from '~/components/ui/Card';
import { Icon } from '~/components/ui/Icon';
import { formatCredits } from '~/ai/credits/helpers';

const ACTION_LABEL_HE: Record<string, string> = {
  'activity.simple': 'פעילות קצרה',
  'activity.personalized': 'פעילות מותאמת אישית',
  'activity.long': 'פעילות מורחבת',
};

export const DailyAiUsage: React.FC = () => {
  const daily = useQuery(api.aiCredits.getDailyUsage, {});
  const generations = daily?.generationsToday ?? 0;
  const credits = daily?.creditsToday ?? 0;
  const top = daily?.topAction ? ACTION_LABEL_HE[daily.topAction] ?? daily.topAction : '—';

  return (
    <Card style={{ padding: 18 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 13,
          color: '#9B8E7E',
          fontWeight: 700,
          marginBottom: 12,
        }}
      >
        <Icon name="sparkle" size={14} color="#A85D3D" /> שימוש AI היום
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 10,
        }}
      >
        <Stat label="פעילויות" value={formatCredits(generations)} />
        <Stat label="קרדיטים" value={formatCredits(credits)} />
        <Stat label="פעולה מובילה" value={top} small />
      </div>
    </Card>
  );
};

function Stat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div
      style={{
        padding: 12,
        background: '#FAF6EF',
        borderRadius: 16,
        textAlign: 'center',
        border: '1px solid #EFE7DA',
      }}
    >
      <div
        style={{
          fontSize: 10,
          color: '#9B8E7E',
          fontWeight: 700,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: small ? 13 : 20,
          fontWeight: 800,
          color: '#3D352C',
          marginTop: 4,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </div>
    </div>
  );
}
