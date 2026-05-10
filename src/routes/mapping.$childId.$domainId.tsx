import React from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { RatingButton } from '~/components/ui/RatingButton';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import { useGanStore } from '~/utils/ganStore';
import { statusBg, statusColor, statusFromRating, statusLabel } from '~/utils/gan-helpers';
import { useIsMobile } from '~/utils/hooks';
import { Rating } from '~/types';

export const Route = createFileRoute('/mapping/$childId/$domainId')({
  component: MappingScreen,
});

function MappingScreen() {
  const { childId, domainId } = Route.useParams();
  const { children, domains, mappings, updateRating, updateNote, updateSkillNote, setModal } = useGanStore();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  
  const child = children.find(c => String(c.id) === childId);
  const domain = domains.find(d => d.id === domainId);
  
  if (!child || !domain) return <div>הנתונים לא נמצאו</div>;
  
  const skills = domain.skills[child.age] || [];
  const domainMapping = mappings[child.id]?.[domain.id] || {};
  const note = domainMapping.__note || "";
  
  const completedCount = skills.filter(s => domainMapping[s]).length;
  const totalCount = skills.length;
  const progressPercent = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  const handleReset = (skill: string) => {
    setModal({
      title: "איפוס מיומנות",
      content: (
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <div style={{ fontSize: 16, color: '#7A6651', lineHeight: 1.5 }}>
            האם את בטוחה שברצונך לאפס את המיפוי עבור <strong>{skill}</strong>?
            <br />
            הפעולה תמחק את הדירוג הקיים ותחזיר את המיומנות למצב "טרם התחיל".
          </div>
        </div>
      ),
      footer: (
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', width: '100%' }}>
          <button 
            onClick={() => setModal(null)}
            style={{ 
              background: '#F9F7F4', border: 'none', padding: '12px 24px', 
              borderRadius: 14, fontWeight: 700, cursor: 'pointer', color: '#7A6651',
              fontFamily: 'inherit'
            }}
          >
            ביטול
          </button>
          <button 
            onClick={() => {
              updateRating(child.id, domain.id, skill, null as any);
              setModal(null);
            }}
            style={{ 
              background: '#D9534F', border: 'none', padding: '12px 24px', 
              borderRadius: 14, fontWeight: 700, cursor: 'pointer', color: '#FFF',
              fontFamily: 'inherit'
            }}
          >
            כן, אפס מיומנות
          </button>
        </div>
      )
    });
  };

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", paddingBottom: 100 }}>
      <button 
        onClick={() => navigate({ to: '/child/$childId', params: { childId: String(child.id) } })}
        style={{ 
          display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', 
          cursor: 'pointer', color: '#9B8E7E', fontWeight: 600, fontSize: 14, marginBottom: 20, padding: 0
        }}
      >
        <Icon name="arrow_right" size={16} color="#9B8E7E" />
        חזרה לפרופיל
      </button>

      <Card style={{ 
        padding: isMobile ? 16 : 22, 
        marginBottom: 18, 
        display: "flex", 
        alignItems: "center", 
        gap: 16, 
        background: domain.bg 
      }}>
        <Avatar child={child} size={isMobile ? 44 : 56} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: isMobile ? 11 : 13, color: "#7A6651", fontWeight: 600 }}>{domain.icon} {domain.name} · גיל {child.age}</div>
          <h1 style={{ fontSize: isMobile ? 18 : 22, margin: "4px 0 0", fontWeight: 800 }}>מיפוי {child.name}</h1>
        </div>
        <div style={{ textAlign: "center", background: 'rgba(255,255,255,0.4)', padding: '6px 12px', borderRadius: 12 }}>
          <div style={{ fontSize: 10, color: "#7A6651", fontWeight: 600 }}>התקדמות</div>
          <div style={{ fontSize: 16, fontWeight: 800 }}>{completedCount}/{totalCount}</div>
        </div>
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {skills.map(skill => {
          const rating = domainMapping[skill] as Rating | undefined;
          const status = statusFromRating(rating);
          const isRated = !!rating;

          return (
            <Card key={skill} style={{ 
              padding: 18, 
              border: isRated ? '1px solid #EFE7DA' : '1px dashed #DED3C1',
              background: isRated ? '#FFF' : 'rgba(255,255,255,0.5)',
              transition: 'all 0.2s ease'
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, color: isRated ? '#3D352C' : '#9B8E7E' }}>{skill}</div>
                  {isRated ? (
                    <Pill size="sm" bg={statusBg(status)} color={statusColor(status)}>
                      {statusLabel(status)}
                    </Pill>
                  ) : (
                    <Pill size="sm" bg="#F1F1F1" color="#999">טרם התחיל</Pill>
                  )}
                </div>
                
                {isRated && (
                  <button 
                    onClick={() => handleReset(skill)}
                    title="איפוס מיומנות"
                    style={{ 
                      background: '#F9F7F4', border: 'none', cursor: 'pointer', padding: 6, 
                      borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'background 0.2s'
                    }}
                    onMouseOver={e => e.currentTarget.style.background = '#F0EDE9'}
                    onMouseOut={e => e.currentTarget.style.background = '#F9F7F4'}
                  >
                    <Icon name="refresh" size={14} color="#9B8E7E" />
                  </button>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <RatingButton value={1} current={rating} label="לא קיים"
                                onClick={() => updateRating(child.id, domain.id, skill, 1)} />
                <RatingButton value={2} current={rating} label="קיים לעיתים"
                                onClick={() => updateRating(child.id, domain.id, skill, 2)} />
                <RatingButton value={3} current={rating} label="עקבי"
                                onClick={() => updateRating(child.id, domain.id, skill, 3)} />
              </div>

              {isRated && (
                <div style={{ marginTop: 10 }}>
                  <textarea
                    value={domainMapping.__notes?.[skill] || ""}
                    onChange={e => updateSkillNote(child.id, domain.id, skill, e.target.value)}
                    placeholder={`הערה על ${skill}...`}
                    rows={1}
                    style={{
                      width: "100%", padding: "8px 12px", borderRadius: 10,
                      border: "1px solid #EFE7DA", background: "#FAF6EF",
                      fontFamily: "inherit", fontSize: 13, resize: "vertical",
                      outline: "none", boxSizing: "border-box",
                    }}
                  />
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Card style={{ padding: 18, marginTop: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <Icon name="note" size={16} color="#9B8E7E" />
          <span style={{ fontSize: 13, fontWeight: 600, color: "#7A6651" }}>הערה כללית (אופציונלי)</span>
        </div>
        <textarea
          value={note}
          onChange={e => updateNote(child.id, domain.id, e.target.value)}
          placeholder="לדוגמה: ילד שמח, נוטה להתעייף לקראת הסוף…"
          rows={2}
          style={{
            width: "100%", padding: 12, borderRadius: 12,
            border: "1px solid #EFE7DA", background: "#FAF6EF",
            fontFamily: "inherit", fontSize: 14, resize: "vertical",
            outline: "none", boxSizing: "border-box",
          }}
        />
      </Card>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 32, gap: 16 }}>
        <div style={{ flex: 1, height: 8, background: "#EFE7DA", borderRadius: 999, overflow: "hidden" }}>
          <div style={{
            width: `${progressPercent}%`, height: "100%",
            background: "#3D7A5C", transition: "width 400ms ease-in-out",
          }} />
        </div>
        <button onClick={() => {
          navigate({ to: '/child/$childId', params: { childId: String(child.id) } });
        }} style={{
          background: '#3D352C', color: '#FFF', border: 'none', padding: '14px 32px', 
          borderRadius: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12, 
          cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          סיום ושמירה <Icon name="check" size={18} color="#FFF" />
        </button>
      </div>
    </div>
  );
}
