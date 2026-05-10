import React, { useMemo, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import { useGanStore } from '~/utils/ganStore';
import { useIsMobile } from '~/utils/hooks';
import { computeDomainSummary } from '~/utils/gan-helpers';
import { Child, Domain, Mapping } from '~/types';
import { CreditStatus } from '~/components/ai/CreditStatus';
import { NoCreditsBanner, NoCreditsKind } from '~/components/ai/NoCreditsBanner';
import { AI_ACTION_COSTS } from '~/ai/credits/config';

export const Route = createFileRoute('/reports')({
  component: ReportsScreen,
});

const AI_REPORT_COST = AI_ACTION_COSTS['report.ai'];

type ReportType = 'professional' | 'parents';
type ReportKind = 'basic' | 'ai';

interface DomainBucket {
  name: string;
  acquired: string[];
  process: string[];
  difficulty: string[];
}

interface ReportShape {
  summary: string;
  strengths: string;
  inProcess: string;
  recommendations: string;
  messageToParents?: string;
}

interface PreviewState {
  kind: ReportKind;
  type: ReportType;
  source: ReportShape;
  edited: ReportShape;
  perDomain: DomainBucket[];
  // Set when this preview was loaded from a saved report; the save button
  // becomes "עדכני" instead of "שמרי".
  reportId?: string;
}

// ---------- deterministic builders ----------

function bucketsForChild(
  mapping: Mapping[string],
  age: number,
  domains: Domain[],
): DomainBucket[] {
  return domains
    .map((d) => {
      const sum = computeDomainSummary(mapping, d, age);
      return {
        name: d.name,
        acquired: sum.acquired,
        process: sum.process,
        difficulty: sum.difficulty,
      };
    })
    .filter((b) => b.acquired.length + b.process.length + b.difficulty.length > 0);
}

function joinList(items: string[]): string {
  return items.join(' · ');
}

function pronoun(gender: 'm' | 'f', form: 'verb' | 'name' | 'short' = 'short') {
  if (form === 'verb') return gender === 'f' ? 'מפגינה' : 'מפגין';
  if (form === 'name') return gender === 'f' ? 'הילדה' : 'הילד';
  return gender === 'f' ? 'ה' : '';
}

function buildBasicReport(
  child: Child,
  buckets: DomainBucket[],
  type: ReportType,
): ReportShape {
  const isProf = type === 'professional';
  const totalAcq = buckets.reduce((s, b) => s + b.acquired.length, 0);
  const totalProc = buckets.reduce((s, b) => s + b.process.length, 0);
  const totalDiff = buckets.reduce((s, b) => s + b.difficulty.length, 0);

  const summaryProf =
    `הילד/ה ${child.name}, גיל ${child.age}, השתת${child.gender === 'f' ? 'פה' : 'ף'} ` +
    `בתהליך מיפוי מובנה ב-${buckets.length} תחומים. ` +
    `נרשמו ${totalAcq} מיומנויות נרכשות, ${totalProc} בתהליך ו-${totalDiff} בקושי.`;
  const summaryParents =
    `שלום! ריכזנו עבורכם תמונת מצב התפתחותית של ${child.name} מהתקופה האחרונה. ` +
    `${child.name} ${pronoun(child.gender, 'verb')} התקדמות יפה במגוון תחומים, ` +
    `ויש כיוונים שעליהם נמשיך לעבוד יחד.`;

  const strengthsLines: string[] = [];
  for (const b of buckets) {
    if (b.acquired.length === 0) continue;
    strengthsLines.push(`• ${b.name}: ${joinList(b.acquired)}`);
  }
  const strengths =
    strengthsLines.length > 0
      ? strengthsLines.join('\n')
      : 'טרם זוהו מיומנויות שנרכשו במלואן.';

  const procLines: string[] = [];
  for (const b of buckets) {
    if (b.process.length === 0) continue;
    procLines.push(`• ${b.name}: ${joinList(b.process)}`);
  }
  const inProcess =
    procLines.length > 0
      ? procLines.join('\n')
      : 'אין כרגע מיומנויות הנמצאות בתהליך פעיל.';

  const diffLines: string[] = [];
  for (const b of buckets) {
    if (b.difficulty.length === 0) continue;
    diffLines.push(`• ${b.name}: ${joinList(b.difficulty)}`);
  }
  const recommendations =
    diffLines.length > 0
      ? `מומלץ למקד עבודה אישית/קבוצתית במיומנויות הבאות:\n${diffLines.join('\n')}`
      : 'אין כרגע נקודות קושי בולטות. ממליצים להמשיך בקצב הנוכחי ולחזק את החוזקות.';

  const messageToParents = !isProf
    ? `שמחים לשתף אתכם בהתקדמות של ${child.name}! נשמח לדבר על כל שאלה או תובנה ולהמשיך יחד את הדרך.`
    : undefined;

  return {
    summary: isProf ? summaryProf : summaryParents,
    strengths,
    inProcess,
    recommendations,
    messageToParents,
  };
}

// ---------- main component ----------

function ReportsScreen() {
  const { children, mappings, domains, setToast } = useGanStore();
  const [selectedChildId, setSelectedChildId] = useState<string | undefined>(undefined);
  const [reportType, setReportType] = useState<ReportType>('professional');
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<NoCreditsKind | null>(null);
  const [aiErrorText, setAiErrorText] = useState<string | null>(null);
  const isMobile = useIsMobile();

  const credits = useQuery(api.aiCredits.getCreditStatus, {});
  const remaining = credits?.remaining ?? 0;
  const canAi = remaining >= AI_REPORT_COST;

  const effectiveIdEarly = selectedChildId ?? children[0]?.id;
  const savedForChild = useQuery(
    api.savedReports.listForChild,
    effectiveIdEarly
      ? { childId: effectiveIdEarly as Id<'children'> }
      : 'skip',
  );
  const saveReport = useMutation(api.savedReports.save);
  const updateReport = useMutation(api.savedReports.update);
  const removeReport = useMutation(api.savedReports.remove);

  if (!children.length) return <div style={{ padding: 40 }}>טוען…</div>;
  const effectiveId = selectedChildId ?? children[0].id;
  const child = children.find((c) => c.id === effectiveId) ?? children[0];
  const mapping: Mapping[string] = mappings[effectiveId] ?? {};

  const buckets = useMemo(
    () => bucketsForChild(mapping, child.age, domains),
    [mapping, child.age, domains],
  );

  const startBasic = () => {
    const source = buildBasicReport(child, buckets, reportType);
    setPreview({
      kind: 'basic',
      type: reportType,
      source,
      edited: { ...source },
      perDomain: buckets,
    });
  };

  const startAi = async () => {
    setAiError(null);
    setAiErrorText(null);
    setAiLoading(true);
    try {
      const res = await fetch('/api/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName: child.name,
          age: child.age,
          gender: child.gender,
          type: reportType,
          domains: buckets,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (res.status === 402) setAiError('NO_CREDITS');
        else if (res.status === 429) setAiError('RATE_LIMITED');
        else if (res.status === 401) setAiError('NO_USER');
        else setAiErrorText(body.message ?? 'יצירת דוח AI נכשלה.');
        return;
      }
      const json = await res.json();
      const r = json.report as ReportShape;
      const source: ReportShape = {
        summary: r.summary ?? '',
        strengths: r.strengths ?? '',
        inProcess: r.inProcess ?? '',
        recommendations: r.recommendations ?? '',
        messageToParents: r.messageToParents,
      };
      setPreview({
        kind: 'ai',
        type: reportType,
        source,
        edited: { ...source },
        perDomain: buckets,
      });
    } catch (e) {
      setAiErrorText(e instanceof Error ? e.message : 'תקלה לא צפויה.');
    } finally {
      setAiLoading(false);
    }
  };

  const persistReport = async (): Promise<void> => {
    if (!preview) return;
    try {
      if (preview.reportId) {
        await updateReport({
          reportId: preview.reportId as Id<'savedReports'>,
          body: preview.edited,
        });
        setToast('הדוח עודכן 💾');
      } else {
        const res = await saveReport({
          childId: child.id as Id<'children'>,
          type: preview.type,
          kind: preview.kind,
          body: preview.edited,
          perDomain: preview.perDomain,
        });
        setPreview({ ...preview, reportId: res.reportId });
        setToast('הדוח נשמר לתיק הילד 💾');
      }
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'שמירה נכשלה');
    }
  };

  if (preview) {
    return (
      <PreviewStage
        child={child}
        state={preview}
        onChange={(edited) => setPreview({ ...preview, edited })}
        onBack={() => setPreview(null)}
        onSave={persistReport}
        isMobile={isMobile}
      />
    );
  }

  return (
    <div>
      <h1 style={{ fontSize: isMobile ? 24 : 28, fontWeight: 800, marginBottom: 16 }}>
        דוחות והערכה
      </h1>

      <CreditStatus compact />

      {aiError && (
        <div style={{ marginBottom: 14 }}>
          <NoCreditsBanner
            kind={aiError}
            onRetry={aiError === 'RATE_LIMITED' ? () => void startAi() : undefined}
          />
        </div>
      )}
      {aiErrorText && !aiError && (
        <div
          style={{
            padding: 12,
            background: '#FBE0DC',
            color: '#9B3B22',
            borderRadius: 12,
            marginBottom: 14,
            fontSize: 14,
          }}
        >
          {aiErrorText}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '300px 1fr',
          gap: 18,
        }}
      >
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#7A6651', marginBottom: 12 }}>
            בחרי ילד
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              maxHeight: isMobile ? 160 : 'none',
              overflowY: isMobile ? 'auto' : 'visible',
              paddingInlineEnd: 4,
            }}
          >
            {children.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedChildId(c.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px',
                  borderRadius: 12,
                  border: 'none',
                  cursor: 'pointer',
                  background: effectiveId === c.id ? '#FCEBE0' : 'transparent',
                  textAlign: 'right',
                  fontFamily: 'inherit',
                  transition: 'all 0.2s',
                }}
              >
                <Avatar child={c} size={32} />
                <span
                  style={{
                    fontWeight: effectiveId === c.id ? 700 : 500,
                    fontSize: 14,
                  }}
                >
                  {c.name}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <Card style={{ padding: isMobile ? 18 : 22 }}>
          <h2 style={{ fontSize: isMobile ? 18 : 20, fontWeight: 800, marginBottom: 4 }}>
            הגדרות דוח עבור {child.name}
          </h2>
          <div style={{ fontSize: 13, color: '#9B8E7E', marginBottom: 18 }}>
            מופו {buckets.length} תחומים עבור {child.name}.
          </div>

          <div
            style={{
              display: 'flex',
              gap: 12,
              marginBottom: 20,
              flexDirection: isMobile ? 'column' : 'row',
            }}
          >
            <button
              onClick={() => setReportType('professional')}
              style={{
                flex: 1,
                padding: 14,
                borderRadius: 14,
                border: '2px solid',
                background: reportType === 'professional' ? '#E5EDF5' : '#FFF',
                borderColor: reportType === 'professional' ? '#5C7AA8' : '#EFE7DA',
                cursor: 'pointer',
                fontWeight: 700,
                fontFamily: 'inherit',
              }}
            >
              דוח מקצועי
            </button>
            <button
              onClick={() => setReportType('parents')}
              style={{
                flex: 1,
                padding: 14,
                borderRadius: 14,
                border: '2px solid',
                background: reportType === 'parents' ? '#FCEBE0' : '#FFF',
                borderColor: reportType === 'parents' ? '#A85D3D' : '#EFE7DA',
                cursor: 'pointer',
                fontWeight: 700,
                fontFamily: 'inherit',
              }}
            >
              דוח להורים
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
              gap: 12,
            }}
          >
            <button
              onClick={startBasic}
              disabled={buckets.length === 0}
              style={{
                padding: 16,
                background: '#FFF',
                color: '#3D352C',
                borderRadius: 14,
                border: '2px solid #3D352C',
                fontWeight: 800,
                cursor: buckets.length === 0 ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                fontSize: 15,
                opacity: buckets.length === 0 ? 0.5 : 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              🛠 דוח בסיסי
              <span style={{ fontSize: 12, color: '#7A6651', fontWeight: 700 }}>חינם</span>
            </button>

            <button
              onClick={() => void startAi()}
              disabled={aiLoading || !canAi || buckets.length === 0}
              style={{
                padding: 16,
                background: aiLoading
                  ? '#C9BBA6'
                  : !canAi || buckets.length === 0
                  ? '#FAF6EF'
                  : 'linear-gradient(135deg, #3D352C, #A85D3D)',
                color: !canAi || buckets.length === 0 ? '#9B8E7E' : '#FFF',
                borderRadius: 14,
                border: '2px solid',
                borderColor: !canAi || buckets.length === 0 ? '#E6DCC9' : '#A85D3D',
                fontWeight: 800,
                cursor:
                  aiLoading || !canAi || buckets.length === 0 ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                fontSize: 15,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}
            >
              {aiLoading ? (
                <>מייצרת…</>
              ) : (
                <>
                  <Icon
                    name="sparkle"
                    size={16}
                    color={!canAi || buckets.length === 0 ? '#9B8E7E' : '#FFF'}
                  />
                  דוח AI
                  <span
                    style={{
                      background: '#FFFFFF22',
                      border: '1px solid #FFFFFF55',
                      color: !canAi || buckets.length === 0 ? '#C25548' : '#FFF',
                      borderRadius: 999,
                      padding: '2px 10px',
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    {AI_REPORT_COST} קרדיטים
                  </span>
                </>
              )}
            </button>
          </div>

          {!canAi && buckets.length > 0 && (
            <div style={{ marginTop: 10, fontSize: 12, color: '#9B3B22', fontWeight: 600 }}>
              נותרו {remaining} קרדיטים — דוח AI דורש {AI_REPORT_COST}.
            </div>
          )}
          {buckets.length === 0 && (
            <div style={{ marginTop: 10, fontSize: 12, color: '#7A6651' }}>
              אין מיפויים עבור {child.name}. מפי כמה מיומנויות לפני יצירת דוח.
            </div>
          )}

          {savedForChild && savedForChild.length > 0 && (
            <div
              style={{
                marginTop: 22,
                paddingTop: 16,
                borderTop: '1px dashed #EFE7DA',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: '#5C4F42',
                  marginBottom: 10,
                }}
              >
                דוחות שמורים עבור {child.name} ({savedForChild.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {savedForChild.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      background: '#FAF6EF',
                      border: '1px solid #EFE7DA',
                      borderRadius: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <Pill
                      size="sm"
                      bg={r.kind === 'ai' ? '#FCEBE0' : '#EFE7DA'}
                      color={r.kind === 'ai' ? '#A85D3D' : '#5C4F42'}
                    >
                      {r.kind === 'ai' ? '🤖 AI' : '🛠 בסיסי'}
                    </Pill>
                    <Pill
                      size="sm"
                      bg={r.type === 'parents' ? '#FCEBE0' : '#E5EDF5'}
                      color={r.type === 'parents' ? '#A85D3D' : '#5C7AA8'}
                    >
                      {r.type === 'parents' ? 'להורים' : 'מקצועי'}
                    </Pill>
                    <span style={{ fontSize: 12, color: '#7A6651', fontWeight: 600 }}>
                      {new Date(r.createdAt).toLocaleDateString('he-IL', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                    <div style={{ marginInlineStart: 'auto', display: 'flex', gap: 6 }}>
                      <button
                        onClick={() =>
                          setPreview({
                            kind: r.kind as ReportKind,
                            type: r.type as ReportType,
                            source: r.body,
                            edited: { ...r.body },
                            perDomain: r.perDomain,
                            reportId: r.id,
                          })
                        }
                        style={{
                          background: '#3D352C',
                          color: '#FFF',
                          border: 'none',
                          borderRadius: 10,
                          padding: '6px 12px',
                          fontFamily: 'inherit',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        פתחי
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await removeReport({ reportId: r.id as Id<'savedReports'> });
                            setToast('הדוח נמחק');
                          } catch (e) {
                            setToast(e instanceof Error ? e.message : 'מחיקה נכשלה');
                          }
                        }}
                        title="מחקי דוח"
                        style={{
                          background: 'transparent',
                          border: '1px solid #EFE7DA',
                          color: '#C25548',
                          borderRadius: 10,
                          padding: '6px 8px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                      >
                        <Icon name="trash" size={14} color="#C25548" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// ---------- preview / editor ----------

function PreviewStage({
  child,
  state,
  onChange,
  onBack,
  onSave,
  isMobile,
}: {
  child: Child;
  state: PreviewState;
  onChange: (edited: ReportShape) => void;
  onBack: () => void;
  onSave: () => Promise<void>;
  isMobile: boolean;
}) {
  const { kind, type, edited, perDomain, reportId } = state;
  const [saving, setSaving] = React.useState(false);
  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave();
    } finally {
      setSaving(false);
    }
  };

  const set = (key: keyof ReportShape) => (e: React.ChangeEvent<HTMLTextAreaElement>) =>
    onChange({ ...edited, [key]: e.target.value });

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <button
        onClick={onBack}
        className="gan-no-print"
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: '#9B8E7E',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontFamily: 'inherit',
        }}
      >
        <Icon name="arrow_right" size={16} /> חזרה לעריכה
      </button>

      <Card style={{ padding: isMobile ? 18 : 32 }} className="gan-print-area">
        {/* Brand header — visible both on screen and in the printed/PDF output */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            paddingBottom: 14,
            marginBottom: 18,
            borderBottom: '2px solid #EFE7DA',
          }}
        >
          <img
            src="/logo.png"
            alt="גן-און"
            style={{ width: 44, height: 44, objectFit: 'contain' }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#3D352C', letterSpacing: -0.5 }}>
              גן-און
            </div>
            <div style={{ fontSize: 12, color: '#9B8E7E', fontWeight: 600 }}>
              דוח התפתחותי
            </div>
          </div>
          <div style={{ marginInlineStart: 'auto', fontSize: 12, color: '#9B8E7E', fontWeight: 600 }}>
            {new Date().toLocaleDateString('he-IL', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            marginBottom: 6,
            flexWrap: 'wrap',
          }}
        >
          <h1 style={{ fontSize: isMobile ? 22 : 28, fontWeight: 800, margin: 0 }}>
            דוח עבור {child.name}
          </h1>
          <Pill
            size="sm"
            bg={kind === 'ai' ? '#FCEBE0' : '#EFE7DA'}
            color={kind === 'ai' ? '#A85D3D' : '#5C4F42'}
          >
            {kind === 'ai' ? `🤖 דוח AI · ${AI_REPORT_COST} קרדיטים` : '🛠 דוח בסיסי'}
          </Pill>
        </div>
        <div style={{ fontSize: 13, color: '#9B8E7E', marginBottom: 18 }}>
          {type === 'professional' ? 'דוח מקצועי' : 'דוח להורים'} · גיל {child.age}
        </div>

        <Section title="סיכום">
          <Editable value={edited.summary} onChange={set('summary')} />
        </Section>

        <Section title="חוזקות ומיומנויות שנרכשו">
          <Editable value={edited.strengths} onChange={set('strengths')} />
        </Section>

        <Section title="מיומנויות בתהליך">
          <Editable value={edited.inProcess} onChange={set('inProcess')} />
        </Section>

        <Section title="המלצות להמשך">
          <Editable value={edited.recommendations} onChange={set('recommendations')} />
        </Section>

        {type === 'parents' && (
          <Section title="מסר אישי להורים">
            <Editable
              value={edited.messageToParents ?? ''}
              onChange={(e) => onChange({ ...edited, messageToParents: e.target.value })}
            />
          </Section>
        )}

        <Section title="פירוט לפי תחום">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {perDomain.map((d) => (
              <div
                key={d.name}
                style={{
                  padding: 12,
                  background: '#FAF6EF',
                  borderRadius: 12,
                  border: '1px solid #EFE7DA',
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: 6, color: '#3D352C' }}>
                  {d.name}
                </div>
                <DomainRow label="נרכש" color="#5BA987" items={d.acquired} />
                <DomainRow label="בתהליך" color="#E8A845" items={d.process} />
                <DomainRow label="קושי" color="#D96B5C" items={d.difficulty} />
              </div>
            ))}
          </div>
        </Section>

        <div
          className="gan-no-print"
          style={{
            marginTop: 24,
            display: 'flex',
            gap: 10,
            flexDirection: isMobile ? 'column' : 'row',
          }}
        >
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              flex: 1,
              padding: 14,
              background: '#5BA987',
              color: '#FFF',
              borderRadius: 14,
              border: 'none',
              fontWeight: 800,
              cursor: saving ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              fontSize: 15,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Icon name="check" size={16} color="#FFF" />
            {saving ? 'שומרת…' : reportId ? 'עדכני דוח שמור' : 'שמרי דוח לתיק הילד'}
          </button>
          <button
            onClick={() => window.print()}
            style={{
              flex: 1,
              padding: 14,
              background: '#3D352C',
              color: '#FFF',
              borderRadius: 14,
              border: 'none',
              fontWeight: 800,
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 15,
            }}
          >
            🖨 הדפיסי
          </button>
          <button
            onClick={() => window.print()}
            title="בחרי 'Save as PDF' בדיאלוג ההדפסה"
            style={{
              flex: 1,
              padding: 14,
              background: '#FFF',
              color: '#3D352C',
              borderRadius: 14,
              border: '2px solid #3D352C',
              fontWeight: 800,
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 15,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Icon name="download" size={16} color="#3D352C" /> ייצאי PDF
          </button>
        </div>
        <div
          className="gan-no-print"
          style={{ marginTop: 8, fontSize: 11, color: '#9B8E7E', textAlign: 'center' }}
        >
          לקבלת PDF: לחצי "ייצאי PDF" ובחרי "Save as PDF" בדיאלוג ההדפסה.
        </div>
      </Card>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 20 }}>
      <h3 style={{ fontSize: 15, fontWeight: 800, color: '#5C4F42', margin: '0 0 8px' }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function Editable({
  value,
  onChange,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      dir="rtl"
      style={{
        width: '100%',
        padding: 12,
        borderRadius: 12,
        border: '1px solid #EFE7DA',
        background: '#FFFFFF',
        fontFamily: 'inherit',
        fontSize: 14,
        color: '#3D352C',
        outline: 'none',
        resize: 'vertical',
        boxSizing: 'border-box',
        lineHeight: 1.7,
        minHeight: 90,
      }}
    />
  );
}

function DomainRow({
  label,
  color,
  items,
}: {
  label: string;
  color: string;
  items: string[];
}) {
  if (items.length === 0) return null;
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', marginTop: 4 }}>
      <span style={{ fontSize: 11, fontWeight: 800, color, minWidth: 50 }}>{label}</span>
      <span style={{ fontSize: 13, color: '#3D352C', lineHeight: 1.6 }}>
        {items.join(' · ')}
      </span>
    </div>
  );
}
