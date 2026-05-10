import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useConvex } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import type { Id } from '../../../convex/_generated/dataModel';
import { useGanStore, toggleDevSimulateNoGan } from '~/utils/ganStore';

const isDev =
  typeof import.meta !== 'undefined' &&
  Boolean((import.meta as any).env?.DEV);

export const DevTeacherSwitcher: React.FC = () => {
  if (!isDev) return null;
  return <SwitcherInner />;
};

function SwitcherInner() {
  const teachers = useQuery(api.devTeachers.list, {});
  const seedExtras = useMutation(api.devTeachers.seedExtras);
  const setActive = useMutation(api.devTeachers.setActive);
  const convex = useConvex();
  const { kindergarten } = useGanStore();
  const isGanDefined = !!kindergarten.name;
  const [open, setOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [switching, setSwitching] = useState<string | null>(null);

  const active = teachers?.find((t) => t.isActive);

  // Auto-seed extras the first time the panel opens, so testers don't have
  // to remember to click "seed".
  useEffect(() => {
    if (!open || !teachers) return;
    if (teachers.length >= 2) return;
    setSeeding(true);
    seedExtras({})
      .catch(console.error)
      .finally(() => setSeeding(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, teachers?.length]);

  const switchTo = async (teacherId: Id<'teachers'>) => {
    setSwitching(teacherId);
    try {
      await setActive({ teacherId });
      // Convex queries auto-refresh after the mutation, but the gan-store
      // memoizes locally — full reload is the simplest way to reset every
      // dependent screen (favorites, credits, kg, children, …).
      window.location.reload();
    } finally {
      setSwitching(null);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        left: 16,
        zIndex: 2000,
        fontFamily: 'inherit',
        direction: 'rtl',
      }}
    >
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          title="החלפת משתמש (dev)"
          style={{
            background: '#3D352C',
            color: '#FFF',
            border: '1px solid #FAF6EF',
            borderRadius: 999,
            padding: '8px 14px',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: 12,
            fontWeight: 700,
            boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          🧪 {active ? active.firstName : 'dev'}
        </button>
      ) : (
        <div
          style={{
            background: '#FFF',
            border: '1px solid #EFE7DA',
            borderRadius: 14,
            padding: 12,
            minWidth: 240,
            maxWidth: 280,
            boxShadow: '0 12px 28px rgba(0,0,0,0.18)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#3D352C' }}>
              🧪 dev — החלפת משתמש
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: '#9B8E7E', padding: 0 }}
            >
              ×
            </button>
          </div>

          {!teachers && <div style={{ fontSize: 12, color: '#9B8E7E' }}>טוען…</div>}
          {seeding && <div style={{ fontSize: 12, color: '#9B8E7E' }}>יוצרת משתמשים נוספים…</div>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(teachers ?? []).map((t) => (
              <button
                key={t.teacherId}
                onClick={() => switchTo(t.teacherId)}
                disabled={t.isActive || switching !== null}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: t.isActive ? '2px solid #5BA987' : '1px solid #EFE7DA',
                  background: t.isActive ? '#E0F0E5' : '#FAF6EF',
                  cursor: t.isActive ? 'default' : 'pointer',
                  fontFamily: 'inherit',
                  textAlign: 'right',
                  opacity: switching && switching !== t.teacherId ? 0.5 : 1,
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 13, color: '#3D352C' }}>
                  {t.firstName}
                </span>
                <span style={{ fontSize: 11, color: '#7A6651' }}>
                  {t.kgName ?? '—'}
                </span>
                {t.isActive && (
                  <span style={{ fontSize: 10, color: '#5BA987', fontWeight: 800 }}>פעיל</span>
                )}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
            <button
              onClick={async () => {
                setSeeding(true);
                try {
                  const r = await seedExtras({});
                  if (r.created === 0) {
                    // already seeded — refresh the list from Convex
                    await convex.query(api.devTeachers.list, {});
                  }
                } finally {
                  setSeeding(false);
                }
              }}
              disabled={seeding}
              style={{
                flex: 1,
                background: 'transparent',
                border: '1px dashed #EFE7DA',
                color: '#7A6651',
                borderRadius: 10,
                padding: '6px 8px',
                cursor: seeding ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {seeding ? '…' : '+ צרי משתמשי דמו'}
            </button>
          </div>

          <div
            style={{
              marginTop: 10,
              paddingTop: 10,
              borderTop: '1px dashed #EFE7DA',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ fontSize: 10, color: '#9B8E7E', fontWeight: 700 }}>
              סימולציות
            </div>
            <button
              onClick={() => toggleDevSimulateNoGan()}
              style={{
                background: isGanDefined ? '#FAF6EF' : '#FBE0DC',
                border: `1px solid ${isGanDefined ? '#EFE7DA' : '#F4B08C'}`,
                color: isGanDefined ? '#3D352C' : '#9B3B22',
                borderRadius: 10,
                padding: '8px 10px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 12,
                fontWeight: 700,
                textAlign: 'right',
              }}
            >
              {isGanDefined ? '🚫 סמלץ חוסר גן' : '✅ החזרי הגדרת גן'}
            </button>
          </div>

          <div style={{ marginTop: 8, fontSize: 10, color: '#9B8E7E', lineHeight: 1.5 }}>
            כל החלפת משתמש מרעננת את הדף ומחליפה גן, ילדים, קרדיטים ומועדפים.
          </div>
        </div>
      )}
    </div>
  );
}
