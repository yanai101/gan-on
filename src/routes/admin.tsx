import React, { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';
import { Card } from '~/components/ui/Card';
import { Pill } from '~/components/ui/Pill';
import { Icon } from '~/components/ui/Icon';
import { useGanStore } from '~/utils/ganStore';
import { useIsMobile } from '~/utils/hooks';

export const Route = createFileRoute('/admin')({
  component: AdminScreen,
});

type Plan = 'free' | 'pro' | 'advanced';
const PLAN_LABEL: Record<Plan, string> = {
  free: 'חינם',
  pro: 'Pro',
  advanced: 'Advanced',
};

function AdminScreen() {
  const { isSuperUser, ready, setModal, setToast } = useGanStore();
  const isMobile = useIsMobile();
  const [tab, setTab] = useState<'users' | 'promos'>('users');

  if (!ready) return <div style={{ padding: 40 }}>טוען…</div>;
  if (!isSuperUser) return <NoAccess />;

  return (
    <div>
      <h1 style={{ fontSize: isMobile ? 24 : 28, fontWeight: 800, marginBottom: 6 }}>
        אדמין
      </h1>
      <div style={{ color: '#7A6651', fontSize: 14, marginBottom: 18 }}>
        ניהול גננות, תוכניות, קרדיטים וקודי פרומו.
      </div>

      <div
        style={{
          display: 'inline-flex',
          gap: 4,
          marginBottom: 18,
          padding: 4,
          background: '#EFE7DA',
          borderRadius: 12,
        }}
      >
        {(
          [
            { id: 'users' as const, label: 'משתמשים' },
            { id: 'promos' as const, label: 'קודי פרומו' },
          ]
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '8px 18px',
              borderRadius: 10,
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontWeight: 700,
              fontSize: 13,
              background: tab === t.id ? '#FFF' : 'transparent',
              color: tab === t.id ? '#3D352C' : '#7A6651',
              boxShadow: tab === t.id ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' ? (
        <UsersTab setModal={setModal} setToast={setToast} isMobile={isMobile} />
      ) : (
        <PromosTab setModal={setModal} setToast={setToast} isMobile={isMobile} />
      )}
    </div>
  );
}

function NoAccess() {
  return (
    <Card style={{ padding: 30, maxWidth: 480, margin: '40px auto', textAlign: 'center' }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>🔒</div>
      <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 6, color: '#3D352C' }}>
        אין לך הרשאה לדף זה
      </div>
      <div style={{ fontSize: 13, color: '#7A6651', marginBottom: 14 }}>
        רק סופר־יוזר יכול לפתוח את לוח הניהול.
      </div>
      <Link
        to="/"
        style={{
          background: '#3D352C',
          color: '#FFF',
          padding: '10px 18px',
          borderRadius: 12,
          fontWeight: 700,
          textDecoration: 'none',
          display: 'inline-block',
        }}
      >
        חזרה לבית
      </Link>
    </Card>
  );
}

// ----------------- USERS TAB -----------------

type ModalSetter = (m: { title: string; content: React.ReactNode; footer?: React.ReactNode } | null) => void;
type ToastSetter = (msg: string | null) => void;

function UsersTab({
  setModal,
  setToast,
  isMobile,
}: {
  setModal: ModalSetter;
  setToast: ToastSetter;
  isMobile: boolean;
}) {
  const users = useQuery(api.admin.listAllUsers, {});
  const grantCredits = useMutation(api.admin.grantCredits);
  const setPlanMut = useMutation(api.admin.setPlan);
  const resetPasswordMut = useMutation(api.admin.resetPassword);
  const setSuperUserMut = useMutation(api.admin.setSuperUser);
  const deleteUserMut = useMutation(api.admin.deleteUser);
  const { kindergartenId } = useGanStore();

  if (!users) return <div style={{ padding: 20, color: '#9B8E7E' }}>טוען…</div>;

  const openGrant = (u: typeof users[number]) => {
    let amount = 10;
    setModal({
      title: `הוספת קרדיטים ל${u.firstName}`,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 13, color: '#7A6651', lineHeight: 1.6 }}>
            הקרדיטים יתווספו כתוספת מעל מכסת התוכנית עד הריסט הבא.
          </div>
          <input
            type="number"
            min={1}
            defaultValue={amount}
            onChange={(e) => (amount = Math.max(1, Number(e.target.value) || 0))}
            style={{
              padding: 12,
              borderRadius: 10,
              border: '1px solid #EFE7DA',
              background: '#FAF6EF',
              fontFamily: 'inherit',
              fontSize: 14,
            }}
          />
        </div>
      ),
      footer: (
        <>
          <button
            onClick={() => setModal(null)}
            style={cancelBtn}
          >
            ביטול
          </button>
          <button
            onClick={async () => {
              try {
                await grantCredits({ teacherId: u.teacherId, amount });
                setToast(`+${amount} קרדיטים ל${u.firstName}`);
              } catch (e) {
                setToast(e instanceof Error ? e.message : 'נכשל');
              } finally {
                setModal(null);
              }
            }}
            style={primaryBtn('#5BA987')}
          >
            הוסיפי
          </button>
        </>
      ),
    });
  };

  const openSetPlan = (u: typeof users[number]) => {
    let chosen: Plan = u.plan;
    setModal({
      title: `שינוי תוכנית ל${u.firstName}`,
      content: (
        <PlanPicker initial={u.plan} onChange={(p) => (chosen = p)} />
      ),
      footer: (
        <>
          <button onClick={() => setModal(null)} style={cancelBtn}>
            ביטול
          </button>
          <button
            onClick={async () => {
              try {
                await setPlanMut({ teacherId: u.teacherId, plan: chosen });
                setToast(`התוכנית של ${u.firstName} שונתה ל-${PLAN_LABEL[chosen]}`);
              } catch (e) {
                setToast(e instanceof Error ? e.message : 'נכשל');
              } finally {
                setModal(null);
              }
            }}
            style={primaryBtn('#3D352C')}
          >
            עדכני
          </button>
        </>
      ),
    });
  };

  const openResetPassword = (u: typeof users[number]) => {
    setModal({
      title: `איפוס סיסמה ל${u.firstName}`,
      content: (
        <div style={{ fontSize: 14, color: '#3D352C', lineHeight: 1.6 }}>
          תיווצר סיסמה זמנית חדשה. תצטרכי להעביר אותה ל{u.firstName} ידנית.
        </div>
      ),
      footer: (
        <>
          <button onClick={() => setModal(null)} style={cancelBtn}>
            ביטול
          </button>
          <button
            onClick={async () => {
              try {
                const res = await resetPasswordMut({ teacherId: u.teacherId });
                showTempPasswordModal(setModal, u.firstName, res.tempPassword, setToast);
              } catch (e) {
                setToast(e instanceof Error ? e.message : 'נכשל');
                setModal(null);
              }
            }}
            style={primaryBtn('#A85D3D')}
          >
            אפסי סיסמה
          </button>
        </>
      ),
    });
  };

  const openDelete = (u: typeof users[number]) => {
    setModal({
      title: `מחיקת ${u.firstName}`,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 14, color: '#3D352C' }}>
            למחוק את {u.firstName} ({u.email})?
          </div>
          <div
            style={{
              padding: 10,
              borderRadius: 10,
              background: '#FBE0DC',
              color: '#9B3B22',
              fontSize: 12,
              lineHeight: 1.5,
            }}
          >
            ⚠ יימחקו גם הגן, הילדים, המיפויים, המשימות והדוחות. הפעולה אינה ניתנת לביטול.
          </div>
        </div>
      ),
      footer: (
        <>
          <button onClick={() => setModal(null)} style={cancelBtn}>
            ביטול
          </button>
          <button
            onClick={async () => {
              try {
                await deleteUserMut({ teacherId: u.teacherId });
                setToast(`${u.firstName} נמחקה`);
              } catch (e) {
                setToast(e instanceof Error ? e.message : 'נכשל');
              } finally {
                setModal(null);
              }
            }}
            style={primaryBtn('#C25548')}
          >
            מחקי
          </button>
        </>
      ),
    });
  };

  return (
    <Card style={{ padding: 0, overflow: 'hidden' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1.4fr 1fr 0.8fr 0.8fr 1.4fr',
          gap: 0,
          padding: '12px 14px',
          background: '#FAF6EF',
          borderBottom: '1px solid #EFE7DA',
          fontSize: 12,
          color: '#9B8E7E',
          fontWeight: 800,
          textTransform: 'uppercase',
        }}
      >
        <div>גננת</div>
        {!isMobile && <div>גן</div>}
        {!isMobile && <div>תוכנית</div>}
        {!isMobile && <div>קרדיטים</div>}
        {!isMobile && <div>פעולות</div>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {users.map((u) => {
          const remaining = Math.max(0, u.monthlyCredits - u.creditsUsedThisMonth);
          const isSelf = u.kindergartenId === kindergartenId;
          return (
            <div
              key={u.teacherId}
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : '1.4fr 1fr 0.8fr 0.8fr 1.4fr',
                padding: '14px',
                borderBottom: '1px solid #EFE7DA',
                gap: isMobile ? 8 : 12,
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: '#3D352C', display: 'flex', gap: 6, alignItems: 'center' }}>
                  {u.firstName} {u.lastName ?? ''}
                  {u.isSuperUser && (
                    <Pill size="sm" bg="#FCEBE0" color="#A85D3D">סופר</Pill>
                  )}
                  {isSelf && (
                    <Pill size="sm" bg="#E0F0E5" color="#5BA987">את</Pill>
                  )}
                </div>
                <div style={{ fontSize: 12, color: '#9B8E7E' }}>{u.email}</div>
                {isMobile && (
                  <div style={{ fontSize: 12, color: '#7A6651', marginTop: 4 }}>
                    {u.kgName ?? '—'} · {PLAN_LABEL[u.plan]} · {remaining}/{u.monthlyCredits}
                  </div>
                )}
              </div>
              {!isMobile && (
                <div style={{ fontSize: 13, color: '#3D352C' }}>{u.kgName ?? '—'}</div>
              )}
              {!isMobile && (
                <Pill
                  size="sm"
                  bg={u.plan === 'advanced' ? '#EDE0F5' : u.plan === 'pro' ? '#E5EFF8' : '#EFE7DA'}
                  color={u.plan === 'advanced' ? '#8A5C8A' : u.plan === 'pro' ? '#5C7AA8' : '#5C4F42'}
                >
                  {PLAN_LABEL[u.plan]}
                </Pill>
              )}
              {!isMobile && (
                <div style={{ fontSize: 13, fontWeight: 700, color: '#3D352C' }}>
                  {remaining} / {u.monthlyCredits}
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                }}
              >
                <button onClick={() => openGrant(u)} style={smallBtn('#5BA987')} title="הוסיפי קרדיטים">
                  + קרדיטים
                </button>
                <button onClick={() => openSetPlan(u)} style={smallBtn('#5C7AA8')} title="שני תוכנית">
                  תוכנית
                </button>
                <button onClick={() => openResetPassword(u)} style={smallBtn('#A85D3D')} title="אפסי סיסמה">
                  סיסמה
                </button>
                <button
                  onClick={async () => {
                    try {
                      await setSuperUserMut({
                        teacherId: u.teacherId,
                        isSuperUser: !u.isSuperUser,
                      });
                      setToast(u.isSuperUser ? 'בוטל סופר־יוזר' : 'נקבע כסופר־יוזר');
                    } catch (e) {
                      setToast(e instanceof Error ? e.message : 'נכשל');
                    }
                  }}
                  style={smallBtn(u.isSuperUser ? '#9B8E7E' : '#3D352C')}
                  title="הפעלת/ביטול סופר־יוזר"
                >
                  {u.isSuperUser ? 'בטלי סופר' : 'סמני סופר'}
                </button>
                {!isSelf && (
                  <button onClick={() => openDelete(u)} style={smallBtn('#C25548')} title="מחקי">
                    🗑
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function PlanPicker({
  initial,
  onChange,
}: {
  initial: Plan;
  onChange: (p: Plan) => void;
}) {
  const [picked, setPicked] = useState<Plan>(initial);
  const opts: { id: Plan; label: string; desc: string }[] = [
    { id: 'free', label: 'חינם', desc: '30 קרדיטים בחודש' },
    { id: 'pro', label: 'Pro', desc: '500 קרדיטים בחודש' },
    { id: 'advanced', label: 'Advanced', desc: '3,000 קרדיטים בחודש' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {opts.map((o) => (
        <button
          key={o.id}
          onClick={() => {
            setPicked(o.id);
            onChange(o.id);
          }}
          style={{
            padding: 14,
            borderRadius: 12,
            border: picked === o.id ? '2px solid #5C7AA8' : '1px solid #EFE7DA',
            background: picked === o.id ? '#E5EFF8' : '#FFF',
            color: '#3D352C',
            cursor: 'pointer',
            fontFamily: 'inherit',
            textAlign: 'right',
          }}
        >
          <div style={{ fontWeight: 800 }}>{o.label}</div>
          <div style={{ fontSize: 12, color: '#7A6651', marginTop: 2 }}>{o.desc}</div>
        </button>
      ))}
      <div style={{ fontSize: 11, color: '#9B8E7E' }}>
        החלפת תוכנית מאפסת את הספירה החודשית.
      </div>
    </div>
  );
}

function showTempPasswordModal(
  setModal: ModalSetter,
  name: string,
  pwd: string,
  setToast: ToastSetter,
) {
  setModal({
    title: `סיסמה זמנית עבור ${name}`,
    content: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 13, color: '#7A6651', lineHeight: 1.6 }}>
          העבירי סיסמה זו ל{name}. הסיסמה נשמרה כסיסמה זמנית בחשבון.
        </div>
        <div
          style={{
            padding: 14,
            background: '#FAF6EF',
            border: '1px dashed #EFE7DA',
            borderRadius: 12,
            fontFamily: 'monospace',
            fontSize: 22,
            fontWeight: 800,
            color: '#3D352C',
            textAlign: 'center',
            letterSpacing: 4,
          }}
        >
          {pwd}
        </div>
      </div>
    ),
    footer: (
      <>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(pwd);
              setToast('הסיסמה הועתקה');
            } catch {
              setToast('הההעתקה נכשלה — סמני וידנית');
            }
          }}
          style={primaryBtn('#5C7AA8')}
        >
          העתיקי
        </button>
        <button onClick={() => setModal(null)} style={primaryBtn('#3D352C')}>
          סגרי
        </button>
      </>
    ),
  });
}

// ----------------- PROMOS TAB -----------------

function PromosTab({
  setModal,
  setToast,
  isMobile,
}: {
  setModal: ModalSetter;
  setToast: ToastSetter;
  isMobile: boolean;
}) {
  const promos = useQuery(api.admin.listPromoCodes, {});
  const createPromo = useMutation(api.admin.createPromoCode);
  const togglePromo = useMutation(api.admin.togglePromoCode);
  const deletePromo = useMutation(api.admin.deletePromoCode);

  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [credits, setCredits] = useState(10);
  const [expiry, setExpiry] = useState('');
  const [maxRed, setMaxRed] = useState<number | ''>('');

  const submit = async () => {
    try {
      await createPromo({
        code: code.trim().toUpperCase(),
        description: description.trim() || undefined,
        creditsAmount: credits,
        expiresAt: expiry ? new Date(expiry).getTime() : undefined,
        maxRedemptions: maxRed === '' ? undefined : Number(maxRed),
      });
      setToast(`הקוד ${code.toUpperCase()} נוצר`);
      setCode('');
      setDescription('');
      setCredits(10);
      setExpiry('');
      setMaxRed('');
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'יצירת קוד נכשלה');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Card style={{ padding: 18 }}>
        <div style={{ fontWeight: 800, color: '#3D352C', fontSize: 16, marginBottom: 12 }}>
          צרי קוד פרומו
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap: 10,
          }}
        >
          <Field label="קוד">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="WELCOME10"
              style={inputStyle}
            />
          </Field>
          <Field label="כמות קרדיטים">
            <input
              type="number"
              min={1}
              value={credits}
              onChange={(e) => setCredits(Math.max(1, Number(e.target.value) || 0))}
              style={inputStyle}
            />
          </Field>
          <Field label="תיאור (אופציונלי)">
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="קמפיין רישום"
              style={inputStyle}
            />
          </Field>
          <Field label="תפוגה (אופציונלי)">
            <input
              type="date"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              style={inputStyle}
            />
          </Field>
          <Field label="מקס׳ מימושים (אופציונלי)">
            <input
              type="number"
              min={1}
              value={maxRed}
              onChange={(e) =>
                setMaxRed(e.target.value === '' ? '' : Math.max(1, Number(e.target.value) || 0))
              }
              placeholder="ללא הגבלה"
              style={inputStyle}
            />
          </Field>
        </div>
        <div style={{ marginTop: 12 }}>
          <button
            onClick={submit}
            disabled={!code.trim() || credits <= 0}
            style={{
              ...primaryBtn('#3D352C'),
              opacity: !code.trim() || credits <= 0 ? 0.5 : 1,
              cursor: !code.trim() || credits <= 0 ? 'not-allowed' : 'pointer',
            }}
          >
            צרי קוד
          </button>
        </div>
      </Card>

      {!promos && <div style={{ padding: 20, color: '#9B8E7E' }}>טוען…</div>}
      {promos && promos.length === 0 && (
        <Card style={{ padding: 24, textAlign: 'center', color: '#7A6651' }}>
          אין עדיין קודים. צרי קוד ראשון מעלה.
        </Card>
      )}
      {promos &&
        promos.map((p) => (
          <Card key={p.id} style={{ padding: 18 }}>
            <div
              style={{
                display: 'flex',
                gap: 10,
                alignItems: 'center',
                flexWrap: 'wrap',
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  fontFamily: 'monospace',
                  fontWeight: 800,
                  fontSize: 18,
                  color: '#3D352C',
                  letterSpacing: 2,
                  background: '#FAF6EF',
                  border: '1px solid #EFE7DA',
                  borderRadius: 10,
                  padding: '4px 12px',
                }}
              >
                {p.code}
              </div>
              <Pill
                size="sm"
                bg={p.isActive ? '#E0F0E5' : '#EFE7DA'}
                color={p.isActive ? '#5BA987' : '#7A6651'}
              >
                {p.isActive ? 'פעיל' : 'מושבת'}
              </Pill>
              {p.isExpired && (
                <Pill size="sm" bg="#FBE0DC" color="#9B3B22">פג תוקף</Pill>
              )}
              {p.isExhausted && (
                <Pill size="sm" bg="#FBE0DC" color="#9B3B22">מומש במלואו</Pill>
              )}
              <Pill size="sm" bg="#FCEBE0" color="#A85D3D">
                +{p.creditsAmount} קרדיטים
              </Pill>
            </div>
            {p.description && (
              <div style={{ fontSize: 13, color: '#7A6651', marginBottom: 8 }}>
                {p.description}
              </div>
            )}
            <div style={{ fontSize: 12, color: '#9B8E7E', marginBottom: 12 }}>
              מימושים: {p.redemptionCount}
              {p.maxRedemptions != null ? ` / ${p.maxRedemptions}` : ''} ·{' '}
              {p.expiresAt
                ? `פג ב-${new Date(p.expiresAt).toLocaleDateString('he-IL')}`
                : 'בלי תאריך תפוגה'}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={async () => {
                  try {
                    await togglePromo({ promoId: p.id as Id<'promoCodes'>, isActive: !p.isActive });
                    setToast(p.isActive ? 'הקוד הושבת' : 'הקוד הופעל');
                  } catch (e) {
                    setToast(e instanceof Error ? e.message : 'נכשל');
                  }
                }}
                style={smallBtn(p.isActive ? '#9B8E7E' : '#5BA987')}
              >
                {p.isActive ? 'השבתי' : 'הפעילי'}
              </button>
              <button
                onClick={async () => {
                  try {
                    await deletePromo({ promoId: p.id as Id<'promoCodes'> });
                    setToast('הקוד נמחק');
                  } catch (e) {
                    setToast(e instanceof Error ? e.message : 'נכשל');
                  }
                }}
                style={smallBtn('#C25548')}
              >
                🗑 מחקי
              </button>
            </div>
          </Card>
        ))}
    </div>
  );
}

// ----------------- helpers -----------------

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: 10,
  borderRadius: 10,
  border: '1px solid #EFE7DA',
  background: '#FAF6EF',
  fontFamily: 'inherit',
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
  color: '#3D352C',
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ fontSize: 11, color: '#7A6651', fontWeight: 700 }}>{label}</div>
      {children}
    </div>
  );
}

const cancelBtn: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  fontWeight: 600,
  color: '#7A6651',
  cursor: 'pointer',
  fontFamily: 'inherit',
  padding: '10px 14px',
};

function primaryBtn(color: string): React.CSSProperties {
  return {
    background: color,
    color: '#FFF',
    border: 'none',
    padding: '10px 18px',
    borderRadius: 12,
    fontWeight: 800,
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 14,
  };
}

function smallBtn(color: string): React.CSSProperties {
  return {
    background: color,
    color: '#FFF',
    border: 'none',
    padding: '6px 12px',
    borderRadius: 10,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 12,
  };
}
