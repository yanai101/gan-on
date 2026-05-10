import React, { useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import type { Id } from '../../../convex/_generated/dataModel';
import { Icon } from '~/components/ui/Icon';
import { useGanStore } from '~/utils/ganStore';
import { useIsMobile } from '~/utils/hooks';
import type { Task } from '~/types';

type TaskType = 'individual' | 'small_group' | 'circle' | 'transition';
type Visibility = 'kg' | 'public';
type TaskMode = 'regular' | 'mapping';

const STAGE_COUNT_OPTIONS = [3, 4, 5];

const TYPE_OPTIONS: { id: TaskType; label: string }[] = [
  { id: 'individual', label: 'פרטני' },
  { id: 'small_group', label: 'קבוצה' },
  { id: 'circle', label: 'מפגש' },
  { id: 'transition', label: 'מעבר' },
];

const LEVEL_OPTIONS: { id: number; label: string }[] = [
  { id: 1, label: 'קל' },
  { id: 2, label: 'בינוני' },
  { id: 3, label: 'מאתגר' },
];

const AGE_OPTIONS = [3, 4, 5];
const DURATION_QUICK = [5, 10, 15, 30];

interface Props {
  onClose: () => void;
  onSaved?: () => void;
  existing?: Task;
}

export const ManualTaskForm: React.FC<Props> = ({ onClose, onSaved, existing }) => {
  const { domains, kindergartenId, setToast } = useGanStore();
  const createTask = useMutation(api.tasks.create);
  const updateTask = useMutation(api.tasks.update);
  const isMobile = useIsMobile();
  const isEdit = !!existing;
  const twoCol: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
    gap: 10,
  };

  const initialDomainSlug = existing
    ? domains.find((d) => d.name === existing.domain)?.id ?? domains[0]?.id ?? ''
    : domains[0]?.id ?? '';

  const [taskMode, setTaskMode] = useState<TaskMode>(existing?.taskMode ?? 'regular');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [domainSlug, setDomainSlug] = useState<string>(initialDomainSlug);
  const [subdomain, setSubdomain] = useState(existing?.subdomain ?? '');
  const [type, setType] = useState<TaskType>(existing?.type ?? 'small_group');
  const [age, setAge] = useState<number>(existing?.age ?? 4);
  const [level, setLevel] = useState<number>(existing?.level ?? 2);
  const [duration, setDuration] = useState<number>(existing?.duration ?? 10);
  const [materialsText, setMaterialsText] = useState(
    existing?.materials?.join(', ') ?? '',
  );
  const [visibility, setVisibility] = useState<Visibility>(
    existing?.visibility === 'public' ? 'public' : 'kg',
  );
  const [mappingSkill, setMappingSkill] = useState(existing?.mappingSkill ?? '');
  const [mappingStageCount, setMappingStageCount] = useState<number>(existing?.mappingStageCount ?? 5);
  const [saving, setSaving] = useState<'idle' | 'saving' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isMapping = taskMode === 'mapping';

  const titleOk = title.trim().length > 0;
  const descOk = description.trim().length >= 10;
  const domainOk = !!domainSlug;

  const pickedDomain = domains.find((d) => d.id === domainSlug);
  const subdomainSuggestions = React.useMemo(() => {
    if (!pickedDomain) return [] as string[];
    const set = new Set<string>();
    // Prefer the picked age first, then fall back to other ages,
    // so the most relevant suggestions appear at the top.
    const orderedAges = [age, ...AGE_OPTIONS.filter((a) => a !== age)];
    for (const a of orderedAges) {
      for (const s of pickedDomain.skills[a] ?? []) set.add(s);
    }
    return Array.from(set);
  }, [pickedDomain, age]);
  const canSave =
    titleOk && descOk && domainOk && !!kindergartenId && saving !== 'saving';

  const submit = async () => {
    if (!canSave || !kindergartenId) return;
    setSaving('saving');
    setErrorMsg(null);
    try {
      const materials = materialsText
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean);

      // Preserve original tags on edit (e.g. 'ai-generated'), refresh 'public' marker.
      const baseTags = isEdit
        ? (existing?.tags ?? []).filter((t) => t !== 'public')
        : ['manual'];
      const tags = visibility === 'public' ? [...baseTags, 'public'] : baseTags;

      const wasPublic =
        isEdit &&
        existing?.visibility === 'public' &&
        existing?.creditRewarded === true;

      const mappingArgs = isMapping
        ? { taskMode: 'mapping' as const, mappingSkill: mappingSkill.trim() || undefined, mappingStageCount, mappingStages: existing?.mappingStages ?? [] }
        : { taskMode: 'regular' as const };

      const result = isEdit
        ? await updateTask({
            taskId: existing!.id as Id<'tasks'>,
            title: title.trim(),
            domainSlug,
            subdomain: subdomain.trim() || undefined,
            level,
            age,
            duration,
            type: isMapping ? 'individual' : type,
            physical: !isMapping,
            materials,
            description: description.trim(),
            tags,
            visibility,
            ...mappingArgs,
          })
        : await createTask({
            kindergartenId: kindergartenId as Id<'kindergartens'>,
            title: title.trim(),
            domainSlug,
            subdomain: subdomain.trim() || undefined,
            level,
            age,
            duration,
            type: isMapping ? 'individual' : type,
            physical: !isMapping,
            materials,
            description: description.trim(),
            tags,
            visibility,
            ...mappingArgs,
          });

      const refunded =
        typeof result === 'object' && result && 'creditRefunded' in result
          ? Boolean((result as { creditRefunded?: boolean }).creditRefunded)
          : false;
      const charged =
        typeof result === 'object' && result && 'creditCharged' in result
          ? Boolean((result as { creditCharged?: boolean }).creditCharged)
          : false;

      let toast: string;
      if (isEdit) {
        if (refunded) toast = 'המשימה פורסמה 🌍 +1 קרדיט';
        else if (charged) toast = 'המשימה עודכנה — נוכה ‑1 קרדיט (כבר אינה ציבורית)';
        else if (visibility === 'public' && wasPublic) toast = 'המשימה הציבורית עודכנה 🌍';
        else toast = 'המשימה עודכנה ✏️';
      } else if (visibility === 'public') {
        toast = refunded
          ? 'המשימה פורסמה לכל הגננות 🌍 +1 קרדיט'
          : 'המשימה פורסמה לכל הגננות 🌍';
      } else {
        toast = 'המשימה נשמרה לבנק הגן 📚';
      }
      setToast(toast);
      onSaved?.();
      onClose();
    } catch (e) {
      setSaving('error');
      setErrorMsg(e instanceof Error ? e.message : 'שמירה נכשלה');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {!isEdit && (
        <Field label="סוג משימה">
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => setTaskMode('regular')}
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 12,
                border: taskMode === 'regular' ? '2px solid #A85D3D' : '2px solid #EFE7DA',
                background: taskMode === 'regular' ? '#FCEBE0' : '#FAF6EF',
                color: taskMode === 'regular' ? '#A85D3D' : '#5C4F42',
                fontFamily: 'inherit',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              ✏️ פעילות רגילה
            </button>
            <button
              type="button"
              onClick={() => setTaskMode('mapping')}
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 12,
                border: taskMode === 'mapping' ? '2px solid #2D7A6B' : '2px solid #EFE7DA',
                background: taskMode === 'mapping' ? '#E0F2EF' : '#FAF6EF',
                color: taskMode === 'mapping' ? '#2D7A6B' : '#5C4F42',
                fontFamily: 'inherit',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              📊 משימת מיפוי
            </button>
          </div>
          {isMapping && (
            <div style={{ marginTop: 6, padding: 8, borderRadius: 10, background: '#E0F2EF', fontSize: 12, color: '#2D5A50', lineHeight: 1.5 }}>
              משימת מיפוי היא כלי הערכה התפתחותית — שלבים מובנים שמאפשרים לך לזהות את מיקום הילד במיומנות ולעקוב אחר התקדמותו.
            </div>
          )}
        </Field>
      )}

      <Field label="שם המשימה *">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder='למשל: "סיפור משותף עם תמונות"'
          style={inputStyle}
        />
      </Field>

      <Field label="תיאור / מטרה *">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="מהלך הפעילות והמטרות החינוכיות (לפחות 10 תווים)"
          rows={2}
          style={{ ...inputStyle, fontFamily: 'inherit', resize: 'vertical', minHeight: 64 }}
        />
        <Hint ok={descOk} text={`${description.trim().length} תווים`} />
      </Field>

      <Field label="תחום *">
        <ChipRow wrap>
          {domains.map((d) => (
            <Chip
              key={d.id}
              active={domainSlug === d.id}
              activeColor={d.color}
              activeBg={d.bg}
              onClick={() => setDomainSlug(d.id)}
            >
              {d.icon} {d.name}
            </Chip>
          ))}
        </ChipRow>
      </Field>

      {!isMapping && (
        <Field label="תת-תחום (מיומנות, אופציונלי)">
          {subdomainSuggestions.length > 0 ? (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {subdomainSuggestions.map((s) => (
                <Chip
                  key={s}
                  active={subdomain === s}
                  onClick={() =>
                    setSubdomain((prev) => (prev === s ? '' : s))
                  }
                >
                  {s}
                </Chip>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 12, color: '#9B8E7E' }}>בחרי קודם תחום כדי לראות מיומנויות.</div>
          )}
        </Field>
      )}

      {isMapping && (
        <>
          <Field label="מיומנות מוערכת">
            <input
              value={mappingSkill}
              onChange={(e) => setMappingSkill(e.target.value)}
              placeholder='למשל: "זיהוי אותיות", "ספירה עד 10"'
              style={inputStyle}
            />
          </Field>
          <Field label="מספר שלבים">
            <ChipRow>
              {STAGE_COUNT_OPTIONS.map((n) => (
                <Chip key={n} active={mappingStageCount === n} onClick={() => setMappingStageCount(n)}>
                  {n} שלבים
                </Chip>
              ))}
            </ChipRow>
          </Field>
          <Field label="הנחיות לגננת (אופציונלי)">
            <textarea
              value={subdomain}
              onChange={(e) => setSubdomain(e.target.value)}
              placeholder="כיצד לנהל את ההערכה, מה לשים לב אליו"
              rows={2}
              style={{ ...inputStyle, fontFamily: 'inherit', resize: 'vertical', minHeight: 56 }}
            />
          </Field>
        </>
      )}

      <div style={twoCol}>
        {!isMapping && (
        <Field label="סוג">
          <ChipRow wrap>
            {TYPE_OPTIONS.map((t) => (
              <Chip key={t.id} active={type === t.id} onClick={() => setType(t.id)}>
                {t.label}
              </Chip>
            ))}
          </ChipRow>
        </Field>
        )}

        <Field label="רמה">
          <ChipRow>
            {LEVEL_OPTIONS.map((l) => (
              <Chip key={l.id} active={level === l.id} onClick={() => setLevel(l.id)}>
                {l.label}
              </Chip>
            ))}
          </ChipRow>
        </Field>
      </div>

      <div style={twoCol}>
        <Field label="גיל">
          <ChipRow>
            {AGE_OPTIONS.map((a) => (
              <Chip key={a} active={age === a} onClick={() => setAge(a)}>
                {a}
              </Chip>
            ))}
          </ChipRow>
        </Field>

        <Field label="משך (דקות)">
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="number"
              min={1}
              max={120}
              value={duration}
              onChange={(e) => setDuration(Math.max(1, Number(e.target.value) || 0))}
              style={{ ...inputStyle, width: 64, padding: '8px 10px' }}
            />
            <ChipRow>
              {DURATION_QUICK.map((d) => (
                <Chip key={d} active={duration === d} onClick={() => setDuration(d)}>
                  {d}
                </Chip>
              ))}
            </ChipRow>
          </div>
        </Field>
      </div>

      <Field label="חומרים (מופרדים בפסיק, אופציונלי)">
        <input
          value={materialsText}
          onChange={(e) => setMaterialsText(e.target.value)}
          placeholder="ניירות, טושים, חישוקים"
          style={inputStyle}
        />
      </Field>

      <Field label="גלויות">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Chip active={visibility === 'kg'} onClick={() => setVisibility('kg')}>
            🔒 פרטי לגן שלי
          </Chip>
          <Chip
            active={visibility === 'public'}
            activeColor="#5BA987"
            activeBg="#E0F0E5"
            onClick={() => setVisibility('public')}
          >
            🌍 ציבורי לכל הגננות
          </Chip>
        </div>
        {visibility === 'public' && (
          <div
            style={{
              marginTop: 6,
              padding: 8,
              borderRadius: 10,
              background: '#E0F0E5',
              fontSize: 12,
              color: '#3D5947',
              lineHeight: 1.5,
            }}
          >
            ציבורי = מופיע אצל כל הגננות עם השם שלך + <strong>+1 קרדיט</strong>.
          </div>
        )}
      </Field>

      {errorMsg && (
        <div
          style={{
            padding: 10,
            background: '#FBE0DC',
            borderRadius: 10,
            color: '#9B3B22',
            fontSize: 13,
          }}
        >
          {errorMsg}
        </div>
      )}

      <div
        style={{
          position: 'sticky',
          bottom: -14,
          marginInline: -14,
          marginBottom: -14,
          marginTop: 4,
          padding: '10px 14px',
          background: '#FAF6EF',
          borderTop: '1px solid #EFE7DA',
          display: 'flex',
          gap: 10,
          justifyContent: 'flex-end',
        }}
      >
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#7A6651',
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'inherit',
            padding: '10px 14px',
          }}
        >
          ביטול
        </button>
        <button
          onClick={submit}
          disabled={!canSave}
          style={{
            background: canSave ? '#3D352C' : '#D9CFBE',
            color: '#FFF',
            border: 'none',
            padding: '12px 18px',
            borderRadius: 12,
            fontWeight: 800,
            cursor: canSave ? 'pointer' : 'not-allowed',
            fontFamily: 'inherit',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 14,
          }}
        >
          {saving === 'saving' ? (
            'שומרת…'
          ) : (
            <>
              <Icon name="check" size={14} color="#FFF" />
              {isEdit ? 'עדכני' : visibility === 'public' ? 'פרסמי' : 'שמרי'}
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// ---------- inline UI helpers ----------

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: 12,
  borderRadius: 10,
  border: '1px solid #EFE7DA',
  background: '#FAF6EF',
  outline: 'none',
  fontFamily: 'inherit',
  fontSize: 14,
  boxSizing: 'border-box',
  color: '#3D352C',
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontSize: 12, color: '#7A6651', fontWeight: 700 }}>{label}</div>
      {children}
    </div>
  );
}

function ChipRow({ children, wrap }: { children: React.ReactNode; wrap?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 6,
        flexWrap: wrap ? 'wrap' : 'nowrap',
      }}
    >
      {children}
    </div>
  );
}

function Chip({
  children,
  active,
  onClick,
  activeColor = '#A85D3D',
  activeBg = '#FCEBE0',
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  activeColor?: string;
  activeBg?: string;
}) {
  return (
    <button
      onClick={onClick}
      type="button"
      style={{
        padding: '8px 14px',
        borderRadius: 999,
        border: active ? `2px solid ${activeColor}` : '2px solid transparent',
        background: active ? activeBg : '#FAF6EF',
        color: active ? activeColor : '#5C4F42',
        fontFamily: 'inherit',
        fontWeight: 700,
        fontSize: 13,
        cursor: 'pointer',
        transition: 'all 150ms ease',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </button>
  );
}

function Hint({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div
      style={{
        fontSize: 11,
        color: ok ? '#5BA987' : '#9B8E7E',
        fontWeight: 600,
      }}
    >
      {text}
    </div>
  );
}
