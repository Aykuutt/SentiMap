import { useState } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';
import { api } from './services/api';
import { AuthView } from './views/AuthView';
import { CustomerMapView } from './views/CustomerMapView';
import { BusinessDashboard } from './views/BusinessDashboard';
import { LogOut, ArrowLeftRight } from 'lucide-react';

const GOOGLE_LIBRARIES = ['places'];

export const App = () => {
  // Oturum localStorage'dan senkron okunur: ilk karede doğru ekran çizilir
  const [currentUser, setCurrentUser] = useState(() => api.getCurrentUser());
  const [activePortal, setActivePortal] = useState(() => api.getCurrentUser()?.role || ''); // 'customer' | 'business'

  const apiKey = import.meta.env.VITE_MAPS_API_KEY || '';
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey,
    libraries: GOOGLE_LIBRARIES,
    language: 'tr',
  });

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
    // İşletme paneli sistem görünümünü (açık/koyu) takip eder; giriş ve müşteri ekranları koyu kalır
    <div
      className={`ui relative flex min-h-screen flex-col overflow-x-hidden ${isBusiness ? 'bg-canvas' : 'bg-transparent'}`}
      data-theme={isBusiness ? undefined : 'dark'}
    >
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
            {isBusiness && (
              <span className="hidden text-[15px] text-label-2 sm:inline">
                <span className="mx-1.5 text-label-3" aria-hidden="true">/</span>
                İşletme
              </span>
            )}
          </div>

          {currentUser && (
            <div className="flex items-center gap-1 md:gap-2">
              <button
                type="button"
                onClick={handleDemoPortalToggle}
                className="press flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-tint hover:bg-control"
                title="Demo: portallar arasında geçiş"
              >
                <ArrowLeftRight size={14} strokeWidth={2} aria-hidden="true" />
                <span>{activePortal === 'customer' ? 'İşletme görünümü' : 'Müşteri görünümü'}</span>
              </button>

              <div className="hidden px-2 text-right md:block">
                <p className="text-[13px] font-medium leading-tight text-label">{currentUser.name}</p>
                <p className="text-[11px] leading-tight text-label-2">
                  {currentUser.role === 'business' ? 'İşletme yetkilisi' : 'Müşteri'}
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
        {!currentUser ? (
          <AuthView onAuthSuccess={handleAuthSuccess} isLoaded={isLoaded} />
        ) : isBusiness ? (
          <BusinessDashboard currentUser={currentUser} isLoaded={isLoaded} onLogout={handleLogout} />
        ) : (
          <CustomerMapView isLoaded={isLoaded} />
        )}
      </main>

      <footer className="relative z-10 w-full border-t border-separator py-5 text-center">
        <p className="text-[12px] text-label-3">SentiMap · 2026</p>
      </footer>
    </div>
  );
};

export default App;
