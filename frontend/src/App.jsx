import { useEffect, useState } from 'react';
import { api } from './services/api';
import { AuthView } from './views/AuthView';
import { CustomerPanel } from './views/customer/CustomerPanel';
import { BusinessDashboard } from './views/BusinessDashboard';
import { FeedbackPage } from './views/feedback/FeedbackPage';
import { LogOut, ArrowLeftRight } from 'lucide-react';
import { ThemeSwitch } from './ui/ThemeSwitch';
import { useTheme } from './ui/useTheme';
import { Logo } from './ui/Brand';
import { Landing } from './views/landing/Landing';
import { startBusinessDemo } from './services/demo';
import { LegalPage } from './views/legal/LegalPage';
import { LEGAL_PAGES, legalPageFor } from './views/legal/legalContent';

// QR kod bağlantısı: /geri-bildirim/<kod> -> giriş gerektirmeyen müşteri formu
const FEEDBACK_CODE = window.location.pathname.match(/^\/geri-bildirim\/([A-Za-z0-9_-]{6,32})\/?$/)?.[1] || null;
const hashMode = () => ({ '#giris': 'login', '#basla': 'signup' })[window.location.hash] || null;
// Yasal sayfalar: #gizlilik, #kvkk, #kosullar, #yerel-depolama (giriş yapılmış olsun ya da olmasın açılır)
const hashLegal = () => legalPageFor(window.location.hash);

export const App = () => {
  const [theme, setTheme] = useTheme();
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

  // Giriş yapılmamışken: tanıtım sayfası; #giris (mevcut kullanıcı) ve #basla (yeni işletme) adreslerinde
  // giriş ekranı (tarayıcının geri tuşu çalışır)
  const [authMode, setAuthMode] = useState(hashMode);
  const authOpen = authMode !== null;
  const setAuthOpen = (open) => !open && setAuthMode(null);
  const [authRole, setAuthRole] = useState('business');
  const [legal, setLegal] = useState(hashLegal);
  useEffect(() => {
    const onHash = () => {
      setAuthMode(hashMode());
      setLegal(hashLegal());
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const clearHash = () => window.history.replaceState(null, '', window.location.pathname);
  const openAuth = (role = 'business', mode = 'signup') => {
    setAuthRole(role);
    window.location.hash = mode === 'login' ? 'giris' : 'basla';
    window.scrollTo(0, 0);
  };
  const goHome = () => {
    window.history.pushState(null, '', window.location.pathname);
    setAuthOpen(false);
    setLegal(null);
    window.scrollTo(0, 0);
  };
  // Yasal sayfadan geri: site içinden gelindiyse önceki sayfaya, yeni sekmede açıldıysa ana sayfaya
  const leaveLegal = () => {
    if (window.history.length > 1) window.history.back();
    else goHome();
  };

  const handleAuthSuccess = (user) => {
    clearHash();
    setAuthOpen(false);
    setCurrentUser(user);
    setActivePortal(user.role);
    window.scrollTo(0, 0);
  };

  const handleLogout = async () => {
    await api.logout();
    clearHash();
    setAuthOpen(false);
    setCurrentUser(null);
    setActivePortal('');
  };

  // Demo: iki portal arasında hızlı geçiş
  const handleDemoPortalToggle = () => {
    setActivePortal((p) => (p === 'customer' ? 'business' : 'customer'));
  };

  const isBusiness = Boolean(currentUser) && activePortal === 'business';
  const themeAttr = theme === 'system' ? undefined : theme;

  if (!currentUser && !FEEDBACK_CODE && !authOpen && !legal) {
    return (
      <div data-theme={themeAttr} className="ui relative min-h-screen overflow-x-hidden bg-canvas">
        <Landing
          theme={theme}
          onThemeChange={setTheme}
          onStart={openAuth}
          onLogin={() => openAuth('business', 'login')}
          onDemo={async () => handleAuthSuccess(await startBusinessDemo())}
        />
      </div>
    );
  }

  return (
    // Görünüm: 'system' iken işletim sistemini izler, aksi halde seçilen tema sabitlenir
    <div data-theme={themeAttr} className="ui relative flex min-h-screen flex-col overflow-x-hidden bg-canvas">
      <header className="chrome sticky top-0 z-40 w-full border-b border-separator">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            {(currentUser || FEEDBACK_CODE) && !legal ? (
              <Logo size={28} />
            ) : (
              <button type="button" onClick={goHome} className="press rounded-lg" aria-label="Ana sayfaya dön">
                <Logo size={28} />
              </button>
            )}
            {currentUser && !FEEDBACK_CODE && (
              <span className="hidden text-[15px] text-label-2 sm:inline">
                <span className="mx-1.5 text-label-3" aria-hidden="true">/</span>
                {isBusiness ? 'İşletme' : 'Gezgin'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 md:gap-2">
          {currentUser && !FEEDBACK_CODE && (
            <>
              <button
                type="button"
                onClick={handleDemoPortalToggle}
                className="press flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-tint hover:bg-control"
                title="Demo: portallar arasında geçiş"
              >
                <ArrowLeftRight size={14} strokeWidth={2} aria-hidden="true" />
                <span className="hidden sm:inline">{activePortal === 'customer' ? 'İşletme görünümü' : 'Gezgin görünümü'}</span>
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
            </>
          )}
            <ThemeSwitch theme={theme} onChange={setTheme} />
          </div>
        </div>
      </header>

      <main className="relative z-10 flex w-full flex-1 flex-col">
        {legal ? (
          <LegalPage page={legal} onBack={leaveLegal} />
        ) : FEEDBACK_CODE ? (
          <FeedbackPage code={FEEDBACK_CODE} />
        ) : !currentUser ? (
          <AuthView key={`${authRole}-${authMode}`} mode={authMode || 'login'} onAuthSuccess={handleAuthSuccess} caps={caps} initialRole={authRole} onBack={goHome} />
        ) : isBusiness ? (
          <BusinessDashboard currentUser={currentUser} caps={caps} onLogout={handleLogout} />
        ) : (
          <CustomerPanel currentUser={currentUser} caps={caps} />
        )}
      </main>

      <footer className={`relative z-10 w-full border-t border-separator py-5 text-center ${isBusiness ? 'hidden lg:block' : ''}`}>
        <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 text-[12px] text-label-3">
          <span>Mekanly · 2026</span>
          {LEGAL_PAGES.map((p) => (
            <a key={p.hash} href={p.hash} className="hover:text-label-2">
              {p.title}
            </a>
          ))}
        </p>
      </footer>
    </div>
  );
};

export default App;
