import React, { useMemo, useState, useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import { useGanStore } from '~/utils/ganStore';
import { useIsMobile } from '~/utils/hooks';
import { Domain, Mapping } from '~/types';

export const Route = createFileRoute('/groups')({
  component: GroupsScreen,
});

function avgRatingInDomain(mapping: Mapping[string], domain: Domain, age: number) {
  const skills = domain.skills[age] || [];
  const m = mapping?.[domain.id] || {};
  let sum = 0, count = 0;
  skills.forEach(s => {
    const val = m[s] as number | undefined;
    if (val) { sum += val; count++; }
  });
  return count > 0 ? { avg: sum / count, mapped: count, total: skills.length } : { avg: 0, mapped: 0, total: skills.length };
}

function levelFromAvg(avg: number, mapped: number) {
  if (mapped === 0) return "unmapped";
  if (avg >= 2.5) return "advanced";
  if (avg >= 1.7) return "intermediate";
  return "beginners";
}

const LEVEL_INFO: Record<string, { label: string; icon: string; color: string; bg: string; border: string }> = {
  beginners:    { label: "מתחילים",   icon: "🌱", color: "#D96B5C", bg: "#FBE0DC", border: "#F2C7C0" },
  intermediate: { label: "בינוניים",  icon: "🌿", color: "#E8A845", bg: "#FBEFD0", border: "#F2DDA8" },
  advanced:     { label: "מתקדמים",   icon: "🌳", color: "#5BA987", bg: "#E0F0E5", border: "#C2DFCC" },
  unmapped:     { label: "טרם מופו",  icon: "❔", color: "#9B8E7E", bg: "#EFE7DA", border: "#D9CFBE" },
};

function GroupsScreen() {
  const { children, domains, mappings, groupConfig, updateGroupAssignment, updateGroupDismissed, updateGroupMaxSize } = useGanStore();
  const [domainId, setDomainId] = useState("language");
  const [skillName, setSkillName] = useState("all");
  const [age, setAge] = useState(4);
  const isMobile = useIsMobile();

  const domain = domains.find(d => d.id === domainId);
  const kids = useMemo(() => children.filter(c => c.age === age), [children, age]);
  
  // Reset skillName when domain or age changes to avoid invalid skill selections
  useEffect(() => {
    setSkillName("all");
  }, [domainId, age]);

  if (!domain) return <div style={{ padding: 40 }}>טוען…</div>;

  const childLevels = useMemo(() => {
    return kids.map(c => {
      const mapping = mappings[c.id] || {};
      const stats = avgRatingInDomain(mapping, domain, age);
      
      let computedLevel = "unmapped";
      let displayValue = "";

      if (skillName === "all") {
        computedLevel = levelFromAvg(stats.avg, stats.mapped);
        displayValue = `ממוצע ${stats.avg.toFixed(1)}`;
      } else {
        const rating = mapping[domainId]?.[skillName] as number | undefined;
        if (rating === 3) { computedLevel = "advanced"; displayValue = "עקבי (3)"; }
        else if (rating === 2) { computedLevel = "intermediate"; displayValue = "קיים לעיתים (2)"; }
        else if (rating === 1) { computedLevel = "beginners"; displayValue = "לא קיים (1)"; }
        else { computedLevel = "unmapped"; displayValue = "טרם מופה"; }
      }

      const key = `${c.id}_${domainId}_${age}_${skillName}`;
      const assignedLevel = groupConfig.assignments[key] || computedLevel;
      return { child: c, stats, computedLevel, assignedLevel, key, displayValue };
    });
  }, [kids, mappings, domain, age, groupConfig.assignments, domainId, skillName]);

  const suggestions = useMemo(() => {
    return childLevels.filter(cl => {
      if (skillName === "all" && cl.stats.mapped < 3) return false;
      if (cl.computedLevel === "unmapped") return false;
      if (cl.assignedLevel === cl.computedLevel) return false;
      if (groupConfig.dismissed[cl.key]) return false;
      const order: Record<string, number> = { beginners: 0, intermediate: 1, advanced: 2, unmapped: -1 };
      if (order[cl.computedLevel] <= order[cl.assignedLevel]) return false;
      return true;
    });
  }, [childLevels, groupConfig.dismissed, skillName]);

  const groups = useMemo(() => {
    const byLevel: Record<string, any[]> = { advanced: [], intermediate: [], beginners: [], unmapped: [] };
    childLevels.forEach(cl => byLevel[cl.assignedLevel].push(cl));
    const result: Record<string, any[][]> = {};
    Object.keys(byLevel).forEach(lvl => {
      const list = byLevel[lvl];
      const subs = [];
      for (let i = 0; i < list.length; i += groupConfig.maxSize) {
        subs.push(list.slice(i, i + groupConfig.maxSize));
      }
      result[lvl] = subs.length > 0 ? subs : [[]];
    });
    return result;
  }, [childLevels, groupConfig.maxSize]);

  return (
    <div>
      <header style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: isMobile ? 24 : 28, fontWeight: 800, margin: "0 0 6px" }}>קבוצות עבודה</h1>
        <div style={{ color: "#7A6651", fontSize: 14 }}>
          חלוקה אוטומטית לקבוצות לפי רמת מיומנויות בתחום נבחר
        </div>
      </header>

      <Card style={{ padding: isMobile ? 14 : 18, marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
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
            <span style={{ fontSize: 13, color: "#7A6651", fontWeight: 600 }}>מיומנות:</span>
            <select value={skillName} onChange={e => setSkillName(e.target.value)} style={{
              padding: "6px 12px", borderRadius: 999, border: "1px solid #EFE7DA",
              background: "#FFFFFF", fontFamily: "inherit", fontSize: 12, fontWeight: 600,
              color: "#5C4F42", cursor: "pointer", outline: "none", maxWidth: 180, textOverflow: 'ellipsis'
            }}>
              <option value="all">כללי (ממוצע)</option>
              {(domain.skills[age] || []).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <span style={{ width: 1, height: 22, background: "#EFE7DA", margin: "0 4px" }} className="mobile-hide" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: "#7A6651", fontWeight: 600 }}>מקס׳:</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#FAF6EF", padding: "4px 8px", borderRadius: 999 }}>
              <button onClick={() => updateGroupMaxSize(Math.max(3, groupConfig.maxSize - 1))} style={{
                width: 22, height: 22, borderRadius: "50%", background: "#FFF",
                border: "1px solid #EFE7DA", cursor: "pointer", fontWeight: 800, color: "#5C4F42",
              }}>−</button>
              <span style={{ fontSize: 13, fontWeight: 800, minWidth: 16, textAlign: "center" }}>{groupConfig.maxSize}</span>
              <button onClick={() => updateGroupMaxSize(Math.min(10, groupConfig.maxSize + 1))} style={{
                width: 22, height: 22, borderRadius: "50%", background: "#FFF",
                border: "1px solid #EFE7DA", cursor: "pointer", fontWeight: 800, color: "#5C4F42",
              }}>+</button>
            </div>
          </div>
        </div>
      </Card>

      {suggestions.length > 0 && (
        <Card style={{ padding: isMobile ? 14 : 18, marginBottom: 18, background: "linear-gradient(135deg, #FCEBE0, #FBEFD0)", border: "1px solid #F4B08C" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <Icon name="sparkle" size={18} color="#A85D3D" />
            <div style={{ fontWeight: 800, fontSize: 15, color: "#A85D3D" }}>{suggestions.length} המלצות למעבר קבוצה</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {suggestions.map(cl => (
              <div key={cl.key} style={{ background: "#FFFFFF", borderRadius: 14, padding: 12, display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "stretch" : "center", gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                  <Avatar child={cl.child} size={isMobile ? 36 : 42} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{cl.child.name}</div>
                    <div style={{ fontSize: 11, color: "#7A6651", marginTop: 2 }}>{cl.displayValue} · מתאים ל{LEVEL_INFO[cl.computedLevel].label}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => updateGroupDismissed(cl.key, true)} style={{ flex: 1, padding: "8px 14px", borderRadius: 12, border: "1px solid #EFE7DA", background: "#FFF", fontSize: 13, cursor: "pointer" }}>השאר</button>
                  <button onClick={() => updateGroupAssignment(cl.key, cl.computedLevel)} style={{ flex: 1, padding: "8px 14px", borderRadius: 12, border: "none", background: "#5BA987", color: "#FFF", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>אשרי מעבר</button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {["advanced", "intermediate", "beginners", "unmapped"].map(lvl => {
          const subs = groups[lvl];
          const totalInLevel = subs.reduce((sum, sub) => sum + sub.length, 0);
          if (totalInLevel === 0) return null;
          const info = LEVEL_INFO[lvl];
          return (
            <Card key={lvl} style={{ padding: 0, overflow: "hidden", border: `2px solid ${info.border}` }}>
              <div style={{ padding: "12px 16px", background: info.bg }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: info.color }}>{info.icon} {info.label}</div>
                <div style={{ fontSize: 11, color: "#7A6651", marginTop: 2 }}>{totalInLevel} ילדים</div>
              </div>
              <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 14 }}>
                {subs.map((sub, idx) => (
                  <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {sub.length > 0 && <div style={{ fontSize: 10, color: "#9B8E7E", fontWeight: 700 }}>תת-קבוצה {idx + 1}</div>}
                    {sub.map((cl: any) => (
                      <div key={cl.child.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 10, background: "#FAF6EF" }}>
                        <Avatar child={cl.child} size={28} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>{cl.child.name}</div>
                          <div style={{ fontSize: 11, color: "#9B8E7E" }}>{cl.displayValue}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
