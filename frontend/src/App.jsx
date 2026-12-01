import { useEffect, useState } from 'react';
import { api } from './services/api';
import { AuthView } from './views/AuthView';
import { CustomerPanel } from './views/customer/CustomerPanel';
import { BusinessDashboard } from './views/BusinessDashboard';
import { FeedbackPage } from './views/feedback/FeedbackPage';
import { LogOut, ArrowLeftRight } from 'lucide-react';

// QR kod bağlantısı: /geri-bildirim/<kod> -> giriş gerektirmeyen müşteri formu
const FEEDBACK_CODE = window.location.pathname.match(/^\/geri-bildirim\/([A-Za-z0-9_-]{6,32})\/?$/)?.[1] || null;

export const App = () => {
  // Oturum localStorage'dan senkron okunur: ilk karede doğru ekran çizilir
  const [currentUser, setCurrentUser] = useState(() => api.getCurrentUser());
  const [activePortal, setActivePortal] = useState(() => api.getCurrentUser()?.role || ''); // 'customer' | 'business'

  // Hangi servislerin (Google Places, Gemini) açık olduğu backend'den öğrenilir; anahtarlar asla gelmez
  const [caps, setCaps] = useState({ places: false, gemini: false, loading: true });
  useEffect(() => {
    let alive = true;
    api.getStatus().then((s) => alive && setCaps({ ...s, loading: false }));
    return () => {
      alive = false;
    };
  }, []);

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    setActivePortal(user.role);
  };

  const handleLogout = async () => {
    await api.logout();
    setCurrentUser(null);
    setActivePortal('');
  };

  // Demo: iki portal arasında hızlı geçiş
  const handleDemoPortalToggle = () => {
    setActivePortal((p) => (p === 'customer' ? 'business' : 'customer'));
  };

  const isBusiness = Boolean(currentUser) && activePortal === 'business';

  return (
    // Tüm uygulama sistem görünümünü (açık/koyu) takip eder
    <div className="ui relative flex min-h-screen flex-col overflow-x-hidden bg-canvas">
      <header className="chrome sticky top-0 z-40 w-full border-b border-separator">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-tint text-[14px] font-bold text-on-tint"
              aria-hidden="true"
            >
              S
            </div>
            <span className="text-[17px] font-semibold tracking-[-0.02em] text-label">SentiMap</span>
            {currentUser && !FEEDBACK_CODE && (
              <span className="hidden text-[15px] text-label-2 sm:inline">
                <span className="mx-1.5 text-label-3" aria-hidden="true">/</span>
                {isBusiness ? 'İşletme' : 'Gezgin'}
              </span>
            )}
          </div>

          {currentUser && !FEEDBACK_CODE && (
            <div className="flex items-center gap-1 md:gap-2">
              <button
                type="button"
                onClick={handleDemoPortalToggle}
                className="press flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-tint hover:bg-control"
                title="Demo: portallar arasında geçiş"
              >
                <ArrowLeftRight size={14} strokeWidth={2} aria-hidden="true" />
                <span>{activePortal === 'customer' ? 'İşletme görünümü' : 'Gezgin görünümü'}</span>
              </button>

              <div className="hidden px-2 text-right md:block">
                <p className="text-[13px] font-medium leading-tight text-label">{currentUser.name}</p>
                <p className="text-[11px] leading-tight text-label-2">
                  {currentUser.role === 'business' ? 'İşletme yetkilisi' : 'Gezgin'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="press flex h-8 w-8 items-center justify-center rounded-full text-label-2 hover:bg-control hover:text-label"
                aria-label="Çıkış yap"
                title="Çıkış yap"
              >
                <LogOut size={16} strokeWidth={2} />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 flex w-full flex-1 flex-col">
        {FEEDBACK_CODE ? (
          <FeedbackPage code={FEEDBACK_CODE} />
        ) : !currentUser ? (
          <AuthView onAuthSuccess={handleAuthSuccess} caps={caps} />
        ) : isBusiness ? (
          <BusinessDashboard currentUser={currentUser} caps={caps} onLogout={handleLogout} />
        ) : (
          <CustomerPanel currentUser={currentUser} caps={caps} />
        )}
      </main>

      <footer className="relative z-10 w-full border-t border-separator py-5 text-center">
        <p className="text-[12px] text-label-3">SentiMap · 2026</p>
      </footer>
    </div>
  );
};

export default App;
