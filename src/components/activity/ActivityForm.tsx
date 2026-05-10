import React, { useState } from 'react';
import { Card } from '~/components/ui/Card';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import {
  ActivityInput,
  ActivityCategory,
  AgeGroup,
  Difficulty,
  Setting,
  CATEGORY_LABEL_HE,
} from '~/ai/schema';

type Input = ActivityInput;

const AGE_OPTIONS: AgeGroup[] = ['טרום-חובה', 'חובה', 'מעורב'];
const DIFF_OPTIONS: Difficulty[] = ['קל', 'בינוני', 'מאתגר'];
const CATEGORY_OPTIONS: ActivityCategory[] = [
  'any',
  'educational',
  'stations',
  'creative_game',
  'social_emotional',
  'nature',
  'movement',
  'fine_motor',
  'language',
  'math_thinking',
];

interface Props {
  initial?: Partial<Input>;
  disabled?: boolean;
  onSubmit: (input: Input) => void;
}

export function ActivityForm({ initial, disabled, onSubmit }: Props) {
  const [topic, setTopic] = useState(initial?.topic ?? '');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(initial?.ageGroup ?? 'חובה');
  const [childrenCount, setChildrenCount] = useState<number>(initial?.childrenCount ?? 22);
  const [durationMinutes, setDurationMinutes] = useState<number>(initial?.durationMinutes ?? 30);
  const [setting, setSetting] = useState<Setting>(initial?.setting ?? 'indoor');
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? 'בינוני');
  const [category, setCategory] = useState<ActivityCategory>(initial?.category ?? 'any');
  const [materials, setMaterials] = useState<string[]>(initial?.materials ?? []);
  const [materialDraft, setMaterialDraft] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const addMaterial = (raw: string) => {
    const v = raw.trim();
    if (!v) return;
    if (materials.includes(v)) return;
    if (materials.length >= 20) return;
    setMaterials([...materials, v]);
  };

  const handleMaterialKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addMaterial(materialDraft);
      setMaterialDraft('');
    } else if (e.key === 'Backspace' && !materialDraft && materials.length) {
      setMaterials(materials.slice(0, -1));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (materialDraft.trim()) {
      addMaterial(materialDraft);
      setMaterialDraft('');
    }
    const candidate: Input = {
      topic: topic.trim() ? topic.trim() : undefined,
      ageGroup,
      childrenCount,
      durationMinutes,
      setting,
      difficulty,
      category,
      groupMode: 'any',
      materials,
    };
    const parsed = ActivityInput.safeParse(candidate);
    if (!parsed.success) {
      setErrors(parsed.error.issues.map(i => i.message));
      return;
    }
    setErrors([]);
    onSubmit(parsed.data);
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 12, fontWeight: 700, color: '#7A6651', marginBottom: 8, display: 'block',
  };
  const fieldGap: React.CSSProperties = { marginBottom: 16 };
  const inputBase: React.CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 12, border: '1px solid #E6DCC9',
    background: '#FAF6EF', fontFamily: 'inherit', fontSize: 14, color: '#3D352C',
    boxSizing: 'border-box',
  };

  const segButton = (active: boolean): React.CSSProperties => ({
    padding: '8px 14px', borderRadius: 999, border: 'none', cursor: 'pointer',
    fontFamily: 'inherit', fontSize: 13, fontWeight: 600,
    background: active ? '#3D352C' : '#FAF6EF',
    color: active ? '#FFF' : '#5C4F42',
    transition: 'all 0.15s',
  });

  return (
    <Card style={{ padding: 18 }}>
      <form onSubmit={handleSubmit}>
        <div style={fieldGap}>
          <label style={labelStyle}>נושא הפעילות (לא חובה)</label>
          <input
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="השאירי ריק לבחירה אקראית מתאימת לגיל"
            maxLength={120}
            style={inputBase}
            dir="rtl"
          />
        </div>

        <div style={fieldGap}>
          <label style={labelStyle}>שכבת גיל</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {AGE_OPTIONS.map(a => (
              <button type="button" key={a} onClick={() => setAgeGroup(a)} style={segButton(ageGroup === a)}>
                {a}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, ...fieldGap }}>
          <div>
            <label style={labelStyle}>מספר ילדים</label>
            <input
              type="number"
              min={1}
              max={40}
              value={childrenCount}
              onChange={e => setChildrenCount(Number(e.target.value) || 1)}
              style={inputBase}
            />
          </div>
          <div>
            <label style={labelStyle}>משך (דקות)</label>
            <input
              type="number"
              min={5}
              max={120}
              step={5}
              value={durationMinutes}
              onChange={e => setDurationMinutes(Number(e.target.value) || 5)}
              style={inputBase}
            />
          </div>
        </div>

        <div style={fieldGap}>
          <label style={labelStyle}>מיקום</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={() => setSetting('indoor')} style={segButton(setting === 'indoor')}>
              🏠 בכיתה
            </button>
            <button type="button" onClick={() => setSetting('outdoor')} style={segButton(setting === 'outdoor')}>
              🌳 בחצר
            </button>
          </div>
        </div>

        <div style={fieldGap}>
          <label style={labelStyle}>רמת קושי</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {DIFF_OPTIONS.map(d => (
              <button type="button" key={d} onClick={() => setDifficulty(d)} style={segButton(difficulty === d)}>
                {d}
              </button>
            ))}
          </div>
        </div>

        <div style={fieldGap}>
          <label style={labelStyle}>סוג פעילות</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CATEGORY_OPTIONS.map(c => (
              <button type="button" key={c} onClick={() => setCategory(c)} style={{
                ...segButton(category === c),
                fontSize: 12, padding: '6px 12px',
              }}>
                {CATEGORY_LABEL_HE[c]}
              </button>
            ))}
          </div>
        </div>

        <div style={fieldGap}>
          <label style={labelStyle}>חומרים זמינים (Enter / פסיק להוספה)</label>
          <div style={{
            ...inputBase,
            display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', padding: 8,
          }}>
            {materials.map(m => (
              <span key={m} style={{
                background: '#EFE7DA', color: '#5C4F42', borderRadius: 999,
                padding: '4px 10px', fontSize: 12, fontWeight: 600,
                display: 'inline-flex', alignItems: 'center', gap: 4,
              }}>
                {m}
                <button type="button" onClick={() => setMaterials(materials.filter(x => x !== m))} style={{
                  background: 'none', border: 'none', cursor: 'pointer', color: '#7A6651',
                  fontSize: 14, lineHeight: 1, padding: 0,
                }}>×</button>
              </span>
            ))}
            <input
              type="text"
              value={materialDraft}
              onChange={e => setMaterialDraft(e.target.value)}
              onKeyDown={handleMaterialKeyDown}
              placeholder={materials.length ? '' : 'דליים, צבעים, חבל…'}
              style={{
                flex: 1, minWidth: 100, border: 'none', outline: 'none',
                background: 'transparent', fontFamily: 'inherit', fontSize: 13, color: '#3D352C',
              }}
              dir="rtl"
            />
          </div>
        </div>

        {errors.length > 0 && (
          <div style={{
            background: '#FCE6E0', color: '#9B3B22', borderRadius: 12, padding: 10,
            fontSize: 13, marginBottom: 12,
          }}>
            {errors.map((e, i) => <div key={i}>• {e}</div>)}
          </div>
        )}

        <button
          type="submit"
          disabled={disabled}
          style={{
            width: '100%', padding: '14px 20px', borderRadius: 14, border: 'none',
            background: disabled ? '#C9BBA6' : 'linear-gradient(135deg, #A85D3D, #C97E5A)',
            color: '#FFF', fontFamily: 'inherit', fontSize: 15, fontWeight: 700,
            cursor: disabled ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'all 0.15s',
          }}
        >
          <Icon name="sparkle" size={18} color="#FFF" />
          {disabled ? 'מייצר פעילות…' : 'צרי פעילות חכמה'}
        </button>

        <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Pill bg="#FAF6EF" color="#7A6651" size="sm">
            {ageGroup}
          </Pill>
          <Pill bg="#FAF6EF" color="#7A6651" size="sm">
            {childrenCount} ילדים
          </Pill>
          <Pill bg="#FAF6EF" color="#7A6651" size="sm">
            {durationMinutes} ד׳
          </Pill>
          <Pill bg="#FAF6EF" color="#7A6651" size="sm">
            {setting === 'indoor' ? 'בכיתה' : 'בחצר'}
          </Pill>
          <Pill bg="#FAF6EF" color="#7A6651" size="sm">
            {difficulty}
          </Pill>
        </div>
      </form>
    </Card>
  );
}
