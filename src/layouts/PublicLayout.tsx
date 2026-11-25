import React, { Suspense, lazy } from 'react';
import { Play, Pause } from 'lucide-react';
import { ViewMode, ProductItem, UserSession } from '../types';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ConsultationModal } from '../components/ConsultationModal';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { SmoothScrollProvider } from '../components/react-bits';
import { BackgroundSceneFallback } from '../components/BackgroundScene3D';
import { SpringRainOverlay } from '../components/SpringRainOverlay';
import { useMotionPreference } from '../context/MotionContext';

const LazyBackgroundScene3D = lazy(() => import('../components/BackgroundScene3D'));

interface PublicLayoutProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode, options?: { replace?: boolean }) => void;
  userSession?: UserSession;
  onLogout?: () => void;
  onRequestConsultation: (productName?: string) => void;
  selectedProductForModal: ProductItem | null;
  onCloseProductModal: () => void;
  onCalculatePricing: (product: ProductItem) => void;
  isConsultationModalOpen: boolean;
  onCloseConsultationModal: () => void;
  consultationPreselectedProduct?: string;
  children: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  currentView,
  onNavigate,
  userSession,
  onLogout,
  onRequestConsultation,
  selectedProductForModal,
  onCloseProductModal,
  onCalculatePricing,
  isConsultationModalOpen,
  onCloseConsultationModal,
  consultationPreselectedProduct,
  children,
}) => {
  const {
    osPrefersReducedMotion,
    overrideMode,
    is3DAnimationEnabled,
    toggle3DAnimation,
  } = useMotionPreference();

  // Disable heavy 3D background scene on /login route
  const isLoginRoute = currentView === 'login' || currentView === 'signup';

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen flex flex-col bg-transparent text-[#0A1F44] font-sans antialiased selection:bg-[#0B5CD5]/15 selection:text-[#0B5CD5] relative overflow-x-hidden">
        {/* Background: Static light gradient on /login; Full 3D scene on public pages */}
        {isLoginRoute ? (
          <BackgroundSceneFallback />
        ) : (
          <>
            <Suspense fallback={<BackgroundSceneFallback />}>
              <LazyBackgroundScene3D
                cursorEffectEnabled={false}
                isHomePage={currentView === 'home'}
              />
            </Suspense>
            <SpringRainOverlay />
          </>
        )}

        {/* Public Navigation Bar */}
        <Header
          currentView={currentView}
          onNavigate={onNavigate}
          userSession={userSession}
          onLogout={onLogout}
          onRequestConsultation={onRequestConsultation}
        />

        {/* Main Public Viewport Container */}
        <main className="flex-1 flex flex-col relative z-10 animate-view-fade">
          {children}
        </main>

        {/* Floating 3D Motion & Cursor FX Control Dock (only shown when 3D scene is active) */}
        {!isLoginRoute && (
          <div className="fixed bottom-5 left-5 z-40 hidden md:flex items-center gap-2">
            <button
              onClick={toggle3DAnimation}
              title={
                osPrefersReducedMotion && overrideMode === 'system'
                  ? 'OS Reduce Motion is active — click to override and enable 3D animations'
                  : is3DAnimationEnabled
                  ? 'Pause 3D scene animations'
                  : 'Enable 3D scene animations'
              }
              aria-label="Toggle 3D scene animations"
              aria-pressed={is3DAnimationEnabled}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full backdrop-blur-md border text-xs font-semibold transition-all shadow-sm ${
                is3DAnimationEnabled
                  ? 'bg-white/75 border-[#0B5CD5]/30 text-[#0A1F44] hover:bg-white/90 hover:border-[#0B5CD5]/55'
                  : 'bg-amber-50/85 border-amber-300/80 text-amber-900 hover:bg-amber-50'
              }`}
            >
              {is3DAnimationEnabled ? (
                <Pause className="w-3.5 h-3.5 text-[#0B5CD5]" />
              ) : (
                <Play className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span>
                {is3DAnimationEnabled
                  ? overrideMode === 'animate' && osPrefersReducedMotion
                    ? '3D Motion: Forced On'
                    : '3D Motion: On'
                  : osPrefersReducedMotion && overrideMode === 'system'
                  ? '3D Motion: Paused (OS)'
                  : '3D Motion: Off'}
              </span>
            </button>
          </div>
        )}

        {/* Product Detail Inspector Modal */}
        <ProductDetailModal
          product={selectedProductForModal}
          onClose={onCloseProductModal}
          onRequestTrial={onRequestConsultation}
          onCalculatePricing={onCalculatePricing}
        />

        {/* Consultation & Trial Booking Modal */}
        <ConsultationModal
          isOpen={isConsultationModalOpen}
          onClose={onCloseConsultationModal}
          preselectedProduct={consultationPreselectedProduct}
        />

        {/* Corporate Footer */}
        <Footer
          onNavigate={onNavigate}
          onRequestConsultation={onRequestConsultation}
        />
      </div>
    </SmoothScrollProvider>
  );
};
