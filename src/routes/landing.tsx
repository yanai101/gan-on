import React from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Icon } from '~/components/ui/Icon';
import { Card } from '~/components/ui/Card';
import { Pill } from '~/components/ui/Pill';
import { useIsMobile } from '~/utils/hooks';

export const Route = createFileRoute('/landing')({
  component: LandingPage,
});

function LandingPage() {
  const isMobile = useIsMobile();

  return (
    <div style={{ fontFamily: 'inherit', color: '#3D352C', background: '#FFF' }}>
      {/* Navigation */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255,255,255,0.8)',
        backdropFilter: 'blur(10px)', borderBottom: '1px solid #EFE7DA',
        padding: '0 24px', height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/logo.png" alt="Logo" style={{ width: 44, height: 44, objectFit: 'contain' }} />
          <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: -0.5 }}>גן-און</div>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          {!isMobile && (
            <>
              <a href="#features" style={{ textDecoration: 'none', color: '#7A6651', fontWeight: 600, fontSize: 15 }}>יכולות</a>
              <a href="#benefits" style={{ textDecoration: 'none', color: '#7A6651', fontWeight: 600, fontSize: 15 }}>למה אנחנו?</a>
              <a href="#pricing" style={{ textDecoration: 'none', color: '#7A6651', fontWeight: 600, fontSize: 15 }}>מחירים</a>
            </>
          )}
          <Link to="/" style={{ textDecoration: 'none' }}>
            <button style={{
              background: '#3D352C', color: '#FFF', border: 'none', padding: '10px 24px',
              borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: 15
            }}>כניסה למערכת</button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ 
        padding: isMobile ? '40px 24px' : '80px 48px', 
        display: 'grid', 
        gridTemplateColumns: isMobile ? '1fr' : '1.1fr 0.9fr', 
        gap: 40,
        maxWidth: 1200,
        margin: '0 auto',
        alignItems: 'center'
      }}>
        <div>
          <Pill bg="#FCEBE0" color="#A85D3D" style={{ marginBottom: 16 }}>✨ הדור הבא של ניהול הגן כבר כאן</Pill>
          <h1 style={{ 
            fontSize: isMobile ? 38 : 56, 
            lineHeight: 1.1, 
            margin: '0 0 24px', 
            fontWeight: 800,
            letterSpacing: -1
          }}>
            להיות גננת במאה ה-21.<br /> 
            <span style={{ color: '#A85D3D' }}>חכם יותר, רגוע יותר.</span>
          </h1>
          <p style={{ fontSize: 18, color: '#7A6651', lineHeight: 1.6, marginBottom: 32, maxWidth: 500 }}>
            גן-און היא המערכת הראשונה שמשלבת מיפוי פדגוגי עמוק עם בינה מלאכותית, כדי לחסוך לך שעות של תכנון ולאפשר לך להתמקד במה שחשוב באמת — הילדים.
          </p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <button style={{
                background: '#3D352C', color: '#FFF', border: 'none', padding: '16px 36px',
                borderRadius: 14, fontWeight: 700, cursor: 'pointer', fontSize: 17,
                boxShadow: '0 10px 25px rgba(61,53,44,0.2)'
              }}>התחילי עכשיו בחינם</button>
            </Link>
            <button style={{
              background: '#FFF', color: '#3D352C', border: '2px solid #EFE7DA', padding: '16px 36px',
              borderRadius: 14, fontWeight: 700, cursor: 'pointer', fontSize: 17
            }}>צפי בדמו</button>
          </div>
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{
            position: 'absolute', inset: -20, background: '#E0F0E5', borderRadius: 40,
            zIndex: -1, transform: 'rotate(-2deg)'
          }} />
          <img 
            src="/landing-hero.png" 
            alt="Kindergarten Teacher" 
            style={{ 
              width: '100%', borderRadius: 32, boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
              display: 'block'
            }} 
          />
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" style={{ padding: '100px 24px', background: '#FFF' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 56 }}>איך זה עובד? ב-3 שלבים פשוטים</h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 40 }}>
            <Step 
              number="1" 
              title="ממפים בקליק" 
              desc="מזינים את שמות הילדים ומסמנים מיומנויות בסיסיות. המערכת כבר תדע להמשיך משם." 
            />
            <Step 
              number="2" 
              title="מקבלים המלצות" 
              desc="ה-AI מנתח את הפערים בגן ומציע לך פעילויות ממוקדות לקבוצות או לילדים בודדים." 
            />
            <Step 
              number="3" 
              title="מלמדים בראש שקט" 
              desc="ניגשים לפעילות כשאת יודעת בדיוק מה המטרה ואיך להתאים אותה לכל ילד." 
            />
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" style={{ 
        padding: '120px 24px', 
        position: 'relative',
        background: '#FAF6EF',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(/features-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.15,
          zIndex: 0
        }} />
        <div style={{ maxWidth: 1100, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontSize: 42, fontWeight: 800, marginBottom: 12 }}>כל מה שאת צריכה במקום אחד</h2>
          <div style={{ color: '#7A6651', fontSize: 20, marginBottom: 64 }}>נפרדות מהטבלאות הישנות והניירת — עוברות לעבודה חכמה</div>
          
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 32 }}>
            <FeatureCard 
              icon="sparkle" 
              title="תכנון פעילויות AI" 
              desc="מערכי פעילות מותאמים אישית לכל ילד וקבוצה, מבוססים על מיפוי פדגוגי ובשפה שלך."
              color="#A85D3D"
              bg="#FCEBE0"
            />
            <FeatureCard 
              icon="users" 
              title="מיפוי מיומנויות חכם" 
              desc="מעקב פשוט ומהיר אחרי התקדמות הילדים בכל תחומי הליבה: שפה, חשבון, רגשי וחברתי."
              color="#3D7A5C"
              bg="#E0F0E5"
            />
            <FeatureCard 
              icon="chart" 
              title="קבוצות למידה דינמיות" 
              desc="המערכת מזהה אוטומטית פערים וממליצה על קבוצות עבודה ממוקדות לכל מיומנות."
              color="#4578A8"
              bg="#E0ECF0"
            />
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" style={{ padding: '120px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: isMobile ? '1fr' : '1fr 1.2fr', 
          gap: 80,
          alignItems: 'center'
        }}>
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', width: '130%', height: '130%', background: 'radial-gradient(circle, #FCEBE0 0%, transparent 70%)', zIndex: -1 }} />
            <img 
              src="/logo.png" 
              alt="Logo Concept" 
              style={{ width: '85%', opacity: 1, filter: 'drop-shadow(0 20px 40px rgba(168,93,61,0.15))' }} 
            />
          </div>
          <div>
            <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 24 }}>מעבר למערכת ניהול — זו היועצת שלך</h2>
            <BenefitItem 
              title="שקט נפשי" 
              desc="תדעי בדיוק איפה כל ילד עומד, בלי לנחש ובלי לפספס אף אחד." 
            />
            <BenefitItem 
              title="חיסכון בזמן" 
              desc="תכנון פעילויות של שעה לוקח שניות. המערכת עוזרת לך להגיע מוכנה יותר." 
            />
            <BenefitItem 
              title="מקצועיות ללא פשרות" 
              desc="דוחות מסודרים להורים ולפיקוח בלחיצת כפתור אחת." 
            />
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section style={{ padding: '80px 24px', background: '#3D352C', color: '#FFF', textAlign: 'center' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>"</div>
          <p style={{ fontSize: 24, fontStyle: 'italic', lineHeight: 1.5, marginBottom: 24 }}>
            מאז שהתחלתי להשתמש בגן-און, המפגשים שלי עם קבוצות קטנות הפכו להרבה יותר אפקטיביים. אני מגיעה ממוקדת ויודעת בדיוק על מה כל ילד צריך לעבוד.
          </p>
          <div style={{ fontWeight: 700, fontSize: 18 }}>— מירי דוידסון, גננת חובה, תל אביב</div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" style={{ padding: '100px 24px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 12 }}>המסלול שמתאים לגן שלך</h2>
          <div style={{ color: '#7A6651', fontSize: 18, marginBottom: 48 }}>התחילי בחינם, שדרגי כשאת מוכנה ליותר</div>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 24 }}>
            <PricingCard 
              name="בסיסי" 
              price="0" 
              features={[
                'ייצור פעילות AI אחת ביום',
                'ללא אפשרות לדיוק הפרומפט',
                'מיפוי וניהול ידני',
                'עד 10 ילדים'
              ]} 
            />
            <PricingCard 
              name="מקצועי" 
              price="99" 
              popular 
              features={[
                'עד 5 משימות AI ביום',
                'דיוק ושכלול הפרומפט (Tuning)',
                'מיפוי לכל ילדי הגן',
                'יצירת קבוצות אוטומטית'
              ]} 
            />
            <PricingCard 
              name="מומחית" 
              price="179" 
              features={[
                'עד 10 משימות AI ביום',
                'דוחות פדגוגיים מתקדמים',
                'ניהול היסטוריה מלא',
                'תמיכה פדגוגית אישית'
              ]} 
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ padding: '100px 24px', background: '#FAF6EF' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 48, textAlign: 'center' }}>שאלות נפוצות</h2>
          <FaqItem 
            question="האם המידע על הילדים מאובטח?" 
            answer="בהחלט. הפרטיות היא מעל הכל. כל המידע נשמר בשרתים מאובטחים ומוצפנים, ורק לך יש גישה לנתוני הגן שלך." 
          />
          <FaqItem 
            question="האם האפליקציה עובדת גם מהטלפון?" 
            answer="כן, גן-און מותאמת באופן מלא לעבודה מהסמארטפון, מהטאבלט ומהמחשב, כדי שתוכלי לתעד ולתכנן מכל מקום בגן." 
          />
          <FaqItem 
            question="מה זה אומר 'דיוק הפרומפט' במסלול המקצועי?" 
            answer="זה אומר שתוכלי לבקש מה-AI לשנות או לשפר את הפעילות שהוא הציע (למשל: 'תעשה את זה יותר קצר' או 'תוסיף עוד שלב'), עד שתהיי מרוצה ב-100%." 
          />
          <FaqItem 
            question="האם אפשר לבטל את המנוי בכל עת?" 
            answer="בוודאי. אין התחייבות. ניתן לבטל את המנוי בסוף כל חודש בלחיצת כפתור פשוטה בהגדרות." 
          />
        </div>
      </section>

      {/* Final CTA */}
      <section style={{ padding: '100px 24px', textAlign: 'center', background: 'linear-gradient(135deg, #FAF6EF, #FCEBE0)' }}>
        <h2 style={{ fontSize: 42, fontWeight: 800, marginBottom: 16 }}>מוכנה לשדרג את הגן?</h2>
        <div style={{ fontSize: 20, color: '#7A6651', marginBottom: 40 }}>הצטרפי למאות גננות שכבר עובדות חכם יותר.</div>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <button style={{
            background: '#3D352C', color: '#FFF', border: 'none', padding: '18px 48px',
            borderRadius: 14, fontWeight: 700, cursor: 'pointer', fontSize: 20,
            boxShadow: '0 12px 30px rgba(61,53,44,0.3)'
          }}>התחילי עכשיו בחינם</button>
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ padding: '60px 24px', borderTop: '1px solid #EFE7DA', background: '#FFF' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 40 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <img src="/logo.png" alt="Logo" style={{ width: 32, height: 32, objectFit: 'contain' }} />
              <div style={{ fontWeight: 800, fontSize: 20 }}>גן-און</div>
            </div>
            <div style={{ color: '#9B8E7E', fontSize: 14 }}>© 2024 כל הזכויות שמורות לגן-און.</div>
          </div>
          <div style={{ display: 'flex', gap: 48 }}>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 16 }}>מוצר</div>
              <div style={{ color: '#7A6651', fontSize: 14, marginBottom: 8 }}>יכולות</div>
              <div style={{ color: '#7A6651', fontSize: 14, marginBottom: 8 }}>AI</div>
              <div style={{ color: '#7A6651', fontSize: 14 }}>אבטחת מידע</div>
            </div>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 16 }}>חברה</div>
              <div style={{ color: '#7A6651', fontSize: 14, marginBottom: 8 }}>עלינו</div>
              <div style={{ color: '#7A6651', fontSize: 14, marginBottom: 8 }}>בלוג</div>
              <div style={{ color: '#7A6651', fontSize: 14 }}>צור קשר</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Step({ number, title, desc }: { number: string, title: string, desc: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%', background: '#3D352C', color: '#FFF',
        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
        fontSize: 20, fontWeight: 800
      }}>{number}</div>
      <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 12 }}>{title}</h3>
      <p style={{ color: '#7A6651', lineHeight: 1.6, fontSize: 15 }}>{desc}</p>
    </div>
  );
}

function FaqItem({ question, answer }: { question: string, answer: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div style={{ marginBottom: 16, background: '#FFF', borderRadius: 16, overflow: 'hidden', border: '1px solid #EFE7DA' }}>
      <button 
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', padding: '20px 24px', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer',
          textAlign: 'right', fontWeight: 700, fontSize: 16, color: '#3D352C'
        }}
      >
        {question}
        <Icon name={open ? "chevron_up" : "chevron_down"} size={20} color="#9B8E7E" />
      </button>
      {open && (
        <div style={{ padding: '0 24px 20px', color: '#7A6651', fontSize: 15, lineHeight: 1.6 }}>
          {answer}
        </div>
      )}
    </div>
  );
}


function FeatureCard({ icon, title, desc, color, bg }: { icon: string, title: string, desc: string, color: string, bg: string }) {
  return (
    <Card hover style={{ padding: 32, textAlign: 'right', border: 'none', background: '#FFF' }}>
      <div style={{
        width: 56, height: 56, borderRadius: 16, background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24
      }}>
        <Icon name={icon} size={28} color={color} />
      </div>
      <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>{title}</h3>
      <p style={{ color: '#7A6651', lineHeight: 1.6, fontSize: 15 }}>{desc}</p>
    </Card>
  );
}

function BenefitItem({ title, desc }: { title: string, desc: string }) {
  return (
    <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
      <div style={{ marginTop: 4 }}>
        <Icon name="check" size={20} color="#3D7A5C" />
      </div>
      <div>
        <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{title}</div>
        <div style={{ color: '#7A6651', fontSize: 15, lineHeight: 1.5 }}>{desc}</div>
      </div>
    </div>
  );
}

function PricingCard({ name, price, features, popular }: { name: string, price: string, features: string[], popular?: boolean }) {
  return (
    <div style={{
      padding: 32, borderRadius: 24, background: popular ? '#3D352C' : '#FAF6EF',
      color: popular ? '#FFF' : '#3D352C',
      textAlign: 'center', position: 'relative',
      transform: popular ? 'scale(1.05)' : 'none',
      boxShadow: popular ? '0 20px 40px rgba(0,0,0,0.1)' : 'none',
      zIndex: popular ? 1 : 0
    }}>
      {popular && <div style={{
        position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
        background: '#A85D3D', color: '#FFF', padding: '4px 12px', borderRadius: 999,
        fontSize: 12, fontWeight: 700
      }}>הכי פופולרי</div>}
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{name}</div>
      <div style={{ fontSize: 42, fontWeight: 800, marginBottom: 24 }}>
        {price === 'מיוחד' ? price : `₪${price}`}
        {price !== 'מיוחד' && <span style={{ fontSize: 16, fontWeight: 500, color: popular ? '#B8B0A8' : '#9B8E7E' }}> / לחודש</span>}
      </div>
      <div style={{ textAlign: 'right', marginBottom: 32 }}>
        {features.map((f, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12, fontSize: 14 }}>
            <Icon name="check" size={16} color={popular ? '#FFF' : '#3D7A5C'} />
            {f}
          </div>
        ))}
      </div>
      <button style={{
        width: '100%', padding: '12px', borderRadius: 12, border: popular ? 'none' : '2px solid #EFE7DA',
        background: popular ? '#FFF' : 'transparent', color: popular ? '#3D352C' : '#3D352C',
        fontWeight: 700, cursor: 'pointer', fontSize: 15
      }}>בחרי במסלול זה</button>
    </div>
  );
}
