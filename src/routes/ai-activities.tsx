import React, { useMemo, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useChat } from '@tanstack/ai-react';
import { fetchServerSentEvents } from '@tanstack/ai-react';
import { extractActivityPartial } from '~/ai/parseToolCall';
import { Card } from '~/components/ui/Card';
import { Icon } from '~/components/ui/Icon';
import { useIsMobile } from '~/utils/hooks';
import { ActivityForm } from '~/components/activity/ActivityForm';
import { ActivityResult } from '~/components/activity/ActivityResult';
import { ActivityLoading } from '~/components/activity/ActivityLoading';
import { ActivityError } from '~/components/activity/ActivityError';
import { CreditStatus } from '~/components/ai/CreditStatus';
import { NoCreditsBanner, NoCreditsKind } from '~/components/ai/NoCreditsBanner';
import type { ActivityInput } from '~/ai/schema';
import { emitActivityDef } from '~/ai/tools';

function classifyError(message: string | undefined): NoCreditsKind | null {
  if (!message) return null;
  if (/\b402\b/.test(message)) return 'NO_CREDITS';
  if (/\b429\b/.test(message)) return 'RATE_LIMITED';
  if (/\b401\b/.test(message)) return 'NO_USER';
  return null;
}

interface AISearch {
  childId?: string;
  focusDomain?: string;
}

export const Route = createFileRoute('/ai-activities')({
  validateSearch: (search: Record<string, unknown>): AISearch => ({
    childId: typeof search.childId === 'string' ? search.childId : undefined,
    focusDomain: (search.focusDomain as string) || undefined,
  }),
  component: AIActivitiesScreen,
});

const clientTools = [emitActivityDef] as const;

function AIActivitiesScreen() {
  const isMobile = useIsMobile();

  const connection = useMemo(
    () =>
      fetchServerSentEvents('/api/generate-activity', {
        body: { route: '/ai-activities' },
      }),
    [],
  );

  const { messages, sendMessage, isLoading, error, stop, clear } = useChat({
    connection,
    tools: clientTools,
  });

  const [lastInput, setLastInput] = useState<ActivityInput | null>(null);

  const handleSubmit = (input: ActivityInput) => {
    setLastInput(input);
    clear();
    void sendMessage(JSON.stringify(input));
  };

  const partial = extractActivityPartial(messages);
  const hasPartial = partial && Object.keys(partial).length > 0;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: isMobile ? 12 : 0 }}>
      <header style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#9B8E7E', fontWeight: 600 }}>
          <Icon name="sparkle" size={16} color="#A85D3D" /> מחולל פעילויות חכם
        </div>
        <h1 style={{ fontSize: isMobile ? 24 : 30, margin: '8px 0 0', fontWeight: 800 }}>
          פעילות מותאמת לגן שלך
        </h1>
        <div style={{ color: '#7A6651', marginTop: 6, fontSize: 14 }}>
          יועצת חינוכית מבוססת AI לגננות חובה וטרום-חובה — מלאי את הפרטים, ותקבלי פעילות מובנית, מעשית ובטוחה.
        </div>
      </header>

      <CreditStatus />

      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1.2fr',
        gap: 18,
        alignItems: 'start',
      }}>
        <ActivityForm
          disabled={isLoading}
          onSubmit={handleSubmit}
        />

        <div>
          {error && classifyError(error.message) ? (
            <NoCreditsBanner
              kind={classifyError(error.message)!}
              onRetry={
                classifyError(error.message) === 'RATE_LIMITED' && lastInput
                  ? () => handleSubmit(lastInput)
                  : undefined
              }
            />
          ) : error ? (
            <ActivityError
              message={error.message}
              onRetry={lastInput ? () => handleSubmit(lastInput) : undefined}
            />
          ) : !hasPartial && isLoading ? (
            <ActivityLoading onStop={stop} />
          ) : hasPartial ? (
            <ActivityResult
              value={partial!}
              streaming={isLoading}
              onRegenerate={lastInput ? () => handleSubmit(lastInput) : undefined}
            />
          ) : (
            <EmptyState />
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <Card style={{ padding: 30, textAlign: 'center', background: 'linear-gradient(135deg, #FFFFFF, #FAF6EF)' }}>
      <div style={{ fontSize: 38, marginBottom: 8 }}>✨</div>
      <div style={{ fontWeight: 800, fontSize: 18, color: '#3D352C', marginBottom: 6 }}>
        מוכנות להתחיל?
      </div>
      <div style={{ fontSize: 14, color: '#7A6651', lineHeight: 1.6 }}>
        מלאי את הטופס בצד וה-AI תייצר פעילות מובנית, מותאמת לגיל, למספר הילדים ולמיקום.
        אם לא ציינת נושא — נבחר עבורך נושא מתאים אוטומטית.
      </div>
    </Card>
  );
}

