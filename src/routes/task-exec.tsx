import React, { useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { Icon } from '~/components/ui/Icon';
import { Pill } from '~/components/ui/Pill';
import { TASK_BANK } from '~/utils/data';
import { useGanStore } from '~/utils/ganStore';
import { useIsMobile } from '~/utils/hooks';
import { Rating, Task } from '~/types';

interface TaskExecSearch {
  taskId: string;
  kidIds?: string[];
}

export const Route = createFileRoute('/task-exec')({
  validateSearch: (search: Record<string, unknown>): TaskExecSearch => {
    return {
      taskId: (search.taskId as string) || 't1',
      kidIds: Array.isArray(search.kidIds) ? (search.kidIds as string[]) : [],
    };
  },
  component: TaskExecScreen,
});

function TaskExecScreen() {
  const { taskId, kidIds } = Route.useSearch();
  const { children, setToast, kindergartenId, domains, mappings, updateRating, updateNote, updateSkillNote } = useGanStore();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const liveTasks = useQuery(
    api.tasks.list,
    kindergartenId ? { kindergartenId: kindergartenId as Id<'kindergartens'> } : 'skip',
  ) as Task[] | undefined;

  const task: Task | undefined =
    liveTasks?.find(t => t.id === taskId) ?? TASK_BANK.find(t => t.id === taskId);

  const stillLoading = !task && kindergartenId && liveTasks === undefined;
  if (stillLoading) return <div style={{ padding: 40 }}>טוען…</div>;
  if (!task) return <div>משימה לא נמצאה</div>;

  const [mode, setMode] = useState<"individual" | "group">(kidIds && kidIds.length > 1 ? "group" : "individual");
  const [selectedKids, setSelectedKids] = useState<string[]>(kidIds && kidIds.length > 0 ? kidIds : (children[0] ? [children[0].id] : []));
  const [stage, setStage] = useState<"intro" | "running">("intro");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [showDetails, setShowDetails] = useState(false);

  const setNote = (kidId: string, val: string) => setNotes(p => ({ ...p, [kidId]: val }));

  const finish = () => {
    setToast(`התיעוד עבור ${selectedKids.length} ילדים נשמר בהצלחה ✨`);
    navigate({ to: '/task-bank' });
  };

  const domainBg = (d: string) => {
    return { "שפה": "#FCEBE0", "חשבון": "#E5EFF8", "קוגניטיבי": "#EDE0F5", "חברתי-רגשי": "#FBE0DC", "מוטוריקה עדינה": "#FBEFD0", "קשב": "#E0F0E5" }[d] || "#F5EFE3";
  };
  const domainColor = (d: string) => {
    return { "שפה": "#A85D3D", "חשבון": "#5C7AA8", "קוגניטיבי": "#8A5C8A", "חברתי-רגשי": "#C25548", "מוטוריקה עדינה": "#A87928", "קשב": "#5BA987" }[d] || "#5C4F42";
  };

  const domain = domains.find(d => d.name === task.domain);

  // Helper to identify skills related to the task
  const getSkillRelevance = (skillName: string) => {
    const searchTerms = [
      task.title,
      task.subdomain,
      ...(task.tags || [])
    ].map(s => s.toLowerCase());

    const sLower = skillName.toLowerCase();
    
    // Direct match
    if (searchTerms.some(t => t.includes(sLower) || sLower.includes(t))) return "high";
    
    // Substring match for common keywords
    const keywords = sLower.split(/[\s-]/);
    if (keywords.some(k => k.length > 2 && searchTerms.some(t => t.includes(k)))) return "medium";

    return "low";
  };

  if (stage === "intro") {
    return (
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <button onClick={() => navigate({ to: '/task-bank' })} style={{ 
          background: 'none', border: 'none', cursor: 'pointer', color: '#9B8E7E', 
          fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, padding: 0
        }}>
          <Icon name="arrow_right" size={16} color="#9B8E7E" /> חזרה לבנק
        </button>

        <Card style={{ padding: isMobile ? 20 : 32, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <Pill bg={domainBg(task.domain)} color={domainColor(task.domain)}>{task.domain}</Pill>
            <span style={{ fontSize: 13, color: "#9B8E7E", fontWeight: 600 }}>· {task.subdomain}</span>
          </div>
          <h1 style={{ fontSize: isMobile ? 26 : 30, fontWeight: 800, margin: "0 0 16px", color: '#3D352C' }}>{task.title}</h1>

          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
            <Stat label="משך" value={`${task.duration} דק'`} />
            <Stat label="גיל" value={String(task.age)} />
            <Stat label="רמה" value={String(task.level)} />
            <Stat label="ציוד" value={task.materials.length > 0 ? String(task.materials.length) : "ללא"} />
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#5C4F42", marginBottom: 10 }}>מטרת הפעילות</div>
            <div style={{ fontSize: 14, color: "#3D352C", lineHeight: 1.6 }}>{task.description}</div>
          </div>

          {task.materials.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#5C4F42", marginBottom: 10 }}>ציוד נדרש</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {task.materials.map((m: string) => <Pill key={m} bg="#FAF6EF" color="#7A6651">{m}</Pill>)}
              </div>
            </div>
          )}

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#7A6651", marginBottom: 10 }}>למי הפעילות?</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => { setMode("individual"); setSelectedKids([selectedKids[0] || children[0].id]); }} 
                style={{ 
                  flex: 1, padding: "12px", borderRadius: 14, border: "2px solid", cursor: "pointer", fontWeight: 700, fontFamily: 'inherit',
                  background: mode === "individual" ? "#FCEBE0" : "#FAF6EF", borderColor: mode === "individual" ? "#F4B08C" : "transparent"
                }}>ילד אחד</button>
              <button onClick={() => setMode("group")} 
                style={{ 
                  flex: 1, padding: "12px", borderRadius: 14, border: "2px solid", cursor: "pointer", fontWeight: 700, fontFamily: 'inherit',
                  background: mode === "group" ? "#FCEBE0" : "#FAF6EF", borderColor: mode === "group" ? "#F4B08C" : "transparent"
                }}>קבוצה</button>
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#7A6651", marginBottom: 12 }}>מה נתעד בפעילות?</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(domain?.skills[task.age] || [])
                .filter(s => getSkillRelevance(s) !== "low")
                .map(s => (
                  <div key={s} style={{ 
                    display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", 
                    borderRadius: 10, background: "#FFF", border: `1px solid ${domainColor(task.domain)}33`,
                    fontSize: 13, fontWeight: 600, color: domainColor(task.domain)
                  }}>
                    <Icon name="sparkle" size={12} color={domainColor(task.domain)} />
                    {s}
                  </div>
                ))}
              {!(domain?.skills[task.age] || []).some(s => getSkillRelevance(s) !== "low") && (
                <div style={{ fontSize: 13, color: "#9B8E7E", fontStyle: "italic" }}>כל מיומנויות תחום ה{task.domain}</div>
              )}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#7A6651", marginBottom: 10 }}>בחירת ילדים</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {children.map(c => {
                const sel = selectedKids.includes(c.id);
                return (
                  <button key={c.id} onClick={() => {
                    if (mode === "individual") setSelectedKids([c.id]);
                    else setSelectedKids(p => p.includes(c.id) ? p.filter(x => x !== c.id) : [...p, c.id]);
                  }} style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "8px 14px 8px 10px", borderRadius: 999,
                    background: sel ? "#FCEBE0" : "#FAF6EF",
                    border: sel ? "2px solid #F4B08C" : "2px solid transparent",
                    cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 600,
                  }}>
                    <Avatar child={c} size={28} />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <button onClick={() => setStage("running")} disabled={selectedKids.length === 0}
            style={{ 
              background: '#3D352C', color: '#FFF', border: 'none', padding: '16px', 
              borderRadius: 16, fontWeight: 800, fontSize: 16, width: "100%", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 12, opacity: selectedKids.length === 0 ? 0.4 : 1
            }}>
            <Icon name="check" size={20} color="#FFF" /> התחילי פעילות
          </button>
        </Card>
      </div>
    );
  }

  const activeKids = children.filter(c => selectedKids.includes(c.id));
  
  return (
    <div style={{ maxWidth: 760, margin: "0 auto", paddingBottom: 100 }}>
      <header style={{ marginBottom: 24, display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: isMobile ? "stretch" : "center", gap: 12 }}>
        <div>
          <button onClick={() => setStage("intro")} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9B8E7E', fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Icon name="arrow_right" size={14} color="#9B8E7E" /> חזרה להגדרות
          </button>
          <h1 style={{ fontSize: isMobile ? 22 : 24, fontWeight: 800, margin: 0 }}>{task.title}</h1>
        </div>
        <button onClick={finish} style={{
          background: '#3D352C', color: '#FFF', border: 'none', padding: '12px 24px', 
          borderRadius: 14, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <Icon name="check" size={18} color="#FFF" /> סיום ותיעוד
        </button>
      </header>

      <Card style={{ padding: 0, marginBottom: 24, overflow: "hidden", border: '1px solid #EFE7DA' }}>
        <button
          onClick={() => setShowDetails(s => !s)}
          style={{
            width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
            gap: 10, padding: "14px 18px", background: "transparent", border: "none",
            cursor: "pointer", fontFamily: "inherit", fontWeight: 700, color: "#5C4F42", fontSize: 14,
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Icon name="book" size={18} color="#A85D3D" />
            מהלך הפעילות ומטרות
          </span>
          <span style={{ fontSize: 18, color: "#9B8E7E", transform: showDetails ? "rotate(180deg)" : "none", transition: "transform 180ms ease" }}>⌄</span>
        </button>

        {showDetails && (
          <div style={{ padding: "0 18px 18px", borderTop: "1px solid #EFE7DA" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "14px 0 10px" }}>
              <Pill bg={domainBg(task.domain)} color={domainColor(task.domain)}>{task.domain}</Pill>
              <span style={{ fontSize: 13, color: "#9B8E7E", fontWeight: 600 }}>· {task.subdomain}</span>
            </div>

            <div style={{ fontSize: 14, color: "#3D352C", lineHeight: 1.7, whiteSpace: "pre-wrap", background: '#FAF6EF', padding: 16, borderRadius: 14 }}>
              {task.description}
            </div>
          </div>
        )}
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {activeKids.map(kid => {
          const kidSkills = domain?.skills[kid.age] || [];
          const mapping = mappings[kid.id]?.[domain?.id || ""] || {};

          return (
            <Card key={kid.id} style={{ padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
                <Avatar child={kid} size={isMobile ? 44 : 52} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: isMobile ? 18 : 20, fontWeight: 800 }}>{kid.name}</div>
                  <div style={{ fontSize: 13, color: "#9B8E7E", fontWeight: 600 }}>מיפוי {task.domain}</div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 20 }}>
                {/* Related Skills Section */}
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {kidSkills.filter(s => getSkillRelevance(s) !== "low").map(skill => (
                    <SkillRow 
                      key={skill} 
                      skill={skill} 
                      rating={mapping[skill] as Rating | undefined} 
                      note={mapping.__notes?.[skill] || ""}
                      onRate={(r) => {
                        updateRating(kid.id, domain!.id, skill, r);
                        setToast(`עודכן: ${skill} עבור ${kid.name}`);
                      }}
                      onNoteChange={(n) => {
                        updateSkillNote(kid.id, domain!.id, skill, n);
                      }}
                      isPriority
                    />
                  ))}
                </div>

                {/* Other Skills (Collapsed) */}
                {kidSkills.filter(s => getSkillRelevance(s) === "low").length > 0 && (
                  <details>
                    <summary style={{ 
                      fontSize: 12, fontWeight: 700, color: "#9B8E7E", cursor: "pointer", 
                      padding: "8px 0", outline: "none", listStyle: "none", display: "flex", alignItems: "center", gap: 6
                    }}>
                      <span style={{ fontSize: 10 }}>▼</span> מיומנויות נוספות בתחום ה{task.domain}
                    </summary>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>
                      {kidSkills.filter(s => getSkillRelevance(s) === "low").map(skill => (
                        <SkillRow 
                          key={skill} 
                          skill={skill} 
                          rating={mapping[skill] as Rating | undefined} 
                          note={mapping.__notes?.[skill] || ""}
                          onRate={(r) => {
                            updateRating(kid.id, domain!.id, skill, r);
                            setToast(`עודכן: ${skill} עבור ${kid.name}`);
                          }}
                          onNoteChange={(n) => {
                            updateSkillNote(kid.id, domain!.id, skill, n);
                          }}
                        />
                      ))}
                    </div>
                  </details>
                )}
              </div>

              <textarea 
                value={notes[kid.id] || ""} 
                onChange={e => setNote(kid.id, e.target.value)}
                placeholder={`הערה אישית על ${kid.name} בפעילות זו...`}
                style={{ 
                  width: "100%", padding: 14, borderRadius: 14, border: "1px solid #EFE7DA",
                  background: "#FAF6EF", fontFamily: "inherit", fontSize: 14, outline: "none", boxSizing: "border-box", resize: 'vertical'
                }} 
              />
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function SkillRow({ 
  skill, rating, note, onRate, onNoteChange, isPriority 
}: { 
  skill: string, rating?: Rating, note?: string, onRate: (r: Rating) => void, onNoteChange: (n: string) => void, isPriority?: boolean 
}) {
  const [showNote, setShowNote] = React.useState(!!note);

  return (
    <div style={{ 
      background: isPriority ? "rgba(168, 93, 61, 0.03)" : "transparent", 
      padding: isPriority ? "10px" : "0", 
      borderRadius: 12,
      border: isPriority ? "1px dashed rgba(168, 93, 61, 0.2)" : "none"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {isPriority && <Icon name="sparkle" size={12} color="#A85D3D" />}
          <div style={{ fontSize: 14, fontWeight: 700, color: '#5C4F42' }}>{skill}</div>
        </div>
        {!showNote && (
          <button 
            onClick={() => setShowNote(true)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
          >
            <Icon name="note" size={14} color="#9B8E7E" />
          </button>
        )}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {[
          { v: 1, label: "1", color: "#D96B5C", bg: "#FBE0DC" },
          { v: 2, label: "2", color: "#E8A845", bg: "#FBEFD0" },
          { v: 3, label: "3", color: "#5BA987", bg: "#E0F0E5" },
        ].map(o => (
          <button 
            key={o.v} 
            onClick={() => onRate(o.v as Rating)} 
            style={{
              flex: 1, padding: "10px 4px", borderRadius: 12, fontFamily: "inherit",
              background: rating === o.v ? o.bg : "#FAF6EF",
              border: rating === o.v ? `2px solid ${o.color}` : "2px solid transparent",
              color: rating === o.v ? o.color : "#9B8E7E",
              fontSize: 14, fontWeight: 800, cursor: "pointer", transition: 'all 150ms',
            }}
          >
            {o.v}
          </button>
        ))}
      </div>

      {(showNote || !!note) && (
        <div style={{ marginTop: 10 }}>
          <textarea
            value={note}
            onChange={e => onNoteChange(e.target.value)}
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
    </div>
  );
}

function Stat({ label, value }: { label: string, value: string }) {
  const isMobile = useIsMobile();
  return (
    <div style={{ padding: isMobile ? 10 : 12, background: "#FAF6EF", borderRadius: 16, textAlign: "center", border: '1px solid #EFE7DA' }}>
      <div style={{ fontSize: 10, color: "#9B8E7E", fontWeight: 700, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: isMobile ? 16 : 20, fontWeight: 800, color: "#3D352C", marginTop: 4 }}>{value}</div>
    </div>
  );
}
