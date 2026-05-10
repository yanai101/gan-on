import React, { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { useGanStore } from '~/utils/ganStore';
import { useIsMobile } from '~/utils/hooks';

export const Route = createFileRoute('/compare')({
  component: CompareScreen,
});

function CompareScreen() {
  const { children, domains, mappings } = useGanStore();
  const [domainId, setDomainId] = useState("language");
  const [age, setAge] = useState(4);
  const [sortOrder, setSortOrder] = useState<"level_desc" | "level_asc" | "name_asc">("level_desc");
  const isMobile = useIsMobile();
  
  const domain = domains.find(d => d.id === domainId);
  if (!domain) return <div style={{ padding: 40 }}>טוען…</div>;
  const skills = domain.skills[age] || [];
  const kids = children.filter(c => c.age === age);

  const sortedKids = [...kids].sort((a, b) => {
    const m1 = mappings[a.id]?.[domainId] || {};
    const m2 = mappings[b.id]?.[domainId] || {};
    const scoreA = skills.reduce((sum, s) => sum + ((m1[s] as number) || 0), 0);
    const scoreB = skills.reduce((sum, s) => sum + ((m2[s] as number) || 0), 0);

    if (sortOrder === "level_desc") return scoreB - scoreA;
    if (sortOrder === "level_asc") return scoreA - scoreB;
    return a.name.localeCompare(b.name, 'he');
  });

  return (
    <div>
      <h1 style={{ fontSize: isMobile ? 24 : 28, fontWeight: 800, margin: "0 0 6px" }}>השוואה בקבוצה</h1>
      <div style={{ color: "#7A6651", marginBottom: 22, fontSize: 14 }}>תצוגת חום של מיומנויות לפי גיל ותחום</div>

      <Card style={{ padding: isMobile ? 12 : 16, marginBottom: 18, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: "#7A6651", fontWeight: 600 }}>גיל:</span>
          {[3, 4, 5].map(a => (
            <button key={a} onClick={() => setAge(a)} style={{
              padding: "6px 12px", borderRadius: 999,
              background: age === a ? "#3D352C" : "#FFFFFF",
              color: age === a ? "#FFF" : "#5C4F42",
              border: "1px solid " + (age === a ? "#3D352C" : "#EFE7DA"),
              fontFamily: "inherit", fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}>גיל {a}</button>
          ))}
        </div>
        <span style={{ width: 1, height: 22, background: "#EFE7DA", margin: "0 4px" }} className="mobile-hide" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: "#7A6651", fontWeight: 600 }}>תחום:</span>
          <select value={domainId} onChange={e => setDomainId(e.target.value)} style={{
            padding: "6px 12px", borderRadius: 999, border: "1px solid #EFE7DA",
            background: "#FFFFFF", fontFamily: "inherit", fontSize: 12, fontWeight: 600,
            color: "#5C4F42", cursor: "pointer", outline: "none",
          }}>
            {domains.map(d => <option key={d.id} value={d.id}>{d.icon} {d.name}</option>)}
          </select>
        </div>
        <span style={{ width: 1, height: 22, background: "#EFE7DA", margin: "0 4px" }} className="mobile-hide" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: "#7A6651", fontWeight: 600 }}>מיון:</span>
          <select value={sortOrder} onChange={e => setSortOrder(e.target.value as any)} style={{
            padding: "6px 12px", borderRadius: 999, border: "1px solid #EFE7DA",
            background: "#FFFFFF", fontFamily: "inherit", fontSize: 12, fontWeight: 600,
            color: "#5C4F42", cursor: "pointer", outline: "none",
          }}>
            <option value="level_desc">רמה (מהגבוה לנמוך)</option>
            <option value="level_asc">רמה (מהנמוך לגבוה)</option>
            <option value="name_asc">שם (א'-ת')</option>
          </select>
        </div>
      </Card>

      <Card style={{ padding: isMobile ? 8 : 18, overflowX: "auto", scrollbarWidth: 'none' }}>
        <table style={{ borderCollapse: "separate", borderSpacing: isMobile ? 4 : 6, width: "100%", minWidth: isMobile ? 400 : 600 }}>
          <thead>
            <tr>
              <th style={{ textAlign: "right", fontSize: 11, color: "#7A6651", fontWeight: 600, padding: isMobile ? "4px 8px" : "8px 12px", position: 'sticky', right: 0, background: '#FFF', zIndex: 1 }}>ילד</th>
              {skills.map(s => (
                <th key={s} style={{
                  fontSize: isMobile ? 9 : 11, color: "#7A6651", fontWeight: 600, padding: "8px 4px",
                  writingMode: "vertical-rl", transform: "rotate(180deg)", height: isMobile ? 80 : 100, textAlign: 'right', verticalAlign: 'bottom'
                }}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedKids.map(c => {
              const m = mappings[c.id]?.[domainId] || {};
              return (
                <tr key={c.id}>
                  <td style={{ padding: "4px 8px", position: 'sticky', right: 0, background: '#FFF', zIndex: 1, borderLeft: isMobile ? '1px solid #FAF6EF' : 'none' }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Avatar child={c} size={isMobile ? 24 : 32} />
                      <span style={{ fontSize: isMobile ? 12 : 13, fontWeight: 600 }}>{c.name}</span>
                    </div>
                  </td>
                  {skills.map(s => {
                    const r = m[s] as number | undefined;
                    const bg = r === 3 ? "#5BA987" : r === 2 ? "#E8A845" : r === 1 ? "#D96B5C" : "#FAF6EF";
                    return (
                      <td key={s} style={{
                        background: bg, width: isMobile ? 30 : 36, height: isMobile ? 30 : 36, borderRadius: 6,
                        textAlign: "center", color: r ? "#FFF" : "#D9CFBE",
                        fontSize: isMobile ? 10 : 12, fontWeight: 700,
                      }}>{r || "—"}</td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
