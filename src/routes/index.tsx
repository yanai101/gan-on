import React, { useMemo, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import { useGanStore } from '~/utils/ganStore';
import { computeChildProgress } from '~/utils/gan-helpers';
import { useIsMobile } from '~/utils/hooks';

export const Route = createFileRoute('/')({
  component: HomeScreen,
});

function HomeScreen() {
  const { children, mappings, domains, kindergarten } = useGanStore();
  const [filter, setFilter] = useState("all"); 
  const [search, setSearch] = useState("");
  const isMobile = useIsMobile();

  const filtered = children.filter(c => {
    if (filter === "incomplete") {
      const p = computeChildProgress(mappings[c.id], c.age, domains);
      if (p.pct >= 80) return false;
    } else if (filter !== "all" && String(c.age) !== filter) return false;
    if (search && !c.name.includes(search)) return false;
    return true;
  });

  const stats = useMemo(() => {
    let mapped = 0, totalDifficulties = 0, byAge = { 3: 0, 4: 0, 5: 0 };
    children.forEach(c => {
      const p = computeChildProgress(mappings[c.id], c.age, domains);
      if (p.pct >= 80) mapped++;
      totalDifficulties += p.difficulties;
      byAge[c.age as keyof typeof byAge]++;
    });
    return { mapped, totalDifficulties, byAge };
  }, [children, mappings, domains]);

  return (
    <div style={{ 
      height: isMobile ? "auto" : "calc(100vh - 112px)", 
      display: "flex", 
      flexDirection: "column" 
    }}>
      <div style={{ flexShrink: 0 }}>
        <header style={{ marginBottom: isMobile ? 24 : 32 }}>
        <div style={{ fontSize: 14, color: "#9B8E7E", fontWeight: 500 }}>שלום {kindergarten.teacher || 'גננת'} 👋</div>
        <h1 style={{ fontSize: isMobile ? 26 : 32, margin: "6px 0 0", fontWeight: 800, letterSpacing: -0.5 }}>
          הגן שלך, {kindergarten.name || 'בטעינה...'}
        </h1>
        <div style={{ color: "#7A6651", marginTop: 6, fontSize: isMobile ? 14 : 15 }}>
          בחרי ילד למיפוי או המשיכי תהליך שהתחלת
        </div>
      </header>

      {/* stats row */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)", 
        gridAutoColumns: "1fr",
        gap: 14, 
        marginBottom: 28 
      }}>
        {/* Desktop view has 4 columns, mobile has 1 or 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 14, gridColumn: isMobile ? 'span 1' : 'span 2' }}>
          <Card style={{ padding: 18 }}>
            <div style={{ fontSize: 12, color: "#9B8E7E", fontWeight: 600 }}>סה״כ ילדים</div>
            <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{children.length}</div>
            <div style={{ fontSize: 11, color: "#7A6651", marginTop: 4 }}>
              גיל 3: {stats.byAge[3]} · 4: {stats.byAge[4]} · 5: {stats.byAge[5]}
            </div>
          </Card>
          <Card style={{ padding: 18 }}>
            <div style={{ fontSize: 12, color: "#9B8E7E", fontWeight: 600 }}>הושלם מיפוי</div>
            <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4, color: "#5BA987" }}>{stats.mapped}</div>
            <div style={{ fontSize: 11, color: "#7A6651", marginTop: 4 }}>{Math.round(stats.mapped / children.length * 100)}% מהגן</div>
          </Card>
          {!isMobile && (
            <Card style={{ padding: 18 }}>
              <div style={{ fontSize: 12, color: "#9B8E7E", fontWeight: 600 }}>נקודות קושי</div>
              <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4, color: "#D96B5C" }}>{stats.totalDifficulties}</div>
              <div style={{ fontSize: 11, color: "#7A6651", marginTop: 4 }}>דורשות התערבות</div>
            </Card>
          )}
        </div>
        <Link to="/quick-map" style={{ textDecoration: 'none' }}>
          <Card style={{ padding: 18, background: "linear-gradient(135deg, #FCEBE0, #FBEFD0)", height: '100%' }} hover>
            <div style={{ fontSize: 12, color: "#7A6651", fontWeight: 700 }}>מיפוי מהיר</div>
            <div style={{ fontSize: 18, fontWeight: 800, marginTop: 6, color: "#A85D3D" }}>מספר ילדים בו-זמנית</div>
            <div style={{ fontSize: 11, color: "#7A6651", marginTop: 6, display: "flex", alignItems: "center", gap: 4 }}>
              התחילי <Icon name="chevron_left" size={14} color="#A85D3D" />
            </div>
          </Card>
        </Link>
      </div>
    </div>

      {/* filters */}
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 12, marginBottom: 18 }}>
        <div style={{ position: "relative", flex: 1, width: '100%' }}>
          <span style={{ position: "absolute", insetInlineStart: 14, top: "50%", transform: "translateY(-50%)" }}>
            <Icon name="search" size={16} color="#9B8E7E" />
          </span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="חיפוש ילד…"
            style={{
              width: "100%", padding: "12px 16px 12px 40px",
              borderRadius: 14, border: "1px solid #EFE7DA",
              background: "#FFFFFF", fontSize: 14, fontFamily: "inherit",
              outline: "none", boxSizing: "border-box",
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          {[
            { id: "all", label: "הכל" },
            { id: "3", label: "גיל 3" },
            { id: "4", label: "גיל 4" },
            { id: "5", label: "גיל 5" },
            { id: "incomplete", label: "טרם הושלמו" },
          ].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)} style={{
              padding: "8px 14px", borderRadius: 12, flexShrink: 0,
              background: filter === f.id ? "#3D352C" : "#FFFFFF",
              color: filter === f.id ? "#FFF" : "#5C4F42",
              border: "1px solid " + (filter === f.id ? "#3D352C" : "#EFE7DA"),
              fontFamily: "inherit", fontSize: 13, fontWeight: 600,
              cursor: "pointer",
            }}>{f.label}</button>
          ))}
        </div>
      </div>


      {/* children grid */}
      <div style={{ 
        flex: 1, 
        overflowY: isMobile ? "visible" : "auto", 
        paddingRight: isMobile ? 0 : 8,
        marginRight: isMobile ? 0 : -8,
        paddingBottom: 20
      }}>
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(220px, 1fr))", 
          gap: 14 
        }}>
          {filtered.map(child => {
            const p = computeChildProgress(mappings[child.id], child.age, domains);
            return (
              <Link key={child.id} to="/child/$childId" params={{ childId: String(child.id) }} style={{ textDecoration: 'none' }}>
                <Card hover style={{ padding: 18 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Avatar child={child} size={isMobile ? 48 : 52} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 17, color: '#3D352C' }}>{child.name}</div>
                      <div style={{ fontSize: 12, color: "#9B8E7E", marginTop: 2 }}>גיל {child.age}</div>
                    </div>
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#7A6651", marginBottom: 6 }}>
                      <span>התקדמות מיפוי</span>
                      <span style={{ fontWeight: 700 }}>{p.pct}%</span>
                    </div>
                    <div style={{ height: 6, background: "#EFE7DA", borderRadius: 999, overflow: "hidden" }}>
                      <div style={{
                        width: `${p.pct}%`, height: "100%",
                        background: p.pct >= 80 ? "#5BA987" : p.pct > 0 ? "#E8A845" : "#EFE7DA",
                        transition: "width 300ms",
                      }} />
                    </div>
                    <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
                      <Pill size="sm" bg="#EFE7DA" color="#7A6651">{p.mapped}/{p.total} מיומנויות</Pill>
                      {p.difficulties > 0 && <Pill size="sm" bg="#FBE0DC" color="#A8453A">{p.difficulties} קשיים</Pill>}
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
