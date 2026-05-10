import React, { useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Card } from '~/components/ui/Card';
import { Avatar } from '~/components/ui/Avatar';
import { Icon } from '~/components/ui/Icon';
import { Modal } from '~/components/ui/Modal';
import { useGanStore } from '~/utils/ganStore';
import { Child, UserProfile } from '~/types';
import { CreditStatus } from '~/components/ai/CreditStatus';
import { DailyAiUsage } from '~/components/ai/DailyAiUsage';
import { useMutation } from 'convex/react';

export const Route = createFileRoute('/settings')({
  component: SettingsScreen,
});

const AVATARS = ["🐰", "🐼", "🦊", "🐯", "🐶", "🐱", "🐨", "🐸", "🐵", "🐧", "🦉", "🦋", "🦄", "🦖", "🐳", "🦁", "🦒", "🐙", "🐢", "🐌"];

function getHebrewYearStr(year: number) {
  let hYear = year % 1000;
  let res = '';
  if (hYear >= 400) { res += 'ת'; hYear -= 400; }
  if (hYear >= 400) { res += 'ת'; hYear -= 400; }
  if (hYear >= 300) { res += 'ש'; hYear -= 300; }
  if (hYear >= 200) { res += 'ר'; hYear -= 200; }
  if (hYear >= 100) { res += 'ק'; hYear -= 100; }
  
  if (hYear === 15) { res += 'טו'; hYear -= 15; }
  else if (hYear === 16) { res += 'טז'; hYear -= 16; }
  else {
    if (hYear >= 90) { res += 'צ'; hYear -= 90; }
    else if (hYear >= 80) { res += 'פ'; hYear -= 80; }
    else if (hYear >= 70) { res += 'ע'; hYear -= 70; }
    else if (hYear >= 60) { res += 'ס'; hYear -= 60; }
    else if (hYear >= 50) { res += 'נ'; hYear -= 50; }
    else if (hYear >= 40) { res += 'מ'; hYear -= 40; }
    else if (hYear >= 30) { res += 'ל'; hYear -= 30; }
    else if (hYear >= 20) { res += 'כ'; hYear -= 20; }
    else if (hYear >= 10) { res += 'י'; hYear -= 10; }
  }
  
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  res += ones[hYear];
  
  if (res.length > 1) {
    res = res.slice(0, -1) + '״' + res.slice(-1);
  } else {
    res += '׳';
  }
  return res;
}

const generateYears = () => {
  const currentGregorianYear = new Date().getFullYear();
  const hebrewFormatter = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { year: 'numeric' });
  const hebrewYears = [];
  const gregorianYears = [];

  for (let i = 0; i < 7; i++) {
    const yearNum = currentGregorianYear + i;
    gregorianYears.push(`${yearNum}-${yearNum + 1}`);

    const dateInYear = new Date(yearNum, 9, 1); // Oct 1st ensures it falls in the new Hebrew year
    const hYearNumeric = parseInt(hebrewFormatter.format(dateInYear).replace(/\D/g, ''), 10);
    hebrewYears.push(getHebrewYearStr(hYearNumeric));
  }
  return { hebrewYears, gregorianYears };
};

const { hebrewYears, gregorianYears } = generateYears();

function SettingsScreen() {
  const { children, kindergarten, domains, setToast, createChild, updateChild, updateKindergarten, createDomain, addSkill, toggleHiddenSkill, updateSkillAges, profile } = useGanStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'kids' | 'kindergarten' | 'mapping' | 'ai'>('profile');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#billing') {
      setActiveTab('ai');
    }
  }, []);
  
  // Child Modal State
  const [childModalOpen, setChildModalOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const [childForm, setChildForm] = useState({ 
    name: '', 
    inputType: 'age' as 'age' | 'year', 
    age: 4, 
    birthYear: new Date().getFullYear() - 4,
    avatar: '🐰'
  });

  // Kindergarten Modal State
  const [localKgData, setLocalKgData] = useState({
    name: kindergarten.name,
    teacher: kindergarten.teacher,
    yearStart: kindergarten.yearStart || hebrewYears[0],
    gregorianYear: gregorianYears[0],
    maxChildren: 22
  });
  const [kgModalOpen, setKgModalOpen] = useState(false);
  const [kgForm, setKgForm] = useState({ ...localKgData });

  // Update local data if the store loads later
  React.useEffect(() => {
    if (kindergarten.name) {
      setLocalKgData(prev => ({
        ...prev,
        name: kindergarten.name,
        teacher: kindergarten.teacher || prev.teacher,
        yearStart: kindergarten.yearStart || prev.yearStart
      }));
    }
  }, [kindergarten.name, kindergarten.teacher, kindergarten.yearStart]);

  const openAddChild = () => {
    setEditingChild(null);
    const randomAvatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    setChildForm({ 
      name: '', 
      inputType: 'age', 
      age: 4, 
      birthYear: new Date().getFullYear() - 4,
      avatar: randomAvatar
    });
    setChildModalOpen(true);
  };

  const openEditChild = (child: Child) => {
    setEditingChild(child);
    setChildForm({ 
      name: child.name, 
      inputType: 'age', 
      age: child.age, 
      birthYear: new Date().getFullYear() - child.age,
      avatar: child.avatar || '🐰'
    });
    setChildModalOpen(true);
  };

  const saveChild = async () => {
    if (!childForm.name.trim()) {
      setToast("יש להזין שם ילד/ה ⚠️");
      return;
    }
    const finalAge = childForm.inputType === 'year' ? new Date().getFullYear() - childForm.birthYear : childForm.age;
    
    if (editingChild) {
      if (updateChild) {
        await updateChild({ 
          childId: editingChild.id, 
          firstName: childForm.name, 
          age: finalAge,
          avatar: childForm.avatar 
        });
      }
      setToast(`${childForm.name} עודכן/ה בהצלחה! 🎈`);
    } else {
      if (createChild) {
        await createChild({ 
          firstName: childForm.name, 
          age: finalAge,
          gender: "f", // default gender for MVP
          color: "#E8A845", // default color
          avatar: childForm.avatar
        });
      }
      setToast(`${childForm.name} נוספ/ה בהצלחה! 🎈`);
    }
    setChildModalOpen(false);
  };

  const openEditKg = () => {
    setKgForm({ ...localKgData });
    setKgModalOpen(true);
  };

  const saveKindergarten = () => {
    setLocalKgData({ ...kgForm });
    if (updateKindergarten) updateKindergarten(kgForm);
    setToast(`פרטי הגן עודכנו בהצלחה! 🏫`);
    setKgModalOpen(false);
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, margin: "0 0 6px" }}>הגדרות</h1>
      <div style={{ color: "#7A6651", marginBottom: 22 }}>ניהול ילדי הגן והעדפות אישיות</div>

      {/* Tabs Navigation */}
      <div style={{
        display: 'flex',
        gap: 8,
        marginBottom: 20,
        background: '#EFE7DA',
        padding: 4,
        borderRadius: 14,
        width: 'fit-content',
        flexWrap: 'wrap',
      }}>
        <button
          onClick={() => setActiveTab('profile')}
          style={{
            padding: '10px 24px',
            borderRadius: 11,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: 14,
            fontFamily: 'inherit',
            background: activeTab === 'profile' ? '#FFF' : 'transparent',
            color: activeTab === 'profile' ? '#3D352C' : '#7A6651',
            boxShadow: activeTab === 'profile' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon name="users" size={16} /> פרופיל
        </button>
        <button
          onClick={() => setActiveTab('kids')}
          style={{
            padding: '10px 24px',
            borderRadius: 11,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: 14,
            fontFamily: 'inherit',
            background: activeTab === 'kids' ? '#FFF' : 'transparent',
            color: activeTab === 'kids' ? '#3D352C' : '#7A6651',
            boxShadow: activeTab === 'kids' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <Icon name="users" size={16} /> ילדי הגן
        </button>
        <button 
          onClick={() => setActiveTab('kindergarten')}
          style={{
            padding: '10px 24px',
            borderRadius: 11,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: 14,
            fontFamily: 'inherit',
            background: activeTab === 'kindergarten' ? '#FFF' : 'transparent',
            color: activeTab === 'kindergarten' ? '#3D352C' : '#7A6651',
            boxShadow: activeTab === 'kindergarten' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <Icon name="home" size={16} /> פרטי הגן
        </button>
        <button 
          onClick={() => setActiveTab('mapping')}
          style={{
            padding: '10px 24px',
            borderRadius: 11,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: 14,
            fontFamily: 'inherit',
            background: activeTab === 'mapping' ? '#FFF' : 'transparent',
            color: activeTab === 'mapping' ? '#3D352C' : '#7A6651',
            boxShadow: activeTab === 'mapping' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <Icon name="book" size={16} /> תחומי מיפוי
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          style={{
            padding: '10px 24px',
            borderRadius: 11,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: 14,
            fontFamily: 'inherit',
            background: activeTab === 'ai' ? '#FFF' : 'transparent',
            color: activeTab === 'ai' ? '#3D352C' : '#7A6651',
            boxShadow: activeTab === 'ai' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon name="sparkle" size={16} /> AI וקרדיטים
        </button>
      </div>

      {activeTab === 'profile' ? (
        <ProfileCard profile={profile} />
      ) : activeTab === 'kids' ? (
        <Card style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>ילדי הגן ({children.length})</h3>
            <button onClick={openAddChild} style={{
              padding: "10px 18px", borderRadius: 12, background: "#3D352C", color: "#FFF", border: "none", cursor: "pointer", fontWeight: 700
            }}>הוסיפי ילד/ה</button>
          </div>

          <div style={{ 
            display: "flex", 
            flexDirection: "column", 
            gap: 8, 
            maxHeight: "calc(100vh - 340px)", 
            overflowY: "auto",
            paddingRight: 6,
            marginRight: -6
          }}>
            {children.map(c => (
              <div key={c.id} style={{
                padding: 12, borderRadius: 12, background: "#FAF6EF",
                display: "flex", alignItems: "center", gap: 12,
              }}>
                <Avatar child={c} size={40} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: "#9B8E7E" }}>גיל {c.age}</div>
                </div>
                <button onClick={() => openEditChild(c)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7A6651' }}>
                  <Icon name="edit" size={20} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      ) : activeTab === 'kindergarten' ? (
        <Card style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>פרטי הגן</h3>
            <button onClick={openEditKg} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7A6651' }}>
              <Icon name="edit" size={20} />
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
            <Field label="שם הגן" value={localKgData.name} />
            <Field label="גננת" value={localKgData.teacher} />
            <Field label="שנת לימודים" value={localKgData.yearStart} />
            <Field label="שנתון לועזי" value={localKgData.gregorianYear} />
            <Field label="מספר ילדים מקסימלי" value={localKgData.maxChildren.toString()} />
          </div>
          <button onClick={openEditKg} style={{ 
            marginTop: 20, padding: '12px 20px', borderRadius: 12, background: '#3D352C', 
            color: '#FFF', border: 'none', cursor: 'pointer', fontWeight: 700 
          }}>
            עדכני פרטי גן
          </button>
        </Card>
      ) : activeTab === 'mapping' ? (
        <MappingConfig
          onAddDomain={async (d) => {
            await createDomain(d);
            setToast("תחום חדש נוסף בהצלחה!");
          }}
          onAddSkill={async (domainId, name, ages) => {
            await addSkill({ domainId, name, ages, order: 0 });
            setToast(`המיומנות ${name} נוספה בהצלחה!`);
          }}
          toggleHiddenSkill={toggleHiddenSkill}
          updateSkillAges={updateSkillAges}
        />
      ) : (
        <div id="billing" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <CreditStatus />
          <PromoRedeemCard />
          <DailyAiUsage />
          <Card style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Icon name="sparkle" size={16} color="#A85D3D" />
              <div style={{ fontWeight: 800, color: '#3D352C', fontSize: 15 }}>
                שדרגי את חוויית ה‑AI
              </div>
            </div>
            <div style={{ fontSize: 13, color: '#7A6651', lineHeight: 1.7, marginBottom: 12 }}>
              הקרדיטים מתחדשים ב‑1 לכל חודש. שדרוג לתוכניות Pro או Advanced פותח 500/3,000 קרדיטים בחודש,
              פעילויות מותאמות אישית לכל ילד, ופלטפורמה מורחבת לדוחות ויצוא.
            </div>
            <button
              onClick={() => setToast('שדרוג יושק בקרוב — שמרי את העניין שלך 💌')}
              style={{
                background: '#3D352C',
                color: '#FFF',
                border: 'none',
                padding: '12px 18px',
                borderRadius: 14,
                fontWeight: 800,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 14,
              }}
            >
              שדרגי לתוכנית Pro
            </button>
          </Card>
        </div>
      )}

      {/* Child Modal */}
      <Modal 
        isOpen={childModalOpen} 
        onClose={() => setChildModalOpen(false)}
        title={editingChild ? "עריכת פרטי ילד/ה" : "הוספת ילד/ה חדש/ה"}
        footer={
          <>
            <button onClick={() => setChildModalOpen(false)} style={{ padding: "10px 18px", borderRadius: 12, background: "transparent", color: "#7A6651", border: "none", cursor: "pointer", fontWeight: 600 }}>ביטול</button>
            <button onClick={saveChild} style={{ padding: "10px 18px", borderRadius: 12, background: "#3D352C", color: "#FFF", border: "none", cursor: "pointer", fontWeight: 700 }}>שמירה</button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Avatar Selection */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#FFF", border: "2px solid #EFE7DA", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>
              {childForm.avatar}
            </div>
            <div style={{ 
              display: "flex", 
              gap: 6, 
              flexWrap: "wrap", 
              justifyContent: "center", 
              maxWidth: 280,
              maxHeight: 120,
              overflowY: 'auto',
              padding: 4,
              borderRadius: 12,
              border: '1px solid #EFE7DA'
            }}>
              {AVATARS.map(a => (
                <button 
                  key={a} 
                  onClick={() => setChildForm({...childForm, avatar: a})}
                  style={{ 
                    width: 36, height: 36, borderRadius: "50%", border: "none", 
                    background: childForm.avatar === a ? "#3D352C" : "#FAF6EF", 
                    fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    opacity: childForm.avatar === a ? 1 : 0.7
                  }}
                >{a}</button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#7A6651", marginBottom: 6 }}>שם הילד/ה</label>
            <input value={childForm.name} onChange={e => setChildForm({...childForm, name: e.target.value})} placeholder="לדוגמה: נועה" style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid #EFE7DA", outline: "none", fontSize: 15 }} />
          </div>
          
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#7A6651", marginBottom: 6 }}>שיטת חישוב גיל</label>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setChildForm({...childForm, inputType: 'age'})} style={{ flex: 1, padding: "10px", borderRadius: 10, background: childForm.inputType === 'age' ? "#EFE7DA" : "#FAF6EF", border: "1px solid", borderColor: childForm.inputType === 'age' ? "#D9CFBE" : "transparent", cursor: "pointer", fontWeight: 600, color: "#5C4F42" }}>לפי גיל (3,4,5)</button>
              <button onClick={() => setChildForm({...childForm, inputType: 'year'})} style={{ flex: 1, padding: "10px", borderRadius: 10, background: childForm.inputType === 'year' ? "#EFE7DA" : "#FAF6EF", border: "1px solid", borderColor: childForm.inputType === 'year' ? "#D9CFBE" : "transparent", cursor: "pointer", fontWeight: 600, color: "#5C4F42" }}>לפי שנתון</button>
            </div>
          </div>

          {childForm.inputType === 'age' ? (
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#7A6651", marginBottom: 6 }}>גיל נוכחי</label>
              <select value={childForm.age} onChange={e => setChildForm({...childForm, age: Number(e.target.value)})} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid #EFE7DA", outline: "none", fontSize: 15, background: "#FFF" }}>
                <option value={3}>גיל 3</option><option value={4}>גיל 4</option><option value={5}>גיל 5</option>
              </select>
            </div>
          ) : (
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#7A6651", marginBottom: 6 }}>שנת לידה (שנתון)</label>
              <input type="number" value={childForm.birthYear} onChange={e => setChildForm({...childForm, birthYear: Number(e.target.value)})} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid #EFE7DA", outline: "none", fontSize: 15 }} />
              <div style={{ marginTop: 6, fontSize: 12, color: "#9B8E7E" }}>גיל מחושב: {new Date().getFullYear() - childForm.birthYear}</div>
            </div>
          )}
        </div>
      </Modal>

      {/* Kindergarten Modal */}
      <Modal
        isOpen={kgModalOpen}
        onClose={() => setKgModalOpen(false)}
        title="עריכת פרטי גן"
        footer={
          <>
            <button onClick={() => setKgModalOpen(false)} style={{ padding: "10px 18px", borderRadius: 12, background: "transparent", color: "#7A6651", border: "none", cursor: "pointer", fontWeight: 600 }}>ביטול</button>
            <button onClick={saveKindergarten} style={{ padding: "10px 18px", borderRadius: 12, background: "#3D352C", color: "#FFF", border: "none", cursor: "pointer", fontWeight: 700 }}>שמירה</button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#7A6651", marginBottom: 6 }}>שם הגן</label>
            <input value={kgForm.name} onChange={e => setKgForm({...kgForm, name: e.target.value})} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid #EFE7DA", outline: "none", fontSize: 15 }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#7A6651", marginBottom: 6 }}>גננת</label>
            <input value={kgForm.teacher} onChange={e => setKgForm({...kgForm, teacher: e.target.value})} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid #EFE7DA", outline: "none", fontSize: 15 }} />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#7A6651", marginBottom: 6 }}>שנת לימודים (עברית)</label>
              <select value={kgForm.yearStart} onChange={e => setKgForm({...kgForm, yearStart: e.target.value})} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid #EFE7DA", outline: "none", fontSize: 15, background: "#FFF" }}>
                {hebrewYears.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#7A6651", marginBottom: 6 }}>שנתון לועזי</label>
              <select value={kgForm.gregorianYear} onChange={e => setKgForm({...kgForm, gregorianYear: e.target.value})} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid #EFE7DA", outline: "none", fontSize: 15, background: "#FFF" }}>
                {gregorianYears.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#7A6651", marginBottom: 6 }}>מספר ילדים מקסימלי</label>
            <select value={kgForm.maxChildren} onChange={e => setKgForm({...kgForm, maxChildren: Number(e.target.value)})} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid #EFE7DA", outline: "none", fontSize: 15, background: "#FFF" }}>
              {Array.from({ length: 45 }, (_, i) => i + 1).map(n => (
                <option key={n} value={n}>{n} ילדים</option>
              ))}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function MappingConfig({ 
  onAddDomain, 
  onAddSkill,
  toggleHiddenSkill,
  updateSkillAges
}: { 
  onAddDomain: (d: any) => Promise<void>, 
  onAddSkill: (dId: string, name: string, ages: number[]) => Promise<void>,
  toggleHiddenSkill?: (skillId: string, hide: boolean) => void,
  updateSkillAges?: (skillId: string, ages: number[]) => void
}) {
  const [domainModal, setDomainModal] = useState(false);
  const [skillModal, setSkillModal] = useState<{ domainId: string, domainName: string } | null>(null);
  const [newDomain, setNewDomain] = useState({ name: '', icon: '🧠', color: '#F4B08C', bg: '#FCEBE0' });
  const [newSkill, setNewSkill] = useState({ name: '', ages: [3, 4, 5] });

  // Use a separate query to fetch ALL skills (including hidden ones) for settings
  const { kindergartenId } = useGanStore();
  const domainsRaw = useQuery(api.domains.listWithSkills, kindergartenId ? { kindergartenId: kindergartenId as any, includeHidden: true } : 'skip');
  const allDomains = domainsRaw || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>תחומי המיפוי של הגן</h3>
        <button onClick={() => setDomainModal(true)} style={{
          padding: "8px 16px", borderRadius: 10, background: "#3D352C", color: "#FFF", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13
        }}>+ תחום חדש</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
        {allDomains.map((d: any) => (
          <Card key={d._id} style={{ padding: 16, border: `1px solid ${d.color}22` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>{d.icon}</span>
                <div style={{ fontWeight: 800, fontSize: 16 }}>{d.name}</div>
              </div>
              <button onClick={() => setSkillModal({ domainId: d._id, domainName: d.name })} style={{
                background: 'none', border: 'none', color: d.color, fontWeight: 700, cursor: 'pointer', fontSize: 12
              }}>+ הוספת מיומנות</button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {d.rawSkills?.map((s: any) => {
                return (
                  <div key={s.id} style={{ 
                    padding: '8px 12px', borderRadius: 10, background: s.isHidden ? '#f5f5f5' : '#FFF', border: '1px solid #EFE7DA', 
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: s.isHidden ? 0.6 : 1
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: s.isHidden ? '#bbb' : '#5C4F42' }}>{s.name}</span>
                      {(s.isCustom || s.isHidden) && (
                        <button 
                          onClick={() => toggleHiddenSkill?.(s.id, !s.isHidden)}
                          style={{ 
                            background: 'none', border: 'none', cursor: 'pointer', color: s.isHidden ? '#888' : '#d9534f', fontSize: 14, padding: 0
                          }}
                          title={s.isHidden ? "הצג מיומנות" : "הסתר מיומנות"}
                        >
                          {s.isHidden ? '👁️' : '❌'}
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 4 }}>
                      {[3, 4, 5].map(age => {
                        const hasAge = s.ages.includes(age);
                        return (
                          <button 
                            key={age}
                            onClick={() => {
                              const newAges = hasAge ? s.ages.filter((a: number) => a !== age) : [...s.ages, age].sort();
                              updateSkillAges?.(s.id, newAges);
                            }}
                            style={{
                              width: 28, height: 28, borderRadius: 6, border: 'none', cursor: 'pointer',
                              background: hasAge ? '#3D352C' : '#FAF6EF',
                              color: hasAge ? '#FFF' : '#C4B4A1',
                              fontWeight: 700, fontSize: 12,
                              transition: 'all 0.2s',
                              boxShadow: hasAge ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
                            }}
                            title={hasAge ? `הסר מגיל ${age}` : `הוסף לגיל ${age}`}
                          >
                            {age}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={domainModal} onClose={() => setDomainModal(false)} title="הוספת תחום מיפוי חדש">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#7A6651', marginBottom: 6 }}>שם התחום</label>
            <input value={newDomain.name} onChange={e => setNewDomain({...newDomain, name: e.target.value})} placeholder="לדוגמה: מוזיקה" style={{ width: '100%', padding: '12px', borderRadius: 12, border: '1px solid #EFE7DA' }} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#7A6651', marginBottom: 6 }}>אייקון</label>
              <input value={newDomain.icon} onChange={e => setNewDomain({...newDomain, icon: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: 12, border: '1px solid #EFE7DA', textAlign: 'center' }} />
            </div>
            <div style={{ flex: 2 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#7A6651', marginBottom: 6 }}>צבע מזהה</label>
              <input type="color" value={newDomain.color} onChange={e => setNewDomain({...newDomain, color: e.target.value})} style={{ width: '100%', padding: '4px', height: 44, borderRadius: 12, border: '1px solid #EFE7DA', cursor: 'pointer' }} />
            </div>
          </div>
          <button onClick={async () => {
            await onAddDomain({ ...newDomain, slug: newDomain.name, order: domainsRaw?.length || 0 });
            setDomainModal(false);
          }} style={{ padding: '12px', borderRadius: 12, background: '#3D352C', color: '#FFF', fontWeight: 700, cursor: 'pointer', border: 'none' }}>צרי תחום חדש</button>
        </div>
      </Modal>

      <Modal isOpen={!!skillModal} onClose={() => setSkillModal(null)} title={`הוספת מיומנות ל${skillModal?.domainName}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#7A6651', marginBottom: 6 }}>שם המיומנות</label>
            <input value={newSkill.name} onChange={e => setNewSkill({...newSkill, name: e.target.value})} placeholder="לדוגמה: זיהוי מקצב" style={{ width: '100%', padding: '12px', borderRadius: 12, border: '1px solid #EFE7DA' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#7A6651', marginBottom: 6 }}>מתאים לגילאי</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {[3, 4, 5].map(age => (
                <button key={age} onClick={() => setNewSkill(prev => ({
                  ...prev,
                  ages: prev.ages.includes(age) ? prev.ages.filter(a => a !== age) : [...prev.ages, age]
                }))} style={{
                  flex: 1, padding: '10px', borderRadius: 10, cursor: 'pointer', fontWeight: 700,
                  background: newSkill.ages.includes(age) ? '#EFE7DA' : '#FAF6EF',
                  border: '1px solid', borderColor: newSkill.ages.includes(age) ? '#D9CFBE' : 'transparent'
                }}>{age}</button>
              ))}
            </div>
          </div>
          <button onClick={async () => {
            if (skillModal) await onAddSkill(skillModal.domainId, newSkill.name, newSkill.ages);
            setSkillModal(null);
            setNewSkill({ name: '', ages: [3, 4, 5] });
          }} style={{ padding: '12px', borderRadius: 12, background: '#3D352C', color: '#FFF', fontWeight: 700, cursor: 'pointer', border: 'none' }}>הוסף מיומנות</button>
        </div>
      </Modal>
    </div>
  );
}

function Field({ label, value }: { label: string, value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: "#9B8E7E", fontWeight: 600, marginBottom: 4 }}>{label}</div>
      <div style={{
        padding: "10px 14px", background: "#FAF6EF", borderRadius: 10,
        fontSize: 14, fontWeight: 600,
      }}>{value}</div>
    </div>
  );
}

const PROMO_ERROR_HE: Record<string, string> = {
  NOT_FOUND: 'הקוד לא נמצא',
  INACTIVE: 'הקוד אינו פעיל',
  EXPIRED: 'הקוד פג תוקף',
  EXHAUSTED: 'הקוד נוצל במלואו',
  ALREADY_REDEEMED: 'כבר מימשת קוד זה',
  NO_USER: 'לא נמצאה גננת פעילה',
};

const PLAN_LABEL_HE: Record<'free' | 'pro' | 'advanced', string> = {
  free: 'תוכנית חינם',
  pro: 'תוכנית Pro',
  advanced: 'תוכנית Advanced',
};

function ProfileCard({ profile }: { profile: UserProfile | null }) {
  if (!profile) {
    return (
      <Card style={{ padding: 24 }}>
        <div style={{ color: '#9B8E7E' }}>טוען פרופיל…</div>
      </Card>
    );
  }
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ').trim() || profile.firstName;
  const initials = fullName.slice(0, 1);
  return (
    <Card style={{ padding: 24, maxWidth: 720 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FCEBE0, #F4B08C)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: 26,
            color: '#A85D3D',
            border: '2px solid #FFF',
            boxShadow: '0 4px 12px rgba(168, 93, 61, 0.18)',
          }}
        >
          {initials}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#3D352C' }}>{fullName}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                background: profile.plan === 'advanced' ? '#EDE0F5' : profile.plan === 'pro' ? '#E5EFF8' : '#EFE7DA',
                color: profile.plan === 'advanced' ? '#8A5C8A' : profile.plan === 'pro' ? '#5C7AA8' : '#5C4F42',
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {PLAN_LABEL_HE[profile.plan]}
            </span>
            {profile.isSuperUser && (
              <span
                style={{
                  background: '#FCEBE0',
                  color: '#A85D3D',
                  padding: '4px 12px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                ✨ סופר־יוזר
              </span>
            )}
          </div>
        </div>
      </div>

      <ProfileField
        label="שם פרטי"
        value={profile.firstName}
        editable={false}
      />
      {profile.lastName && (
        <ProfileField label="שם משפחה" value={profile.lastName} editable={false} />
      )}

      <ProfileField
        label="כתובת מייל"
        value={profile.email}
        helper="המייל הוא המזהה הקבוע של החשבון ואינו ניתן לשינוי. במקרה של החלפת מייל יש ליצור חשבון חדש."
        locked
      />

      {profile.lastPasswordReset && (
        <div style={{ marginTop: 14, fontSize: 12, color: '#9B8E7E' }}>
          איפוס סיסמה אחרון:{' '}
          {new Date(profile.lastPasswordReset).toLocaleDateString('he-IL', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>
      )}
    </Card>
  );
}

function ProfileField({
  label,
  value,
  helper,
  locked,
  editable,
}: {
  label: string;
  value: string;
  helper?: string;
  locked?: boolean;
  editable?: boolean;
}) {
  return (
    <div style={{ marginTop: 14 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 12,
          color: '#7A6651',
          fontWeight: 700,
          marginBottom: 6,
        }}
      >
        {label}
        {locked && <span title="קבוע" style={{ fontSize: 12 }}>🔒</span>}
      </div>
      <div
        style={{
          padding: '12px 14px',
          background: '#FAF6EF',
          border: '1px solid #EFE7DA',
          borderRadius: 12,
          fontSize: 15,
          color: '#3D352C',
          fontWeight: 600,
          fontFamily: locked && label === 'כתובת מייל' ? 'monospace' : 'inherit',
          letterSpacing: locked && label === 'כתובת מייל' ? 0.3 : 0,
          opacity: editable === false || locked ? 0.95 : 1,
        }}
      >
        {value}
      </div>
      {helper && (
        <div style={{ marginTop: 6, fontSize: 11, color: '#9B8E7E', lineHeight: 1.6 }}>
          {helper}
        </div>
      )}
    </div>
  );
}

function PromoRedeemCard() {
  const { setToast } = useGanStore();
  const redeem = useMutation(api.admin.redeemPromoCode);
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const submit = async () => {
    if (!code.trim()) return;
    setError(null);
    setBusy(true);
    try {
      const res = await redeem({ code });
      if (res.ok) {
        setToast(`+${res.granted} קרדיטים נוספו לחשבון 🎉`);
        setCode('');
      } else {
        setError(PROMO_ERROR_HE[res.error] ?? 'מימוש הקוד נכשל');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'תקלה');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={{ padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <Icon name="sparkle" size={16} color="#5BA987" />
        <div style={{ fontWeight: 800, color: '#3D352C', fontSize: 15 }}>מימוש קוד פרומו</div>
      </div>
      <div style={{ fontSize: 13, color: '#7A6651', lineHeight: 1.6, marginBottom: 12 }}>
        קיבלת קוד? הקלידי אותו כאן כדי להוסיף קרדיטים לחשבון.
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="WELCOME10"
          onKeyDown={(e) => {
            if (e.key === 'Enter') void submit();
          }}
          style={{
            flex: 1,
            minWidth: 180,
            padding: 12,
            borderRadius: 10,
            border: '1px solid #EFE7DA',
            background: '#FAF6EF',
            fontFamily: 'monospace',
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: 2,
            color: '#3D352C',
            outline: 'none',
            textAlign: 'center',
          }}
        />
        <button
          onClick={submit}
          disabled={busy || !code.trim()}
          style={{
            background: busy || !code.trim() ? '#C9BBA6' : '#5BA987',
            color: '#FFF',
            border: 'none',
            padding: '12px 20px',
            borderRadius: 10,
            fontWeight: 800,
            cursor: busy || !code.trim() ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            fontSize: 14,
          }}
        >
          {busy ? 'בודקת…' : 'מימשי'}
        </button>
      </div>
      {error && (
        <div
          style={{
            marginTop: 10,
            padding: 10,
            background: '#FBE0DC',
            color: '#9B3B22',
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}
    </Card>
  );
}

