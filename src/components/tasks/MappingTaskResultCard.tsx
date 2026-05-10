import React, { useState } from 'react';
import type { MappingTaskOutput } from '~/ai/schema';

interface Props {
  result: Partial<MappingTaskOutput>;
}

export const MappingTaskResultCard: React.FC<Props> = ({ result }) => {
  const [expandedStage, setExpandedStage] = useState<number | null>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{
          padding: '4px 10px',
          borderRadius: 999,
          background: '#E0F2EF',
          color: '#2D7A6B',
          fontSize: 12,
          fontWeight: 700,
        }}>
          📊 מיפוי
        </span>
        <span style={{ fontSize: 12, color: '#9B8E7E' }}>{result.domainName}{result.stages?.length ? ` · ${result.stages.length} שלבים` : ''}</span>
      </div>

      <div>
        <div style={{ fontSize: 12, color: '#7A6651', fontWeight: 700, marginBottom: 4 }}>מיומנות מוערכת</div>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#3D352C' }}>{result.mappingSkill}</div>
      </div>

      {result.teacherGuidance && (
        <div style={{
          padding: 12,
          borderRadius: 12,
          background: '#F5F0E8',
          border: '1px solid #EFE7DA',
          fontSize: 13,
          color: '#5C4F42',
          lineHeight: 1.6,
        }}>
          <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 12, color: '#7A6651' }}>הנחיות לגננת</div>
          {result.teacherGuidance}
        </div>
      )}

      <div>
        <div style={{ fontSize: 12, color: '#7A6651', fontWeight: 700, marginBottom: 8 }}>שלבי המיפוי</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {(result.stages ?? []).map((stage, i) => {
            const isOpen = expandedStage === i;
            return (
              <div key={stage.id ?? i} style={{
                borderRadius: 12,
                border: '1px solid #EFE7DA',
                overflow: 'hidden',
                background: '#FAFAF8',
              }}>
                <button
                  type="button"
                  onClick={() => setExpandedStage(isOpen ? null : i)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    textAlign: 'right',
                  }}
                >
                  <span style={{
                    minWidth: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#2D7A6B',
                    color: '#FFF',
                    fontSize: 12,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    {stage.order}
                  </span>
                  <span style={{ flex: 1, fontWeight: 700, fontSize: 13, color: '#3D352C' }}>{stage.title}</span>
                  <span style={{ fontSize: 12, color: '#9B8E7E' }}>{isOpen ? '▲' : '▼'}</span>
                </button>

                {isOpen && (
                  <div style={{ padding: '0 14px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 13, color: '#5C4F42', lineHeight: 1.6 }}>{stage.description}</div>
                    {stage.successCriteria && (
                      <div style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: '#E8F5F1',
                        fontSize: 12,
                        color: '#2D5A50',
                        lineHeight: 1.5,
                      }}>
                        <span style={{ fontWeight: 700 }}>קריטריון הצלחה: </span>
                        {stage.successCriteria}
                      </div>
                    )}
                    {stage.exampleObservation && (
                      <div style={{ fontSize: 12, color: '#7A6651', fontStyle: 'italic', lineHeight: 1.5 }}>
                        <span style={{ fontStyle: 'normal', fontWeight: 700 }}>דוגמת תצפית: </span>
                        {stage.exampleObservation}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {(result.successIndicators?.length ?? 0) > 0 && (
        <div>
          <div style={{ fontSize: 12, color: '#7A6651', fontWeight: 700, marginBottom: 6 }}>מדדי הצלחה כוללים</div>
          <ul style={{ margin: 0, paddingRight: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {(result.successIndicators ?? []).map((s, i) => (
              <li key={i} style={{ fontSize: 13, color: '#5C4F42', lineHeight: 1.5 }}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {(result.materials?.length ?? 0) > 0 && (
        <div>
          <div style={{ fontSize: 12, color: '#7A6651', fontWeight: 700, marginBottom: 6 }}>חומרים</div>
          <div style={{ fontSize: 13, color: '#5C4F42' }}>{result.materials.join(', ')}</div>
        </div>
      )}
    </div>
  );
};
