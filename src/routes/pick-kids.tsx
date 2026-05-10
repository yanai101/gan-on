import React, { useMemo, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useChat } from '@tanstack/ai-react';
import { fetchServerSentEvents } from '@tanstack/ai-react';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { Icon } from '~/components/ui/Icon';
import { Modal } from '~/components/ui/Modal';
import { useGanStore } from '~/utils/ganStore';
import { useIsMobile } from '~/utils/hooks';
import { Child, Domain } from '~/types';
import {
  ActivityInput,
  ActivityOutput,
  AgeGroup,
  CATEGORY_LABEL_HE,
  Difficulty,
  GROUP_MODE_LABEL_HE,
  GroupMode,
} from '~/ai/schema';
import { emitActivityDef, emitMappingTaskDef } from '~/ai/tools';
import { extractActivityPartial, extractMappingTaskPartial } from '~/ai/parseToolCall';
import { MappingTaskResultCard } from '~/components/tasks/MappingTaskResultCard';
import type { MappingTaskOutput } from '~/ai/schema';
import { ActivityLoading } from '~/components/activity/ActivityLoading';
import { ActivityError } from '~/components/activity/ActivityError';
import { CreditStatus } from '~/components/ai/CreditStatus';
import { NoCreditsBanner, NoCreditsKind } from '~/components/ai/NoCreditsBanner';

function classifyError(message: string | undefined): NoCreditsKind | null {
  if (!message) return null;
  if (/\b402\b/.test(message)) return 'NO_CREDITS';
  if (/\b429\b/.test(message)) return 'RATE_LIMITED';
  if (/\b401\b/.test(message)) return 'NO_USER';
  return null;
}

export const Route = createFileRoute('/pick-kids')({
  component: PickKidsScreen,
});

const clientTools = [emitActivityDef, emitMappingTaskDef] as const;

function deriveAgeGroup(kids: Child[]): AgeGroup {
  const ages = [...new Set(kids.map(k => k.age))];
  if (ages.length === 1) return ages[0] <= 4 ? 'טרום-חובה' : 'חובה';
  return 'מעורב';
}

function PickKidsScreen() {
  const { children, domains, kindergartenId, setToast } = useGanStore();
  const isMobile = useIsMobile();
  const [stage, setStage] = useState<1 | 2 | 3 | 4>(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [duration, setDuration] = useState(5);
  const [activityType, setActivityType] = useState<GroupMode>('small_group');
  const [pickedDomainSlug, setPickedDomainSlug] = useState<string>('any');
  const [pickedSkillName, setPickedSkillName] = useState<string>('any');
  const [customInstructions, setCustomInstructions] = useState<string>('');
  const [aiMode, setAiMode] = useState<'regular' | 'mapping'>('regular');
  const [mappingSkillInput, setMappingSkillInput] = useState<string>('');
  const [lastInput, setLastInput] = useState<ActivityInput | null>(null);

  const connection = useMemo(
    () =>
      fetchServerSentEvents('/api/generate-activity', {
        body: { route: '/pick-kids' },
      }),
    [],
  );
  const { messages, sendMessage, isLoading, error, stop, clear } = useChat({
    connection,
    tools: clientTools,
  });

  const filtered = children.filter(c => !search || c.name.includes(search));
  const toggle = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const selectedKids = children.filter(c => selectedIds.includes(c.id));

  const submit = (input?: ActivityInput, opts?: { keepHistory?: boolean }) => {
    let payload = input;
    if (!payload) {
      if (selectedKids.length === 0) return;
      const picked = domains.find(d => d.id === pickedDomainSlug);
      payload = {
        ageGroup: deriveAgeGroup(selectedKids),
        childrenCount: selectedKids.length,
        durationMinutes: duration,
        setting: 'indoor',
        difficulty: 'בינוני',
        category: 'any',
        groupMode: activityType,
        materials: [],
        kids: selectedKids.map(k => ({ name: k.name, age: k.age })),
        domainSlug: pickedDomainSlug !== 'any' ? pickedDomainSlug : undefined,
        domainName: picked?.name,
        skillName: pickedSkillName !== 'any' ? pickedSkillName : undefined,
        customInstructions: customInstructions.trim() ? customInstructions.trim() : undefined,
        taskMode: aiMode,
        mappingSkill: aiMode === 'mapping' ? mappingSkillInput.trim() || undefined : undefined,
        mappingStageCount: aiMode === 'mapping' ? 5 : undefined,
      };
    }
    setLastInput(payload);
    if (!opts?.keepHistory) clear();
    setStage(4);
    void sendMessage(JSON.stringify(payload));
  };

  if (stage === 4) {
    const selectedKids = children.filter(c => selectedIds.includes(c.id));
    const isCurrentlyMapping = lastInput?.taskMode === 'mapping';
    const partial = isCurrentlyMapping ? null : extractActivityPartial(messages);
    const mappingPartial = isCurrentlyMapping ? extractMappingTaskPartial(messages) : null;
    const hasPartial = isCurrentlyMapping
      ? !!mappingPartial && Object.keys(mappingPartial).length > 0
      : !!partial && Object.keys(partial).length > 0;

    return (
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <button
          onClick={() => { stop(); setStage(3); }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9B8E7E', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}
        >
          <Icon name="arrow_right" size={16} /> חזרה
        </button>

        <CreditStatus />

        {error && classifyError(error.message) ? (
          <NoCreditsBanner
            kind={classifyError(error.message)!}
            onRetry={
              classifyError(error.message) === 'RATE_LIMITED' && lastInput
                ? () => submit(lastInput)
                : undefined
            }
          />
        ) : error ? (
          <ActivityError
            message={error.message}
            onRetry={lastInput ? () => submit(lastInput) : undefined}
          />
        ) : isLoading && !hasPartial ? (
          <ActivityLoading onStop={stop} />
        ) : isCurrentlyMapping ? (
          <MappingResultStage
            partial={mappingPartial ?? {}}
            selectedKids={selectedKids}
            domainSlug={pickedDomainSlug}
            kindergartenId={kindergartenId}
            isMobile={isMobile}
            streaming={isLoading}
            onRegenerate={lastInput ? () => submit(lastInput) : undefined}
            onSavedToast={(msg) => setToast(msg)}
          />
        ) : (
          <ResultStage
            partial={partial ?? {}}
            selectedKids={selectedKids}
            duration={duration}
            groupMode={activityType}
            domainSlug={pickedDomainSlug}
            domains={domains}
            kindergartenId={kindergartenId}
            isMobile={isMobile}
            streaming={isLoading}
            onStart={() => setToast('הפעילות החלה! בהצלחה 🌟')}
            onRegenerate={lastInput ? () => submit(lastInput) : undefined}
            onAdvancedRegenerate={lastInput ? () => submit({ ...lastInput, advancedModel: true }) : undefined}
            onRefine={lastInput ? (extra: string) => {
              const merged: ActivityInput = {
                ...lastInput,
                customInstructions: [lastInput.customInstructions, extra].filter(Boolean).join('\n\n'),
              };
              // keepHistory: true → prior assistant tool-call stays in messages,
              // so the model sees its previous activity and refines instead of restarting.
              submit(merged, { keepHistory: true });
            } : undefined}
            onSavedToast={(msg) => setToast(msg)}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: isMobile ? 22 : 28, fontWeight: 800, margin: '0 0 6px' }}>בחרי ילדים וקבלי פעילות</h1>
        <div style={{ color: '#7A6651', fontSize: 14 }}>סמני את הילדים שיושבים לידך וקבלי פעילות מותאמת תוך שניות</div>
      </header>

      <CreditStatus compact />


      {stage === 1 && (
        <Card style={{ padding: isMobile ? 18 : 24 }}>
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'stretch' : 'center', gap: 14, marginBottom: 20 }}>
            <div style={{ fontWeight: 700 }}>נבחרו {selectedIds.length} ילדים</div>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="חיפוש ילד..." style={{ padding: '12px', borderRadius: 12, border: '1px solid #EFE7DA', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(3, 1fr)' : 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10 }}>
            {filtered.map(c => (
              <button key={c.id} onClick={() => toggle(c.id)} style={{
                padding: isMobile ? '12px 6px' : 14, borderRadius: 16, border: '2px solid', fontFamily: 'inherit', cursor: 'pointer',
                background: selectedIds.includes(c.id) ? '#FCEBE0' : '#FFF',
                borderColor: selectedIds.includes(c.id) ? '#F4B08C' : '#EFE7DA',
                transition: 'all 0.2s',
              }}>
                <Avatar child={c} size={isMobile ? 32 : 40} />
                <div style={{ marginTop: 8, fontWeight: 700, fontSize: isMobile ? 12 : 14 }}>{c.name}</div>
                <div style={{ marginTop: 2, fontSize: 11, color: '#9B8E7E' }}>גיל {c.age}</div>
              </button>
            ))}
          </div>
          <button onClick={() => setStage(2)} disabled={selectedIds.length === 0} style={{ width: '100%', marginTop: 24, padding: 16, background: '#3D352C', color: '#FFF', borderRadius: 14, border: 'none', fontWeight: 800, cursor: 'pointer', opacity: selectedIds.length === 0 ? 0.5 : 1, fontSize: 16 }}>המשך להגדרות</button>
        </Card>
      )}

      {stage === 2 && (
        <Card style={{ padding: isMobile ? 18 : 24 }}>
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ marginBottom: 12 }}>כמה זמן יש לך?</h4>
            <div style={{ display: 'flex', gap: 10 }}>
              {[1, 3, 5, 10].map(d => (
                <button key={d} onClick={() => setDuration(d)} style={{ flex: 1, padding: isMobile ? '12px 6px' : 16, borderRadius: 14, border: '2px solid', background: duration === d ? '#FCEBE0' : '#FAF6EF', borderColor: duration === d ? '#F4B08C' : 'transparent', cursor: 'pointer', fontWeight: 700, fontSize: isMobile ? 12 : 14 }}>{d} דק׳</button>
              ))}
            </div>
          </div>
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ marginBottom: 12 }}>סוג פעילות</h4>
            <div style={{ display: 'flex', gap: 10 }}>
              {([
                { id: 'small_group', label: 'קבוצה', icon: '👥' },
                { id: 'individual', label: 'פרטני', icon: '👤' },
                { id: 'circle', label: 'מפגש', icon: '⭕' },
              ] as const).map(t => (
                <button key={t.id} onClick={() => setActivityType(t.id)} style={{ flex: 1, padding: isMobile ? '12px 6px' : 16, borderRadius: 14, border: '2px solid', background: activityType === t.id ? '#FCEBE0' : '#FAF6EF', borderColor: activityType === t.id ? '#F4B08C' : 'transparent', cursor: 'pointer', fontWeight: 700 }}>
                  <div style={{ fontSize: isMobile ? 18 : 22 }}>{t.icon}</div>
                  <div style={{ fontSize: isMobile ? 11 : 12 }}>{t.label}</div>
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setStage(1)} style={{ flex: 1, padding: 16, background: '#FFF', border: '1px solid #EFE7DA', borderRadius: 14, cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit' }}>חזרה</button>
            <button onClick={() => setStage(3)} style={{ flex: 2, padding: 16, background: '#3D352C', color: '#FFF', borderRadius: 14, border: 'none', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: 16 }}>
              המשך לתחום
            </button>
          </div>
        </Card>
      )}

      {stage === 3 && (
        <Card style={{ padding: isMobile ? 18 : 24 }}>
          <div style={{ marginBottom: 16 }}>
            <h4 style={{ marginBottom: 6 }}>באיזה תחום למקד?</h4>
            <div style={{ color: '#7A6651', fontSize: 13 }}>הפעילות תבנה ממוקדת בתחום שתבחרי, ותישמר אליו בבנק.</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10, marginBottom: 24 }}>
            {domains.map(d => {
              const active = pickedDomainSlug === d.id;
              return (
                <button key={d.id} onClick={() => { setPickedDomainSlug(d.id); setPickedSkillName('any'); }} style={{
                  padding: 14, borderRadius: 14, border: '2px solid',
                  background: active ? d.bg : '#FAF6EF',
                  borderColor: active ? d.color : 'transparent',
                  cursor: 'pointer', fontFamily: 'inherit', textAlign: 'right',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <span style={{ fontSize: 22 }}>{d.icon}</span>
                  <span style={{ fontWeight: 700, color: active ? d.color : '#3D352C', fontSize: 14 }}>{d.name}</span>
                </button>
              );
            })}
            <button onClick={() => { setPickedDomainSlug('any'); setPickedSkillName('any'); }} style={{
              padding: 14, borderRadius: 14, border: '2px solid',
              background: pickedDomainSlug === 'any' ? '#FCEBE0' : '#FAF6EF',
              borderColor: pickedDomainSlug === 'any' ? '#A85D3D' : 'transparent',
              cursor: 'pointer', fontFamily: 'inherit', textAlign: 'right',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 22 }}>✨</span>
              <span style={{ fontWeight: 700, color: '#3D352C', fontSize: 14 }}>כל התחומים</span>
            </button>
          </div>

          {pickedDomainSlug !== 'any' && (() => {
            const pickedDomain = domains.find(d => d.id === pickedDomainSlug);
            const selectedAges = [...new Set(selectedKids.map(k => k.age))];
            const maxAge = selectedAges.length > 0 ? Math.max(...selectedAges) : 4;
            const relevantSkills = pickedDomain
              ? [...new Set(pickedDomain.skills[maxAge] || [])]
              : [];

            if (relevantSkills.length > 0) {
              return (
                <div style={{ marginBottom: 24 }}>
                  <h4 style={{ marginBottom: 6 }}>באיזו מיומנות להתמקד? <span style={{ color: '#9B8E7E', fontWeight: 500, fontSize: 13 }}>(לא חובה)</span></h4>
                  <div style={{ color: '#7A6651', fontSize: 13, marginBottom: 10 }}>
                    המיומנויות כאן הותאמו לגיל הבוגר בקבוצה (גיל {maxAge}).
                  </div>
                  <select
                    value={pickedSkillName}
                    onChange={e => setPickedSkillName(e.target.value)}
                    style={{
                      width: '100%', padding: 12, borderRadius: 12,
                      border: '1px solid #EFE7DA', background: '#FFF',
                      fontFamily: 'inherit', fontSize: 14, color: '#3D352C',
                      outline: 'none', cursor: 'pointer',
                    }}
                  >
                    <option value="any">-- בחרי מיומנות ספציפית --</option>
                    {relevantSkills.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              );
            }
            return null;
          })()}

          <div style={{ marginBottom: 24 }}>
            <h4 style={{ marginBottom: 6 }}>הוראות נוספות ל-AI <span style={{ color: '#9B8E7E', fontWeight: 500, fontSize: 13 }}>(לא חובה)</span></h4>
            <div style={{ color: '#7A6651', fontSize: 13, marginBottom: 10 }}>
              לדוגמה: "להתמקד בסיפור על חיות", "להוסיף תנועה בין השלבים", "להימנע ממספריים"…
            </div>
            <textarea
              value={customInstructions}
              onChange={e => setCustomInstructions(e.target.value)}
              placeholder="כתבי כאן הנחיה חופשית לפעילות…"
              maxLength={600}
              rows={3}
              dir="rtl"
              style={{
                width: '100%', padding: 12, borderRadius: 12,
                border: '1px solid #EFE7DA', background: '#FAF6EF',
                fontFamily: 'inherit', fontSize: 14, color: '#3D352C',
                outline: 'none', resize: 'vertical', boxSizing: 'border-box',
                lineHeight: 1.5,
              }}
            />
            <div style={{ marginTop: 4, fontSize: 11, color: '#9B8E7E', textAlign: 'left' }}>
              {customInstructions.length}/600
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h4 style={{ marginBottom: 8 }}>סוג פעילות AI</h4>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => setAiMode('regular')}
                style={{
                  flex: 1, padding: '12px 10px', borderRadius: 12,
                  border: aiMode === 'regular' ? '2px solid #A85D3D' : '2px solid #EFE7DA',
                  background: aiMode === 'regular' ? '#FCEBE0' : '#FAF6EF',
                  color: aiMode === 'regular' ? '#A85D3D' : '#5C4F42',
                  fontFamily: 'inherit', fontWeight: 700, fontSize: 13, cursor: 'pointer',
                }}
              >
                ⚡ פעילות רגילה
              </button>
              <button
                type="button"
                onClick={() => setAiMode('mapping')}
                style={{
                  flex: 1, padding: '12px 10px', borderRadius: 12,
                  border: aiMode === 'mapping' ? '2px solid #2D7A6B' : '2px solid #EFE7DA',
                  background: aiMode === 'mapping' ? '#E0F2EF' : '#FAF6EF',
                  color: aiMode === 'mapping' ? '#2D7A6B' : '#5C4F42',
                  fontFamily: 'inherit', fontWeight: 700, fontSize: 13, cursor: 'pointer',
                }}
              >
                📊 משימת מיפוי
              </button>
            </div>
            {aiMode === 'mapping' && (
              <div style={{ marginTop: 10 }}>
                <input
                  value={mappingSkillInput}
                  onChange={e => setMappingSkillInput(e.target.value)}
                  placeholder='מיומנות מוערכת, למשל: "ספירה עד 10", "זיהוי צורות"'
                  style={{
                    width: '100%', padding: 12, borderRadius: 12,
                    border: '1px solid #EFE7DA', background: '#FAF6EF',
                    fontFamily: 'inherit', fontSize: 14, color: '#3D352C',
                    outline: 'none', boxSizing: 'border-box',
                  }}
                />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setStage(2)} style={{ flex: 1, padding: 16, background: '#FFF', border: '1px solid #EFE7DA', borderRadius: 14, cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit' }}>חזרה</button>
            <button onClick={() => submit()} style={{ flex: 2, padding: 16, background: '#3D352C', color: '#FFF', borderRadius: 14, border: 'none', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Icon name="sparkle" size={16} color="#FFF" />
              {aiMode === 'mapping' ? 'צרי משימת מיפוי' : 'צרי פעילות חכמה'}
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

// ── Mapping result stage ──────────────────────────────────────────────────────

interface MappingResultStageProps {
  partial: Partial<MappingTaskOutput>;
  selectedKids: Child[];
  domainSlug: string;
  kindergartenId: string | null;
  isMobile: boolean;
  streaming: boolean;
  onRegenerate?: () => void;
  onSavedToast: (msg: string) => void;
}

function MappingResultStage({ partial, selectedKids, domainSlug, kindergartenId, isMobile, streaming, onRegenerate, onSavedToast }: MappingResultStageProps) {
  const createTask = useMutation(api.tasks.create);
  const [saving, setSaving] = useState<SaveState>('idle');

  const canSave = !!partial.title && !streaming && domainSlug !== 'any' && !!kindergartenId;

  const save = async (visibility: 'kg' | 'public') => {
    if (!canSave || !partial.title) return;
    setSaving('saving');
    try {
      const tags = ['ai-generated', 'mapping', ...(visibility === 'public' ? ['public'] : [])];
      const result = await createTask({
        kindergartenId: kindergartenId as Id<'kindergartens'>,
        title: partial.title,
        domainSlug,
        level: 2,
        age: maxKidAge(selectedKids),
        duration: 20,
        type: 'individual',
        physical: false,
        materials: partial.materials ?? [],
        description: partial.teacherGuidance ?? '',
        tags,
        visibility,
        taskMode: 'mapping',
        mappingSkill: partial.mappingSkill,
        mappingStageCount: partial.stages?.length ?? 5,
        mappingStages: (partial.stages ?? []) as any,
      });
      const refunded =
        typeof result === 'object' && result && 'creditRefunded' in result
          ? Boolean((result as any).creditRefunded)
          : false;
      setSaving('saved');
      onSavedToast(
        visibility === 'public'
          ? refunded ? 'משימת המיפוי פורסמה 🌍 +1 קרדיט' : 'משימת המיפוי פורסמה 🌍'
          : 'משימת המיפוי נשמרה לבנק 📊',
      );
    } catch {
      setSaving('error');
    }
  };

  return (
    <Card style={{ padding: isMobile ? 20 : 32 }}>
      {partial.title && (
        <h2 style={{ margin: '0 0 20px', fontSize: isMobile ? 20 : 24, fontWeight: 800, color: '#3D352C' }}>
          {partial.title}
        </h2>
      )}

      <MappingTaskResultCard result={partial as MappingTaskOutput} />

      {!streaming && canSave && saving !== 'saved' && (
        <div style={{ marginTop: 24, display: 'flex', gap: 10 }}>
          <button
            onClick={() => save('kg')}
            disabled={saving === 'saving'}
            style={{
              flex: 1, padding: 14, borderRadius: 12,
              background: '#3D352C', color: '#FFF',
              border: 'none', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            {saving === 'saving' ? 'שומרת…' : '📚 שמרי לבנק'}
          </button>
          <button
            onClick={() => save('public')}
            disabled={saving === 'saving'}
            style={{
              flex: 1, padding: 14, borderRadius: 12,
              background: '#5BA987', color: '#FFF',
              border: 'none', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            🌍 פרסמי לכולן
          </button>
        </div>
      )}

      {saving === 'saved' && (
        <div style={{ marginTop: 16, padding: 12, borderRadius: 12, background: '#E0F0E5', color: '#3D5947', fontSize: 14, fontWeight: 600 }}>
          משימת המיפוי נשמרה ✓
        </div>
      )}

      {saving === 'error' && (
        <div style={{ marginTop: 16, padding: 12, borderRadius: 12, background: '#FBE0DC', color: '#9B3B22', fontSize: 14 }}>
          שמירה נכשלה — נסי שוב
        </div>
      )}

      {onRegenerate && (
        <button
          onClick={onRegenerate}
          style={{ marginTop: 12, background: 'none', border: 'none', color: '#7A6651', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, textDecoration: 'underline' }}
        >
          ↺ צרי מיפוי חדש
        </button>
      )}
    </Card>
  );
}

// ── Regular activity result stage ─────────────────────────────────────────────

interface ResultStageProps {
  partial: Partial<ActivityOutput>;
  selectedKids: Child[];
  duration: number;
  groupMode: GroupMode;
  domainSlug: string;
  domains: Domain[];
  kindergartenId: string | null;
  isMobile: boolean;
  streaming: boolean;
  onStart: () => void;
  onRegenerate?: () => void;
  onAdvancedRegenerate?: () => void;
  onRefine?: (extra: string) => void;
  onSavedToast: (msg: string) => void;
}

function ResultStage({ partial, selectedKids, duration, groupMode, domainSlug, domains, kindergartenId, isMobile, streaming, onStart, onRegenerate, onAdvancedRegenerate, onRefine, onSavedToast }: ResultStageProps) {
  const [tuneOpen, setTuneOpen] = useState(false);
  const [tuneText, setTuneText] = useState('');
  const [showAdvancedModal, setShowAdvancedModal] = useState(false);
  const adaptationByName = new Map(
    (partial.adaptations ?? []).map(a => [a.childName, a.note]),
  );
  const categoryLabel = partial.category ? CATEGORY_LABEL_HE[partial.category] : null;
  const groupLabel = GROUP_MODE_LABEL_HE[groupMode];

  const createTask = useMutation(api.tasks.create);
  const [saving, setSaving] = useState<SaveState>('idle');
  const [savedAs, setSavedAs] = useState<'kg' | 'public' | null>(null);

  const canSave = !!partial.title && !streaming && domainSlug !== 'any' && !!kindergartenId;
  const pickedDomain = domains.find(d => d.id === domainSlug);

  const save = async (visibility: 'kg' | 'public') => {
    if (!canSave || !partial.title) return;
    setSaving('saving');
    try {
      const tags = [
        'ai-generated',
        ...(partial.topic ? [partial.topic] : []),
        ...(visibility === 'public' ? ['public'] : []),
      ];
      const result = await createTask({
        kindergartenId: kindergartenId as Id<'kindergartens'>,
        title: partial.title,
        domainSlug,
        subdomain: partial.topic,
        level: difficultyToLevel(partial.difficulty ?? 'בינוני'),
        age: maxKidAge(selectedKids),
        duration: partial.durationMinutes ?? duration,
        type: groupModeToType(groupMode),
        physical: true,
        materials: partial.materials ?? [],
        description: buildDescription(partial),
        tags,
        visibility,
      });
      const refunded =
        typeof result === 'object' && result && 'creditRefunded' in result
          ? Boolean((result as { creditRefunded?: boolean }).creditRefunded)
          : false;
      setSaving('saved');
      setSavedAs(visibility);
      onSavedToast(
        visibility === 'public'
          ? refunded
            ? 'המשימה פורסמה לכל הגננות 🌍 +1 קרדיט'
            : 'המשימה פורסמה לכל הגננות 🌍'
          : 'הפעילות נשמרה לבנק 🎉',
      );
    } catch {
      setSaving('error');
    }
  };

  const handlePrint = () => window.print();

  return (
    <Card style={{ padding: isMobile ? 20 : 32 }} className="gan-print-area">
      <div className="gan-no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#A85D3D', fontWeight: 700 }}>
          <Icon name="sparkle" size={14} color="#A85D3D" />
          {streaming ? 'מייצרת…' : 'נוצרה ע״י AI'}
        </div>
        {!streaming && partial.title && (
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={handlePrint} title="הדפיסי" style={iconBtnStyle}>
              🖨
            </button>
            <button onClick={handlePrint} title="ייצאי כ-PDF (Save as PDF בדיאלוג ההדפסה)" style={{ ...iconBtnStyle, gap: 4, width: 'auto', padding: '0 10px', fontSize: 12, fontWeight: 700, color: '#3D352C' }}>
              <Icon name="download" size={14} color="#3D352C" /> PDF
            </button>
            {onRegenerate && (
              <button onClick={onRegenerate} title="צרי שוב" style={iconBtnStyle}>
                <Icon name="history" size={16} color="#3D352C" />
              </button>
            )}
            {onAdvancedRegenerate && (
              <button 
                onClick={() => setShowAdvancedModal(true)}
                title="נסה שוב עם מודל יותר מתקדם" 
                style={{ ...iconBtnStyle, width: 'auto', padding: '0 10px', fontSize: 12, fontWeight: 700, color: '#A85D3D', borderColor: '#A85D3D', background: '#FAF6EF' }}
              >
                ✨ נסי שוב עם מודל מתקדם
              </button>
            )}
          </div>
        )}
      </div>

      <Modal 
        isOpen={showAdvancedModal} 
        onClose={() => setShowAdvancedModal(false)}
        title="מעבר למודל מתקדם"
        footer={
          <>
            <button onClick={() => setShowAdvancedModal(false)} style={{ padding: '10px 16px', background: '#FFF', border: '1px solid #EFE7DA', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit' }}>
              ביטול
            </button>
            <button onClick={() => { setShowAdvancedModal(false); onAdvancedRegenerate?.(); }} style={{ padding: '10px 16px', background: '#A85D3D', color: '#FFF', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit' }}>
              המשך למודל מתקדם
            </button>
          </>
        }
      >
        <div style={{ color: '#5C4F42', fontSize: 15, lineHeight: 1.6 }}>
          שימי לב: המודל הזה מתקדם יותר (GPT-4o במקום GPT-4o-mini), ולכן הוא ייקח לך יותר טוקנים לשימוש יומי ויגמור לך את הטוקנים יותר מהר.
          <br /><br />
          האם את רוצה להמשיך?
        </div>
      </Modal>

      <h2 style={{ fontSize: isMobile ? 24 : 28, fontWeight: 800, margin: '4px 0 8px', minHeight: 32 }}>
        {partial.title || <Skeleton width="60%" />}
      </h2>

      <div style={{ display: 'flex', gap: 14, fontSize: 13, color: '#7A6651', marginBottom: 20, flexWrap: 'wrap' }}>
        <span>⏱ {partial.durationMinutes ?? duration} דקות</span>
        {categoryLabel && (<><span>·</span><span>{categoryLabel}</span></>)}
        {groupLabel && (<><span>·</span><span>{groupLabel}</span></>)}
        <span>·</span>
        <span>{selectedKids.length} ילדים</span>
      </div>

      {partial.educationalValue ? (
        <div style={{ padding: 14, background: '#FCEBE0', borderRadius: 12, marginBottom: 22, color: '#A85D3D', fontSize: 13, lineHeight: 1.5 }}>
          <strong>למה זה מתאים: </strong>{partial.educationalValue}
        </div>
      ) : (
        <div style={{ padding: 14, background: '#FCEBE0', borderRadius: 12, marginBottom: 22 }}>
          <Skeleton width="80%" />
        </div>
      )}

      <div style={{ marginBottom: 24 }}>
        <h4 style={{ marginBottom: 10, fontSize: 16 }}>הוראות</h4>
        {partial.steps && partial.steps.length > 0 ? (
          <ol style={{ paddingRight: 20, lineHeight: 1.8, fontSize: 15, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {partial.steps.map((s, i) => (
              <li key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                  <strong style={{ fontWeight: 700 }}>{s.title}</strong>
                  {typeof s.durationMinutes === 'number' && (
                    <span style={{ fontSize: 11, color: '#9B8E7E', fontWeight: 600 }}>{s.durationMinutes} ד׳</span>
                  )}
                </div>
                <div style={{ fontSize: 14, color: '#5C4F42' }}>{s.description}</div>
              </li>
            ))}
          </ol>
        ) : <Skeleton lines={3} />}
      </div>

      <div style={{ marginBottom: 24 }}>
        <h4 style={{ marginBottom: 10, fontSize: 16 }}>התאמות אישיות</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {selectedKids.map(k => {
            const note = adaptationByName.get(k.name);
            return (
              <div key={k.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: '#FAF6EF', borderRadius: 12 }}>
                <Avatar child={k} size={32} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{k.name}</div>
                  <div style={{ fontSize: 12, color: note ? '#7A6651' : '#B8B0A8' }}>
                    {note ?? (streaming ? 'מתאימה ל-' + k.name + '…' : 'התאמה רגילה לפי הקצב הקבוצתי')}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {partial.materials && partial.materials.length > 0 && (
        <Section title="חומרים">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {partial.materials.map((m, i) => (
              <span key={i} style={{ background: '#EFE7DA', color: '#5C4F42', borderRadius: 999, padding: '4px 10px', fontSize: 12, fontWeight: 600 }}>{m}</span>
            ))}
          </div>
        </Section>
      )}

      {partial.variations && partial.variations.length > 0 && (
        <Section title="וריאציות">
          <BulletList items={partial.variations} />
        </Section>
      )}

      {partial.safetyNotes && partial.safetyNotes.length > 0 && (
        <Section title="בטיחות">
          <BulletList items={partial.safetyNotes} />
        </Section>
      )}

      {partial.cleanup && partial.cleanup.length > 0 && (
        <Section title="סיום וניקיון">
          <BulletList items={partial.cleanup} />
        </Section>
      )}

      {onRefine && (
        <div className="gan-no-print" style={{ marginTop: 18, padding: 14, background: '#FAF6EF', borderRadius: 14, border: '1px dashed #E6DCC9' }}>
          <button
            onClick={() => setTuneOpen(o => !o)}
            disabled={streaming}
            style={{
              background: 'none', border: 'none', cursor: streaming ? 'not-allowed' : 'pointer',
              padding: 0, fontFamily: 'inherit', fontSize: 14, fontWeight: 700,
              color: '#A85D3D', display: 'inline-flex', alignItems: 'center', gap: 8, width: '100%',
            }}
          >
            <Icon name="edit" size={16} color="#A85D3D" />
            <span style={{ flex: 1, textAlign: 'right' }}>כווני את הפעילות עם הוראות נוספות</span>
            <span style={{ fontSize: 12, color: '#9B8E7E' }}>{tuneOpen ? '−' : '+'}</span>
          </button>

          {tuneOpen && (
            <div style={{ marginTop: 12 }}>
              <div style={{ color: '#7A6651', fontSize: 12, marginBottom: 8 }}>
                לדוגמה: "להחליף את שלב 3 לפעילות שקטה יותר", "להוסיף שיר פתיחה", "לקצר ל-5 דקות"…
              </div>
              <textarea
                value={tuneText}
                onChange={e => setTuneText(e.target.value)}
                placeholder="מה לשנות בפעילות?"
                rows={3}
                maxLength={400}
                dir="rtl"
                disabled={streaming}
                style={{
                  width: '100%', padding: 12, borderRadius: 12,
                  border: '1px solid #EFE7DA', background: '#FFFFFF',
                  fontFamily: 'inherit', fontSize: 14, color: '#3D352C',
                  outline: 'none', resize: 'vertical', boxSizing: 'border-box', lineHeight: 1.5,
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, gap: 8 }}>
                <span style={{ fontSize: 11, color: '#9B8E7E' }}>{tuneText.length}/400</span>
                <button
                  onClick={() => {
                    if (!tuneText.trim() || streaming) return;
                    onRefine(tuneText.trim());
                    setTuneText('');
                    setTuneOpen(false);
                  }}
                  disabled={streaming || !tuneText.trim()}
                  style={{
                    background: streaming || !tuneText.trim() ? '#C9BBA6' : '#A85D3D',
                    color: '#FFF', border: 'none', borderRadius: 10,
                    padding: '8px 16px', cursor: streaming || !tuneText.trim() ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit', fontSize: 13, fontWeight: 700,
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                  }}
                >
                  <Icon name="sparkle" size={14} color="#FFF" />
                  צרי שוב עם השינויים
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="gan-no-print" style={{ display: 'flex', gap: 10, marginTop: 14, flexDirection: isMobile ? 'column' : 'row' }}>
        <button
          onClick={() => save('kg')}
          disabled={!canSave || saving === 'saving' || saving === 'saved'}
          style={{
            flex: 1, padding: 16,
            background: canSave && savedAs !== 'kg' ? '#FFF' : '#FAF6EF',
            color: canSave ? '#3D352C' : '#9B8E7E',
            border: '2px solid', borderColor: canSave ? (pickedDomain?.color ?? '#A85D3D') : '#E6DCC9',
            borderRadius: 14, fontWeight: 800,
            cursor: canSave && saving !== 'saved' ? 'pointer' : 'not-allowed',
            fontSize: 15, fontFamily: 'inherit',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          {savedAs === 'kg' ? <>נשמר <Icon name="check" size={16} color="#5BA987" /></>
            : saving === 'saving' && savedAs === null ? 'שומרת…'
            : saving === 'error' ? 'שגיאה — נסי שוב'
            : <>שמרי לבנק המשימות{pickedDomain ? ` · ${pickedDomain.name}` : ''}</>}
        </button>
        <button
          onClick={onStart}
          disabled={streaming || !partial.title}
          style={{
            flex: 1, padding: 16,
            background: (streaming || !partial.title) ? '#C9BBA6' : '#3D352C',
            color: '#FFF', borderRadius: 14, border: 'none',
            fontWeight: 800, cursor: (streaming || !partial.title) ? 'not-allowed' : 'pointer',
            fontSize: 16, fontFamily: 'inherit',
          }}
        >
          התחילי פעילות
        </button>
      </div>

      {canSave && (
        <button
          onClick={() => save('public')}
          disabled={saving === 'saving' || saving === 'saved'}
          className="gan-no-print"
          style={{
            marginTop: 10,
            width: '100%',
            padding: 14,
            background: savedAs === 'public' ? '#E0F0E5' : 'linear-gradient(135deg, #FFFFFF, #E0F0E5)',
            border: '2px solid #5BA987',
            color: '#3D5947',
            borderRadius: 14,
            fontWeight: 800,
            fontFamily: 'inherit',
            fontSize: 14,
            cursor: saving === 'saving' || saving === 'saved' ? 'not-allowed' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            flexDirection: isMobile ? 'column' : 'row',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            {savedAs === 'public' ? (
              <>נשמר ופורסם <Icon name="check" size={16} color="#5BA987" /></>
            ) : (
              <>🌍 שמור כמשימה פומבית</>
            )}
          </span>
          {savedAs !== 'public' && (
            <span
              style={{
                background: '#FFF',
                border: '1px solid #5BA987',
                borderRadius: 999,
                padding: '2px 10px',
                fontSize: 12,
                fontWeight: 800,
                color: '#3D5947',
              }}
            >
              +1 קרדיט
            </span>
          )}
        </button>
      )}

      {!canSave && partial.title && !streaming && domainSlug === 'any' && (
        <div className="gan-no-print" style={{ marginTop: 8, fontSize: 12, color: '#9B8E7E', textAlign: 'center' }}>
          בחרי תחום ספציפי בשלב הקודם כדי לשמור את הפעילות לבנק.
        </div>
      )}
    </Card>
  );
}

const iconBtnStyle: React.CSSProperties = {
  background: '#FFF', border: '1px solid #E6DCC9', borderRadius: 10,
  width: 32, height: 32, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0,
};

function difficultyToLevel(d: Difficulty): number {
  return d === 'קל' ? 1 : d === 'מאתגר' ? 3 : 2;
}

function groupModeToType(g: GroupMode): 'individual' | 'small_group' | 'circle' {
  if (g === 'individual') return 'individual';
  if (g === 'circle') return 'circle';
  return 'small_group';
}

function maxKidAge(kids: Child[]): number {
  if (!kids.length) return 4;
  return kids.reduce((m, k) => Math.max(m, k.age), 0);
}

function buildDescription(p: Partial<ActivityOutput>): string {
  const lines: string[] = [];
  if (p.educationalValue) lines.push(p.educationalValue);
  if (p.steps && p.steps.length) {
    lines.push('', 'מהלך הפעילות:');
    p.steps.forEach((s, i) => lines.push(`${i + 1}. ${s.title} — ${s.description}`));
  }
  if (p.adaptations && p.adaptations.length) {
    lines.push('', 'התאמות אישיות:');
    p.adaptations.forEach(a => lines.push(`• ${a.childName}: ${a.note}`));
  }
  return lines.join('\n');
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <h4 style={{ marginBottom: 8, fontSize: 14, color: '#7A6651' }}>{title}</h4>
      {children}
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul style={{ margin: 0, paddingRight: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
      {items.map((it, i) => <li key={i} style={{ fontSize: 14, color: '#3D352C', lineHeight: 1.5 }}>{it}</li>)}
    </ul>
  );
}

function Skeleton({ width = '100%', lines = 1 }: { width?: string; lines?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} style={{
          width: i === lines - 1 ? '70%' : width,
          height: 12, borderRadius: 6,
          background: 'linear-gradient(90deg, #EFE7DA, #F7F1E5, #EFE7DA)',
          backgroundSize: '200% 100%', animation: 'gan-shimmer 1.4s linear infinite',
        }} />
      ))}
    </div>
  );
}
