import React, { useState } from 'react';
import { Card } from '~/components/ui/Card';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import type { ActivityOutput } from '~/ai/schema';

type Partial<T> = { [K in keyof T]?: T[K] };

interface Props {
  value: Partial<ActivityOutput>;
  streaming?: boolean;
  onRegenerate?: () => void;
}

export function ActivityResult({ value, streaming, onRegenerate }: Props) {
  const [copied, setCopied] = useState(false);

  const settingHe = value.setting
    ? value.setting === 'indoor' ? 'בכיתה' : 'בחצר'
    : null;

  const copy = async () => {
    const text = formatPlainText(value);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* ignore */ }
  };

  return (
    <Card style={{ padding: 24, background: 'linear-gradient(135deg, #FFFFFF, #FCEBE0)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 11, color: '#A85D3D', fontWeight: 700, marginBottom: 8 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Icon name="sparkle" size={14} color="#A85D3D" />
          {streaming ? 'מייצרת…' : 'נוצרה ע״י AI'}
        </span>
        {!streaming && (
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={copy} title="העתקי" style={iconBtn}>
              {copied ? <Icon name="check" size={16} color="#3D352C" /> : <Icon name="note" size={16} color="#3D352C" />}
            </button>
            {onRegenerate && (
              <button onClick={onRegenerate} title="צרי שוב" style={iconBtn}>
                <Icon name="history" size={16} color="#3D352C" />
              </button>
            )}
          </div>
        )}
      </div>

      <h2 style={{ fontSize: 24, margin: '4px 0 14px', fontWeight: 800, color: '#2E2820', minHeight: 32 }}>
        {value.title || <Skeleton width="60%" />}
      </h2>

      <div style={{ display: 'flex', gap: 6, marginBottom: 18, flexWrap: 'wrap' }}>
        {value.ageGroup && <Pill bg="#FFFFFF" color="#7A6651" size="sm">גיל {value.ageGroup}</Pill>}
        {typeof value.durationMinutes === 'number' && <Pill bg="#FFFFFF" color="#7A6651" size="sm">⏱ {value.durationMinutes} ד׳</Pill>}
        {typeof value.childrenCount === 'number' && <Pill bg="#FFFFFF" color="#7A6651" size="sm">👧 {value.childrenCount} ילדים</Pill>}
        {settingHe && <Pill bg="#FFFFFF" color="#7A6651" size="sm">{settingHe}</Pill>}
        {value.difficulty && <Pill bg="#FFFFFF" color="#7A6651" size="sm">{value.difficulty}</Pill>}
        {value.topic && <Pill bg="#FFE9D9" color="#A85D3D" size="sm">📚 {value.topic}</Pill>}
      </div>

      <Section title="🎯 מטרות חינוכיות">
        <BulletList items={value.objectives} streaming={streaming} placeholder="טוענת מטרות…" />
      </Section>

      <Section title="🎒 חומרים נדרשים">
        {value.materials && value.materials.length > 0 ? (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {value.materials.map((m, i) => <Pill key={i} bg="#EFE7DA" color="#5C4F42" size="sm">{m}</Pill>)}
          </div>
        ) : <Skeleton width="80%" />}
      </Section>

      <Section title="📋 הכנה מראש">
        <BulletList items={value.preparation} streaming={streaming} />
      </Section>

      <Section title="🚶 מהלך הפעילות">
        {value.steps && value.steps.length > 0 ? (
          <ol style={{ margin: 0, padding: '0 18px 0 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {value.steps.map((s, i) => (
              <li key={i} style={{ fontSize: 15, lineHeight: 1.6, color: '#3D352C' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                  <strong style={{ fontWeight: 700 }}>{s.title}</strong>
                  {typeof s.durationMinutes === 'number' && (
                    <span style={{ fontSize: 11, color: '#9B8E7E', fontWeight: 600 }}>{s.durationMinutes} ד׳</span>
                  )}
                </div>
                <div style={{ fontSize: 14, color: '#5C4F42', marginTop: 2 }}>{s.description}</div>
              </li>
            ))}
          </ol>
        ) : <Skeleton lines={3} />}
      </Section>

      {value.educationalValue && (
        <Section title="💡 ערך חינוכי">
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#3D352C' }}>{value.educationalValue}</p>
        </Section>
      )}

      {value.variations && value.variations.length > 0 && (
        <Section title="🔄 וריאציות">
          <BulletList items={value.variations} streaming={false} />
        </Section>
      )}

      {value.safetyNotes && value.safetyNotes.length > 0 && (
        <Section title="⚠️ בטיחות">
          <BulletList items={value.safetyNotes} streaming={false} />
        </Section>
      )}

      {value.cleanup && value.cleanup.length > 0 && (
        <Section title="🧹 סיום וניקיון">
          <BulletList items={value.cleanup} streaming={false} />
        </Section>
      )}
    </Card>
  );
}

const iconBtn: React.CSSProperties = {
  background: '#FFF', border: '1px solid #E6DCC9', borderRadius: 10,
  width: 30, height: 30, cursor: 'pointer', display: 'inline-flex',
  alignItems: 'center', justifyContent: 'center', padding: 0,
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#7A6651', marginBottom: 8 }}>{title}</div>
      {children}
    </div>
  );
}

function BulletList({ items, streaming, placeholder }: { items?: string[]; streaming?: boolean; placeholder?: string }) {
  if (!items || items.length === 0) {
    return streaming ? <Skeleton lines={2} /> : <div style={{ color: '#9B8E7E', fontSize: 13 }}>{placeholder ?? '—'}</div>;
  }
  return (
    <ul style={{ margin: 0, padding: '0 18px 0 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
      {items.map((it, i) => <li key={i} style={{ fontSize: 14, lineHeight: 1.5, color: '#3D352C' }}>{it}</li>)}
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

function formatPlainText(v: Partial<ActivityOutput>): string {
  const lines: string[] = [];
  if (v.title) lines.push(v.title, '');
  if (v.objectives?.length) {
    lines.push('מטרות:'); v.objectives.forEach(o => lines.push(`• ${o}`)); lines.push('');
  }
  if (v.materials?.length) {
    lines.push('חומרים:'); lines.push(v.materials.join(', ')); lines.push('');
  }
  if (v.preparation?.length) {
    lines.push('הכנה:'); v.preparation.forEach(p => lines.push(`• ${p}`)); lines.push('');
  }
  if (v.steps?.length) {
    lines.push('מהלך הפעילות:');
    v.steps.forEach((s, i) => lines.push(`${i + 1}. ${s.title} — ${s.description}`));
    lines.push('');
  }
  if (v.educationalValue) { lines.push('ערך חינוכי:', v.educationalValue, ''); }
  if (v.variations?.length) { lines.push('וריאציות:'); v.variations.forEach(x => lines.push(`• ${x}`)); lines.push(''); }
  if (v.safetyNotes?.length) { lines.push('בטיחות:'); v.safetyNotes.forEach(x => lines.push(`• ${x}`)); lines.push(''); }
  if (v.cleanup?.length) { lines.push('סיום וניקיון:'); v.cleanup.forEach(x => lines.push(`• ${x}`)); }
  return lines.join('\n');
}
