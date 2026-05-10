import React from 'react';
import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import { useGanStore } from '~/utils/ganStore';
import { computeDomainSummary } from '~/utils/gan-helpers';
import { useIsMobile } from '~/utils/hooks';

export const Route = createFileRoute('/summary/$childId')({
  component: SummaryScreen,
});

function SummaryScreen() {
  const { childId } = Route.useParams();
  const { children, mappings, domains } = useGanStore();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  
  const child = children.find(c => String(c.id) === childId);
  if (!child) return <div>הילד לא נמצא</div>;
  
  const mapping = mappings[child.id] || {};

  return (
    <div style={{ maxWidth: 860, margin: "0 auto" }}>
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
        flexDirection: isMobile ? "column" : "row",
        alignItems: isMobile ? "flex-start" : "center", 
        gap: 18,
        background: "linear-gradient(135deg, #FCEBE0, #FBEFD0)" 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
          <Avatar child={child} size={isMobile ? 56 : 68} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, color: "#7A6651", fontWeight: 600 }}>סיכום מיפוי כולל</div>
            <h1 style={{ fontSize: isMobile ? 22 : 26, margin: "4px 0 0", fontWeight: 800 }}>{child.name}, גיל {child.age}</h1>
          </div>
        </div>
        <Link to="/ai-activities" search={{ childId: child.id }} style={{ textDecoration: 'none', width: isMobile ? '100%' : 'auto' }}>
          <button style={{
            background: '#3D352C', color: '#FFF', border: 'none', padding: '10px 18px', 
            borderRadius: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer',
            width: isMobile ? '100%' : 'auto'
          }}>
            <Icon name="sparkle" size={16} color="#FFF" /> פעילות AI
          </button>
        </Link>
      </Card>

      {domains.map(d => {
        const sum = computeDomainSummary(mapping, d, child.age);
        const totalSkills = (d.skills[child.age] || []).length;
        if (totalSkills === 0) return null;
        return (
          <Card key={d.id} style={{ padding: isMobile ? 16 : 22, marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12, background: d.bg,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
              }}>{d.icon}</div>
              <h3 style={{ margin: 0, fontSize: isMobile ? 16 : 18, fontWeight: 700 }}>{d.name}</h3>
              <div style={{ flex: 1 }} />
              <Pill size="sm" bg="#EFE7DA" color="#7A6651">{totalSkills - sum.untapped.length}/{totalSkills}</Pill>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
              <SummaryBucket title="חוזקות" emoji="🟢" color="#3D7A5C" bg="#E0F0E5" items={sum.acquired} />
              <SummaryBucket title="בתהליך" emoji="🟡" color="#A87B25" bg="#FBEFD0" items={sum.process} />
              <SummaryBucket title="קושי" emoji="🔴" color="#A8453A" bg="#FBE0DC" items={sum.difficulty} />
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function SummaryBucket({ title, emoji, color, bg, items }: { title: string, emoji: string, color: string, bg: string, items: string[] }) {
  return (
    <div style={{ background: bg, padding: 14, borderRadius: 14 }}>
      <div style={{ fontWeight: 700, fontSize: 13, color, marginBottom: 8 }}>{emoji} {title} ({items.length})</div>
      {items.length === 0 ? (
        <div style={{ fontSize: 12, color: "#9B8E7E", fontStyle: "italic" }}>אין</div>
      ) : (
        <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
          {items.map(s => <li key={s} style={{ fontSize: 13, color: "#5C4F42" }}>· {s}</li>)}
        </ul>
      )}
    </div>
  );
}
