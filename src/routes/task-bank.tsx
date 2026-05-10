import React, { useEffect, useState, useRef } from 'react';
import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';
import { Card } from '~/components/ui/Card';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import { TASK_BANK } from '~/utils/data';
import { Task } from '~/types';
import { useGanStore } from '~/utils/ganStore';
import { useIsMobile } from '~/utils/hooks';
import { ManualTaskForm } from '~/components/tasks/ManualTaskForm';

interface TaskBankSearch { new?: '1' }

export const Route = createFileRoute('/task-bank')({
  validateSearch: (search: Record<string, unknown>): TaskBankSearch => ({
    new: search.new === '1' ? '1' : undefined,
  }),
  component: TaskBankScreen,
});

function TaskBankScreen() {
  const [filters, setFilters] = useState({ domain: "", type: "", level: "", age: "", duration: "", taskMode: "" });
  const [search, setSearch] = useState("");
  const [view, setView] = useState<'all' | 'mine'>('all');
  const favsLive = useQuery(api.favorites.list, {}) ?? [];
  const toggleFav = useMutation(api.favorites.toggle);
  const removeTask = useMutation(api.tasks.remove);
  const { setModal, setToast, kindergartenId } = useGanStore();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const routeSearch = Route.useSearch();

  const openCreateModal = () =>
    setModal({
      title: 'משימה חדשה',
      content: <ManualTaskForm onClose={() => setModal(null)} />,
    });

  const openEditModal = (t: Task) =>
    setModal({
      title: 'עריכת משימה',
      content: <ManualTaskForm existing={t} onClose={() => setModal(null)} />,
    });

  useEffect(() => {
    if (routeSearch.new === '1') {
      openCreateModal();
      navigate({ to: '/task-bank', search: {}, replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeSearch.new]);

  const liveTasks = useQuery(
    api.tasks.list,
    kindergartenId ? { kindergartenId: kindergartenId as Id<'kindergartens'> } : 'skip',
  ) as Task[] | undefined;

  const tasks: Task[] = liveTasks && liveTasks.length > 0 ? liveTasks : TASK_BANK;

  const requestDelete = (t: Task) => {
    if (!t.isMine) return;
    const isPublicWithReward = t.visibility === 'public' && t.creditRewarded === true;
    setModal({
      title: 'מחיקת משימה',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14, color: '#3D352C' }}>
          <div>למחוק את <strong>{t.title}</strong>?</div>
          {isPublicWithReward && (
            <div
              style={{
                padding: 12,
                borderRadius: 12,
                background: '#FBE0DC',
                border: '1px solid #F4B08C',
                color: '#9B3B22',
                fontSize: 13,
                lineHeight: 1.6,
              }}
            >
              <div style={{ fontWeight: 800, marginBottom: 4 }}>
                ⚠ תאבדי את הקרדיט שקיבלת על שיתוף המשימה
              </div>
              <div>
                כשפרסמת את המשימה לכל הגננות קיבלת <strong>+1 קרדיט</strong> מתנה.
                מחיקה תבטל את המתנה ותחזיר אותך אחורה ב‑<strong>1 קרדיט</strong>.
              </div>
            </div>
          )}
          <div style={{ fontSize: 12, color: '#9B8E7E' }}>הפעולה אינה ניתנת לביטול.</div>
        </div>
      ),
      footer: (
        <>
          <button
            onClick={() => setModal(null)}
            style={{ background: 'none', border: 'none', fontWeight: 600, color: '#7A6651', cursor: 'pointer', fontFamily: 'inherit' }}
          >
            ביטול
          </button>
          <button
            onClick={async () => {
              try {
                const res = await removeTask({ taskId: t.id as Id<'tasks'> });
                setToast(
                  res.creditCharged
                    ? 'המשימה נמחקה — איבדת ‑1 קרדיט'
                    : 'המשימה נמחקה',
                );
              } catch (e) {
                setToast(e instanceof Error ? e.message : 'מחיקה נכשלה');
              } finally {
                setModal(null);
              }
            }}
            style={{ background: '#C25548', color: '#FFF', border: 'none', padding: '10px 20px', borderRadius: 10, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            {isPublicWithReward ? 'מחקי ואבדי 1 קרדיט' : 'מחקי'}
          </button>
        </>
      ),
    });
  };

  const filtered = tasks.filter(t => {
    if (view === 'mine' && !(favsLive.includes(t.id) || t.isMine)) return false;
    if (search && !t.title.includes(search) && !t.description.includes(search)) return false;
    if (filters.domain && t.domain !== filters.domain) return false;
    if (filters.type && t.type !== filters.type) return false;
    if (filters.level && t.level !== Number(filters.level)) return false;
    if (filters.age && t.age !== Number(filters.age)) return false;
    if (filters.duration && t.duration > Number(filters.duration)) return false;
    if (filters.taskMode === 'mapping' && t.taskMode !== 'mapping') return false;
    if (filters.taskMode === 'regular' && t.taskMode === 'mapping') return false;
    return true;
  });

  const TYPES = [
    { id: "individual", label: "פרטני" },
    { id: "small_group", label: "קבוצה" },
    { id: "circle", label: "מפגש" },
    { id: "transition", label: "מעבר" },
  ];

  const domainBg = (d: string) => {
    return { "שפה": "#FCEBE0", "חשבון": "#E5EFF8", "קוגניטיבי": "#EDE0F5", "חברתי-רגשי": "#FBE0DC", "מוטוריקה עדינה": "#FBEFD0", "קשב": "#E0F0E5" }[d] || "#F5EFE3";
  };
  const domainColor = (d: string) => {
    return { "שפה": "#A85D3D", "חשבון": "#5C7AA8", "קוגניטיבי": "#8A5C8A", "חברתי-רגשי": "#C25548", "מוטוריקה עדינה": "#A87928", "קשב": "#5BA987" }[d] || "#5C4F42";
  };

  const listRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(1);
  
  useEffect(() => {
    const handleResize = () => {
      const width = listRef.current?.offsetWidth || window.innerWidth - (isMobile ? 0 : 240); // roughly subtracting SideNav on desktop if listRef isn't ready
      const cols = isMobile ? 1 : Math.max(1, Math.floor((width + 14) / (280 + 14)));
      setColumns(cols);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobile, filtered.length]); // re-calc if list changes

  const rowCount = Math.ceil(filtered.length / columns);
  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => 200,
    overscan: 4,
  });

  return (
    <div>
      <header style={{ marginBottom: 22, display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: isMobile ? "stretch" : "center", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: isMobile ? 24 : 28, fontWeight: 800, margin: "0 0 4px" }}>בנק משימות</h1>
          <div style={{ color: "#7A6651", fontSize: 14 }}>{filtered.length} פעילויות זמינות</div>
        </div>
        <div style={{ display: "flex", gap: 8, flexDirection: isMobile ? "column" : "row" }}>
          <div style={{ position: "relative", flex: 1 }}>
            <span style={{ position: "absolute", insetInlineStart: 12, top: "50%", transform: "translateY(-50%)" }}>
              <Icon name="search" size={14} color="#9B8E7E" />
            </span>
            <input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="חיפוש משימה…"
              style={{ 
                padding: "10px 14px 10px 34px", borderRadius: 12, border: "1px solid #EFE7DA", 
                background: "#FFF", fontFamily: "inherit", fontSize: 13, width: isMobile ? "100%" : 220, outline: "none", boxSizing: 'border-box'
              }} 
            />
          </div>
          <button
            onClick={openCreateModal}
            style={{
              background: '#3D352C', color: '#FFF', border: 'none', padding: '10px 16px', 
              borderRadius: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer',
              width: isMobile ? '100%' : 'auto'
            }}
          >
            <Icon name="plus" size={14} color="#FFF" /> משימה חדשה
          </button>
        </div>
      </header>

      {/* Sticky header area for tabs and filters */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, paddingTop: 8, paddingBottom: 8, background: '#F8F6F2', margin: '-8px -8px 10px', paddingLeft: 8, paddingRight: 8 }}>
        {/* View tabs */}
        <div
          style={{
            display: 'inline-flex',
            gap: 4,
            marginBottom: 14,
            padding: 4,
            background: '#EFE7DA',
            borderRadius: 12,
          }}
        >
          {([
            { id: 'all' as const, label: 'כל הבנק' },
            { id: 'mine' as const, label: 'המשימות שלי' },
          ]).map(t => (
            <button
              key={t.id}
              onClick={() => setView(t.id)}
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: 13,
                fontFamily: 'inherit',
                background: view === t.id ? '#FFF' : 'transparent',
                color: view === t.id ? '#3D352C' : '#7A6651',
                boxShadow: view === t.id ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Filters bar */}
        <Card style={{ padding: 16, marginBottom: 0 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
            {([['', 'הכל'], ['regular', '✏️ פעילות רגילה'], ['mapping', '📊 מיפוי']] as [string, string][]).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setFilters({ ...filters, taskMode: val })}
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  border: filters.taskMode === val ? '2px solid #2D7A6B' : '2px solid #EFE7DA',
                  background: filters.taskMode === val ? '#E0F2EF' : '#FAF6EF',
                  color: filters.taskMode === val ? '#2D7A6B' : '#5C4F42',
                  fontFamily: 'inherit',
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <FilterSelect label="תחום" value={filters.domain} onChange={v => setFilters({...filters, domain: v})}
              options={[["", "כל התחומים"] as [string, string], ...(["שפה","חשבון","קוגניטיבי","חברתי-רגשי","מוטוריקה עדינה","קשב"].map(d => [d, d] as [string, string]))]} />
            <FilterSelect label="סוג" value={filters.type} onChange={v => setFilters({...filters, type: v})}
              options={[["", "כל הסוגים"] as [string, string], ...TYPES.map(t => [t.id, t.label] as [string, string])]} />
            <FilterSelect label="גיל" value={filters.age} onChange={v => setFilters({...filters, age: v})}
              options={[["", "כל הגילאים"], ["3","3"], ["4","4"], ["5","5"]]} />
            {Object.values(filters).some(v => v) && (
              <button onClick={() => setFilters({ domain: "", type: "", level: "", age: "", duration: "", taskMode: "" })}
                style={{ background: 'none', border: 'none', color: '#D96B5C', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>
                נקה סינונים
              </button>
            )}
          </div>
        </Card>
      </div>

      {/* Empty state for "My missions" */}
      {view === 'mine' && filtered.length === 0 && (
        <Card style={{ padding: 28, textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🌟</div>
          <div style={{ fontWeight: 800, color: '#3D352C', fontSize: 16, marginBottom: 6 }}>
            עדיין אין כאן משימות
          </div>
          <div style={{ fontSize: 13, color: '#7A6651', lineHeight: 1.6 }}>
            סמני כוכב על משימה מהבנק או שמרי פעילות שיצרת ב‑AI — והן יופיעו כאן.
          </div>
        </Card>
      )}

      {/* Task grid */}
      <div ref={listRef} style={{ position: 'relative', width: '100%', height: `${virtualizer.getTotalSize()}px` }}>
        {virtualizer.getVirtualItems().map(virtualRow => (
          <div
            key={virtualRow.index}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`,
              display: 'grid',
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              gap: 14,
              paddingBottom: 14, // simulates gap between rows
              boxSizing: 'border-box',
            }}
          >
            {Array.from({ length: columns }).map((_, colIndex) => {
              const itemIndex = virtualRow.index * columns + colIndex;
              const t = filtered[itemIndex];
              if (!t) return <div key={colIndex} />;
              return (
                <Link key={t.id} to="/task-exec" search={{ taskId: t.id }} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>
                  <Card hover style={{ padding: 18, height: '100%', display: "flex", flexDirection: "column" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                        {t.taskMode === 'mapping' ? (
                          <Pill size="sm" bg="#E0F2EF" color="#2D7A6B">📊 מיפוי</Pill>
                        ) : (
                          <Pill size="sm" bg={domainBg(t.domain)} color={domainColor(t.domain)}>{t.domain}</Pill>
                        )}
                        {t.tags?.includes('ai-generated') && (
                          <Pill size="sm" bg="#FCEBE0" color="#A85D3D">✨ AI</Pill>
                        )}
                        {t.visibility === 'public' && (
                          <Pill size="sm" bg="#E0F0E5" color="#5BA987">🌍 ציבורי</Pill>
                        )}
                        {t.taskMode === 'mapping' && t.mappingStageCount && (
                          <Pill size="sm" bg="#F0F0EE" color="#7A6651">{t.mappingStageCount} שלבים</Pill>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        {t.isMine && (
                          <>
                            <button
                              onClick={(e) => { e.preventDefault(); e.stopPropagation(); openEditModal(t); }}
                              title="ערכי משימה"
                              style={{
                                background: 'transparent', border: 'none', cursor: 'pointer',
                                padding: 4, display: 'inline-flex',
                                alignItems: 'center', justifyContent: 'center', borderRadius: 6,
                              }}
                            >
                              <Icon name="edit" size={16} color="#5C7AA8" />
                            </button>
                            <button
                              onClick={(e) => { e.preventDefault(); e.stopPropagation(); requestDelete(t); }}
                              title="מחקי משימה"
                              style={{
                                background: 'transparent', border: 'none', cursor: 'pointer',
                                padding: 4, display: 'inline-flex',
                                alignItems: 'center', justifyContent: 'center', borderRadius: 6,
                              }}
                            >
                              <Icon name="trash" size={16} color="#C25548" />
                            </button>
                          </>
                        )}
                        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); void toggleFav({ taskKey: t.id }); }}
                          style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: 18, padding: 4 }}>
                          {favsLive.includes(t.id) ? "⭐" : "☆"}
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6, color: '#3D352C' }}>{t.title}</div>
                    {t.taskMode === 'mapping' && t.mappingSkill && (
                      <div style={{ fontSize: 12, color: '#2D7A6B', fontWeight: 700, marginBottom: 4 }}>מיומנות: {t.mappingSkill}</div>
                    )}
                    <div style={{ fontSize: 12, color: "#7A6651", lineHeight: 1.5, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{t.description}</div>
                    <div style={{ display: "flex", gap: 12, marginTop: 12, fontSize: 11, color: "#9B8E7E", fontWeight: 600, flexWrap: 'wrap' }}>
                      {t.taskMode !== 'mapping' && <><span>⏱ {t.duration} דק'</span><span>·</span></>}
                      <span>גיל {t.age}</span>
                      <span>·</span>
                      <span>רמה {t.level}</span>
                      {t.creatorName && (
                        <>
                          <span>·</span>
                          <span>מאת {t.creatorName}</span>
                        </>
                      )}
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string, value: string, onChange: (v: string) => void, options: [string, string][] }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ fontSize: 12, color: "#9B8E7E", fontWeight: 600 }}>{label}:</span>
      <select value={value} onChange={e => onChange(e.target.value)} style={{
        padding: "8px 12px", borderRadius: 10, border: "1px solid #EFE7DA",
        background: "#FAF6EF", fontFamily: "inherit", fontSize: 13, outline: "none",
        color: "#3D352C", cursor: "pointer",
      }}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
