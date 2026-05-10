import React, { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { Icon } from '~/components/ui/Icon';
import { useGanStore } from '~/utils/ganStore';
import { useIsMobile } from '~/utils/hooks';

export const Route = createFileRoute('/quick-map')({
  component: QuickMapScreen,
});

function QuickMapScreen() {
  const { children, domains, mappings, updateRating } = useGanStore();
  const [domainId, setDomainId] = useState("language");
  const [skillIdx, setSkillIdx] = useState(0);
  const [ageFilter, setAgeFilter] = useState(4);
  const isMobile = useIsMobile();

  const domain = domains.find(d => d.id === domainId);
  if (!domain) return <div style={{ padding: 40 }}>טוען…</div>;
  const skills = domain.skills[ageFilter] || [];
  const skill = skills[skillIdx] || skills[0];
  const kids = children.filter(c => c.age === ageFilter);

  return (
    <div style={{ maxWidth: 820, margin: "0 auto" }}>
      <h1 style={{ fontSize: isMobile ? 22 : 26, fontWeight: 800, margin: "0 0 6px" }}>מיפוי מהיר</h1>
      <div style={{ color: "#7A6651", marginBottom: 22, fontSize: 14 }}>סמני מיומנות אחת על קבוצת ילדים בו-זמנית</div>

      <Card style={{ padding: isMobile ? 14 : 18, marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: "#7A6651", fontWeight: 600 }}>גיל:</span>
            {[3, 4, 5].map(a => (
              <button key={a} onClick={() => { setAgeFilter(a); setSkillIdx(0); }} style={{
                padding: "6px 12px", borderRadius: 999,
                background: ageFilter === a ? "#3D352C" : "#FFFFFF",
                color: ageFilter === a ? "#FFF" : "#5C4F42",
                border: "1px solid " + (ageFilter === a ? "#3D352C" : "#EFE7DA"),
                fontFamily: "inherit", fontSize: 12, fontWeight: 600, cursor: "pointer",
              }}>גיל {a}</button>
            ))}
          </div>
          <span style={{ width: 1, height: 22, background: "#EFE7DA", margin: "0 4px" }} className="mobile-hide" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: "#7A6651", fontWeight: 600 }}>תחום:</span>
            <select value={domainId} onChange={e => { setDomainId(e.target.value); setSkillIdx(0); }} style={{
              padding: "6px 12px", borderRadius: 999, border: "1px solid #EFE7DA",
              background: "#FFFFFF", fontFamily: "inherit", fontSize: 12, fontWeight: 600,
              color: "#5C4F42", cursor: "pointer", outline: "none",
            }}>
              {domains.map(d => <option key={d.id} value={d.id}>{d.icon} {d.name}</option>)}
            </select>
          </div>
        </div>

        <div style={{
          padding: 16, borderRadius: 14, background: domain.bg,
          display: "flex", justifyContent: "space-between", alignItems: "center",
          gap: 12
        }}>
          <button disabled={skillIdx === 0} onClick={() => setSkillIdx(i => i - 1)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: skillIdx === 0 ? 0.3 : 1, padding: 4 }}>
            <Icon name="chevron_right" size={isMobile ? 20 : 24} />
          </button>
          <div style={{ textAlign: "center", flex: 1 }}>
            <div style={{ fontSize: 10, color: "#7A6651", fontWeight: 600 }}>מיומנות {skillIdx + 1}/{skills.length}</div>
            <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 800, marginTop: 4 }}>{skill}</div>
          </div>
          <button disabled={skillIdx >= skills.length - 1} onClick={() => setSkillIdx(i => i + 1)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: skillIdx >= skills.length - 1 ? 0.3 : 1, padding: 4 }}>
            <Icon name="chevron_left" size={isMobile ? 20 : 24} />
          </button>
        </div>
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {kids.map(child => {
          const r = mappings[child.id]?.[domainId]?.[skill] as number | undefined;
          return (
            <Card key={child.id} style={{ padding: 14, display: "flex", flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : "center", gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1 }}>
                <Avatar child={child} size={isMobile ? 36 : 44} />
                <div style={{ flex: 1, fontWeight: 700, fontSize: 15 }}>{child.name}</div>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: isMobile ? 'space-between' : 'flex-end' }}>
                {[1, 2, 3].map(v => {
                  const active = r === v;
                  const colors = { 1: "#D96B5C", 2: "#E8A845", 3: "#5BA987" };
                  const labels = { 1: "קושי", 2: "בתהליך", 3: "נרכש" };
                  return (
                    <button key={v} onClick={() => updateRating(child.id, domainId, skill, v as any)} style={{
                      flex: isMobile ? 1 : 'none',
                      padding: "8px 10px", borderRadius: 12,
                      background: active ? colors[v as keyof typeof colors] : "#FAF6EF",
                      color: active ? "#FFF" : "#7A6651",
                      border: `2px solid ${active ? colors[v as keyof typeof colors] : "transparent"}`,
                      fontFamily: "inherit", fontSize: 11, fontWeight: 700,
                      cursor: "pointer", minWidth: isMobile ? 0 : 70,
                      transition: 'all 0.2s'
                    }}>{labels[v as keyof typeof labels]}</button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
