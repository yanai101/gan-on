import React from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import { useGanStore } from '~/utils/ganStore';
import { computeDomainSummary, computeChildProgress } from '~/utils/gan-helpers';
import { useIsMobile } from '~/utils/hooks';

export const Route = createFileRoute('/child/$childId')({
  component: ChildProfileScreen,
});

function ChildProfileScreen() {
  const { childId } = Route.useParams();
  const { children, mappings, domains } = useGanStore();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  
  const child = children.find(c => String(c.id) === childId);
  
  if (!child) return <div>הילד לא נמצא</div>;
  
  const mapping = mappings[child.id] || {};
  const progress = computeChildProgress(mapping, child.age, domains);

  return (
    <div>
      <button 
        onClick={() => navigate({ to: '/' })}
        style={{ 
          display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', 
          cursor: 'pointer', color: '#9B8E7E', fontWeight: 600, fontSize: 14, marginBottom: 20, padding: 0
        }}
      >
        <Icon name="arrow_right" size={16} color="#9B8E7E" />
        חזרה לרשימת ילדים
      </button>

      <Card style={{ 
        padding: isMobile ? 16 : 24, 
        marginBottom: 22, 
        display: "flex", 
        flexDirection: isMobile ? "column" : "row",
        alignItems: isMobile ? "flex-start" : "center", 
        gap: 18 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
          <Avatar child={child} size={isMobile ? 64 : 80} />
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: isMobile ? 24 : 28, margin: 0, fontWeight: 800 }}>{child.name}</h1>
            {!isMobile && (
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                <Pill bg="#FCEBE0" color="#A85D3D">גיל {child.age}</Pill>
                <Pill bg="#EFE7DA" color="#7A6651">{progress.mapped}/{progress.total} מיומנויות</Pill>
                {progress.difficulties > 0 && <Pill bg="#FBE0DC" color="#A8453A">{progress.difficulties} קשיים</Pill>}
              </div>
            )}
          </div>
        </div>
        
        {isMobile && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", width: '100%' }}>
            <Pill bg="#FCEBE0" color="#A85D3D">גיל {child.age}</Pill>
            <Pill bg="#EFE7DA" color="#7A6651">{progress.mapped}/{progress.total} מיומנויות</Pill>
            {progress.difficulties > 0 && <Pill bg="#FBE0DC" color="#A8453A">{progress.difficulties} קשיים</Pill>}
          </div>
        )}

        <Link to="/ai-activities" search={{ childId: child.id }} style={{ textDecoration: 'none', width: isMobile ? '100%' : 'auto' }}>
          <button style={{
            background: '#3D352C', color: '#FFF', border: 'none', padding: '12px 20px', 
            borderRadius: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer',
            width: isMobile ? '100%' : 'auto'
          }}>
            <Icon name="sparkle" size={16} color="#FFF" />
            הצעת פעילות AI
          </button>
        </Link>
      </Card>

      <h2 style={{ fontSize: 18, margin: "24px 0 14px", fontWeight: 700 }}>תחומי מיפוי</h2>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {domains.map(d => {
          const sum = computeDomainSummary(mapping, d, child.age);
          const totalSkills = (d.skills[child.age] || []).length;
          const mappedSkills = totalSkills - sum.untapped.length;
          return (
            <Link key={d.id} to="/mapping/$childId/$domainId" params={{ childId: String(child.id), domainId: d.id }} style={{ textDecoration: 'none' }}>
              <Card hover style={{ padding: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 14,
                    background: d.bg, display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 20,
                  }}>{d.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 16, color: '#3D352C' }}>{d.name}</div>
                    <div style={{ fontSize: 12, color: "#9B8E7E", marginTop: 2 }}>{mappedSkills}/{totalSkills} מיומנויות</div>
                  </div>
                  <Icon name="chevron_left" size={18} color="#B8B0A8" />
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
                  {sum.acquired.length > 0 && <Pill size="sm" bg="#E0F0E5" color="#3D7A5C">{sum.acquired.length} 🟢</Pill>}
                  {sum.process.length > 0 && <Pill size="sm" bg="#FBEFD0" color="#A87B25">{sum.process.length} 🟡</Pill>}
                  {sum.difficulty.length > 0 && <Pill size="sm" bg="#FBE0DC" color="#A8453A">{sum.difficulty.length} 🔴</Pill>}
                  {mappedSkills === 0 && <Pill size="sm" bg="#EFE7DA" color="#7A6651">טרם מופה</Pill>}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      <div style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link to="/summary/$childId" params={{ childId: String(child.id) }} style={{ textDecoration: 'none' }}>
          <button style={{
            background: 'none', border: '1px solid #EFE7DA', padding: '10px 18px', 
            borderRadius: 12, color: '#5C4F42', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
          }}>
            <Icon name="chart" size={16} color="#9B8E7E" /> סיכום כולל לילד
          </button>
        </Link>
        <button style={{
          background: 'none', border: '1px solid #EFE7DA', padding: '10px 18px', 
          borderRadius: 12, color: '#5C4F42', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
        }}>
          <Icon name="download" size={16} color="#9B8E7E" /> ייצא דוח
        </button>
      </div>
    </div>
  );
}
