/// <reference types="vite/client" />
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  Link,
  useNavigate,
  useLocation
} from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import * as React from 'react'
import { ConvexProvider, ConvexReactClient } from 'convex/react'
import { DefaultCatchBoundary } from '~/components/DefaultCatchBoundary'
import { NotFound } from '~/components/NotFound'
import { SideNav } from '~/components/layout/SideNav'
import { Card } from '~/components/ui/Card'
import { Icon } from '~/components/ui/Icon'
import { Modal } from '~/components/ui/Modal'
import { Loader } from '~/components/ui/Loader'
import { useGanStore } from '~/utils/ganStore'
import { DevTeacherSwitcher } from '~/components/dev/DevTeacherSwitcher'
import { useIsMobile } from '~/utils/hooks'
import appCss from '~/styles/app.css?url'
import { seo } from '~/utils/seo'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      ...seo({
        title: 'גן-און | ניהול גן ילדים חכם',
        description: 'מערכת חכמה למיפוי ילדים, יצירת קבוצות למידה ופעילויות מותאמות.',
      }),
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.png' },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
})

// Single global client; URL comes from VITE_CONVEX_URL.
let convexClient: ConvexReactClient | null = null;
function getConvexClient() {
  if (typeof window === 'undefined') return null;
  if (!convexClient) {
    const url = (import.meta as any).env?.VITE_CONVEX_URL as string | undefined;
    if (!url) {
      console.error('VITE_CONVEX_URL is not set. Add it to .env.local.');
      return null;
    }
    convexClient = new ConvexReactClient(url);
  }
  return convexClient;
}

function RootComponent() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const [mounted, setMounted] = React.useState(false);
  const [client, setClient] = React.useState<ConvexReactClient | null>(null);

  React.useEffect(() => {
    setClient(getConvexClient());
    setMounted(true);
  }, []);

  const isLanding = location.pathname === '/landing';

  if (!mounted || !client) {
    return (
      <RootDocument>
        <Loader fullscreen />
      </RootDocument>
    );
  }

  return (
    <ConvexProvider client={client}>
      <RootDocument>
        <div style={{
          display: "flex",
          flexDirection: isLanding ? "column" : (isMobile ? "column" : "row-reverse"),
          width: "100%",
          minHeight: "100vh",
          background: isLanding ? "#FFF" : "#FAF6EF",
          color: "#3D352C",
          direction: "rtl",
        }}>
          {!isLanding && <SideNav />}
          <main style={{
            flex: 1,
            minWidth: 0,
            padding: isLanding ? 0 : (isMobile ? "20px 16px 100px" : "32px 40px 80px"),
            boxSizing: "border-box",
          }}>
            {isLanding ? (
              <Outlet />
            ) : (
              <AppGate>
                <Outlet />
              </AppGate>
            )}
          </main>
        </div>
        <SmartFillModal />
        <Toast />
        <GlobalModal />
        <DevTeacherSwitcher />
      </RootDocument>
    </ConvexProvider>
  );
}

function AppGate({ children }: { children: React.ReactNode }) {
  const { ready, kindergarten } = useGanStore();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (ready && !kindergarten.name && location.pathname !== '/settings') {
      navigate({ to: '/settings', replace: true });
    }
  }, [ready, kindergarten.name, location.pathname, navigate]);

  if (!ready) return <Loader />;
  return <>{children}</>;
}

function GlobalModal() {
  const { modal, setModal } = useGanStore();
  return (
    <Modal 
      isOpen={!!modal} 
      onClose={() => setModal(null)} 
      title={modal?.title || ""} 
      footer={modal?.footer}
    >
      {modal?.content}
    </Modal>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <TanStackRouterDevtools position="bottom-right" />
        <Scripts />
      </body>
    </html>
  )
}

function SmartFillModal() {
  const { smartFill, setSmartFill, children } = useGanStore();
  if (!smartFill) return null;
  const child = children.find(c => c.id === smartFill.childId);
  if (!child) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(40,30,20,0.4)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 100, padding: 20
    }}>
      <Card style={{ padding: 24, maxWidth: 420, width: "100%", textAlign: "center" }}>
        <div style={{
          width: 56, height: 56, borderRadius: "50%",
          background: "#FCEBE0", margin: "0 auto 14px",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}><Icon name="sparkle" size={26} color="#A85D3D" /></div>
        <h3 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 800 }}>זיהינו נקודה לחיזוק</h3>
        <div style={{ color: "#7A6651", fontSize: 14, marginBottom: 18 }}>
          סימנת ש<b>{child.name}</b> מתקש{child.gender === "f" ? "ה" : "ה"} ב<b>{smartFill.skill}</b>.<br />רוצה ליצור פעילות מותאמת?
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button onClick={() => setSmartFill(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7A6651', fontWeight: 600, fontFamily: 'inherit' }}>אולי אחר כך</button>
          <Link to="/ai-activities" search={{ childId: child.id }} onClick={() => setSmartFill(null)} style={{
            textDecoration: 'none', display: "inline-flex", alignItems: "center", gap: 6,
            padding: "10px 18px", borderRadius: 12, background: "#3D352C", color: "#FFF", fontWeight: 700, fontFamily: 'inherit'
          }}>
            <Icon name="sparkle" size={16} color="#FFF" /> צרי פעילות
          </Link>
        </div>
      </Card>
    </div>
  );
}

function Toast() {
  const { toast } = useGanStore();
  if (!toast) return null;

  return (
    <div style={{
      position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
      background: "#3D352C", color: "#FFF", padding: "12px 22px",
      borderRadius: 999, fontSize: 14, fontWeight: 600, zIndex: 110,
      boxShadow: "0 8px 22px rgba(60,40,20,0.25)",
    }}>{toast}</div>
  );
}

