import React, { useState, useEffect, useCallback } from 'react';
import { ViewMode, ProductItem, UserSession, ProductCategory } from './types';
import { AdminRoute } from './components/AdminRoute';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout, AdminSection } from './layouts/AdminLayout';
import { HomeView } from './views/HomeView';
import { ProductsView } from './views/ProductsView';
import { ProductDetailView } from './views/ProductDetailView';
import { SearchView } from './views/SearchView';
import { PricingCalculatorView } from './views/PricingCalculatorView';
import { AuthView } from './views/AuthView';
import { ConsultationView } from './views/ConsultationView';
import { AdminApprovalView } from './views/AdminApprovalView';
import { InquiriesProvider } from './context/InquiriesContext';
import { LanguageProvider } from './context/LanguageContext';
import { MotionPreferenceProvider } from './context/MotionContext';
import { AuthProvider } from './context/AuthContext';
import { usePublishedProducts } from './hooks/usePublishedProducts';

function viewFromPathname(pathname: string): ViewMode {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/login' || clean === '/signin') return 'login';
  if (clean === '/register' || clean === '/signup') return 'signup';
  if (clean === '/admin' || clean.startsWith('/admin/')) return 'admin';
  if (clean === '/products') return 'products';
  if (clean === '/pricing') return 'pricing';
  if (clean === '/consultation') return 'consultation';
  if (clean === '/search') return 'search';
  return 'home';
}

function adminSectionFromPathname(pathname: string): AdminSection {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/admin/orders') return 'orders';
  if (clean === '/admin/products') return 'products';
  if (clean === '/admin/audit') return 'audit';
  return 'overview';
}

function pathnameFromAdminSection(section: AdminSection): string {
  switch (section) {
    case 'orders':
      return '/admin/orders';
    case 'products':
      return '/admin/products';
    case 'audit':
      return '/admin/audit';
    case 'overview':
    default:
      return '/admin';
  }
}

function pathnameFromView(view: ViewMode): string {
  switch (view) {
    case 'login':
      return '/login';
    case 'signup':
      return '/register';
    case 'admin':
      return '/admin';
    case 'products':
    case 'product-detail':
      return '/products';
    case 'pricing':
      return '/pricing';
    case 'consultation':
      return '/consultation';
    case 'search':
      return '/search';
    case 'home':
    default:
      return '/';
  }
}

function AppShell() {
  const [currentView, setCurrentView] = useState<ViewMode>(() => {
    if (typeof window !== 'undefined') {
      return viewFromPathname(window.location.pathname);
    }
    return 'home';
  });
  const [adminSection, setAdminSection] = useState<AdminSection>(() => {
    if (typeof window !== 'undefined') {
      return adminSectionFromPathname(window.location.pathname);
    }
    return 'overview';
  });

  const { products: publishedProducts } = usePublishedProducts();
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<ProductItem | null>(null);
  const [selectedProductForModal, setSelectedProductForModal] = useState<ProductItem | null>(null);
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
  const [consultationPreselectedProduct, setConsultationPreselectedProduct] = useState<string | undefined>();
  const [productsCategoryFilter, setProductsCategoryFilter] = useState<ProductCategory>('all');

  useEffect(() => {
    if (publishedProducts.length === 0) return;
    setSelectedProductForDetail((prev) => {
      if (!prev) return publishedProducts[0];
      const freshMatch = publishedProducts.find((p) => p.id === prev.id);
      return freshMatch || publishedProducts[0];
    });
  }, [publishedProducts]);

  // Legacy userSession state kept for prop compatibility
  const [userSession, setUserSession] = useState<UserSession>({
    isLoggedIn: false,
    email: '',
    companyName: '',
    taxId: '',
    tier: 'Standard',
  });

  const handleNavigate = useCallback(
    (view: ViewMode, options?: { replace?: boolean }) => {
      if (view !== 'products') {
        setProductsCategoryFilter('all');
      }
      if (view === 'admin') {
        setAdminSection('overview');
      }
      setCurrentView(view);

      if (typeof window !== 'undefined') {
        const targetPath = pathnameFromView(view);
        if (window.location.pathname !== targetPath || options?.replace) {
          try {
            if (options?.replace) {
              window.history.replaceState({}, '', targetPath);
            } else {
              window.history.pushState({}, '', targetPath);
            }
          } catch {
            // Ignore history state restrictions in sandboxed environments
          }
        }
      }
    },
    []
  );

  const handleSelectAdminSection = useCallback((section: AdminSection) => {
    setCurrentView('admin');
    setAdminSection(section);

    if (typeof window !== 'undefined') {
      const targetPath = pathnameFromAdminSection(section);
      if (window.location.pathname !== targetPath) {
        try {
          window.history.pushState({}, '', targetPath);
        } catch {
          // Ignore pushState restrictions in sandboxed environments
        }
      }
    }
  }, []);

  // PHẢI dùng useCallback (tham chiếu ổn định): nếu truyền arrow function inline
  // vào AuthProvider/AdminRoute, mỗi lần App render (mỗi lần click tab) tham chiếu
  // mới → effect trong AuthContext gọi verifySession() lại từ đầu → guard AdminRoute
  // hiện "Đang xác thực quyền truy cập..." mỗi khi chuyển tab dù đã đăng nhập.
  const handleSessionExpired = useCallback(
    () => handleNavigate('login', { replace: true }),
    []
  );
  const handleRedirectLogin = useCallback(
    () => handleNavigate('login', { replace: true }),
    []
  );
  const handleRedirectHome = useCallback(
    () => handleNavigate('home', { replace: true }),
    []
  );

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setCurrentView(viewFromPathname(window.location.pathname));
      setAdminSection(adminSectionFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Chuyển view/mục -> về đầu trang NGAY LẬP TỨC.
  // Không dùng behavior:'smooth' vì khi trang mới render lại giữa lúc đang
  // cuộn mượt, animation dễ bị huỷ -> kẹt giữa trang (bug cũ).
  // QUAN TRỌNG: trang public dùng Lenis smooth-scroll — nếu Lenis còn đang
  // animation (vừa cuộn xong click tab ngay), window.scrollTo bị Lenis bặm lại
  // nên phải reset QUA Lenis (immediate + force để hủy animation đang chạy);
  // chỉ fallback về window.scrollTo khi Lenis không hoạt động (reduced motion,
  // trang admin không có SmoothScrollProvider).
  useEffect(() => {
    const lenis = (window as unknown as { __mbfLenis?: { scrollTo: (t: number, o?: object) => void } | null }).__mbfLenis;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    } else {
      window.scrollTo(0, 0);
    }
  }, [currentView, adminSection, selectedProductForDetail]);

  const handleNavigateCategory = (cat: ProductCategory) => {
    setProductsCategoryFilter(cat);
    handleNavigate('products');
  };

  const handleOpenConsultation = (productName?: string) => {
    setConsultationPreselectedProduct(productName);
    handleNavigate('consultation');
  };

  const handleSelectProduct = (product: ProductItem) => {
    if (currentView === 'admin') {
      setSelectedProductForModal(product);
    } else {
      setSelectedProductForDetail(product);
      setCurrentView('product-detail');
    }
  };

  const handleNavigateToPricing = () => {
    handleNavigate('pricing');
  };

  const handleLoginSuccess = (session: UserSession) => {
    setUserSession(session);
  };

  const handleLogout = () => {
    setUserSession({
      isLoggedIn: false,
      email: '',
      companyName: '',
      taxId: '',
      tier: 'Standard',
      role: 'customer',
    });
    if (currentView === 'admin') {
      handleNavigate('login', { replace: true });
    }
  };

  return (
    <AuthProvider onSessionExpired={handleSessionExpired}>
      {currentView === 'admin' ? (
        <AdminRoute
          onRedirectLogin={handleRedirectLogin}
          onRedirectHome={handleRedirectHome}
        >
          <AdminLayout
            activeSection={adminSection}
            onSelectSection={handleSelectAdminSection}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          >
            <AdminApprovalView
              activeSection={adminSection}
              onSelectSection={handleSelectAdminSection}
              userSession={userSession}
              onNavigate={handleNavigate}
              onSelectProductForPreview={handleSelectProduct}
              onLogout={handleLogout}
            />
          </AdminLayout>
        </AdminRoute>
      ) : (
        <PublicLayout
          currentView={currentView}
          onNavigate={handleNavigate}
          userSession={userSession}
          onLogout={handleLogout}
          onRequestConsultation={handleOpenConsultation}
          selectedProductForModal={selectedProductForModal}
          onCloseProductModal={() => setSelectedProductForModal(null)}
          onCalculatePricing={handleNavigateToPricing}
          isConsultationModalOpen={isConsultationModalOpen}
          onCloseConsultationModal={() => setIsConsultationModalOpen(false)}
          consultationPreselectedProduct={consultationPreselectedProduct}
        >
          {currentView === 'home' && (
            <HomeView
              onNavigate={handleNavigate}
              onSelectCategory={handleNavigateCategory}
              onOpenConsultation={handleOpenConsultation}
              onViewProductDetail={handleSelectProduct}
            />
          )}

          {currentView === 'products' && (
            <ProductsView
              selectedCategory={productsCategoryFilter}
              onSelectCategory={setProductsCategoryFilter}
              onRequestTrial={handleOpenConsultation}
              onCalculatePricing={handleNavigateToPricing}
              onViewProductDetail={handleSelectProduct}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'product-detail' && selectedProductForDetail && (
            <ProductDetailView
              product={selectedProductForDetail}
              onBackToProducts={() => handleNavigate('products')}
              onNavigateCategory={handleNavigateCategory}
              onSelectProduct={handleSelectProduct}
              onRequestTrial={handleOpenConsultation}
              onCalculatePricing={handleNavigateToPricing}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'search' && (
            <SearchView
              onViewProductDetail={handleSelectProduct}
              onRequestTrial={handleOpenConsultation}
              onCalculatePricing={handleNavigateToPricing}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'pricing' && (
            <PricingCalculatorView
              onRequestQuoteWithSummary={(summary) => handleOpenConsultation(summary)}
            />
          )}

          {currentView === 'consultation' && (
            <ConsultationView
              preselectedProduct={consultationPreselectedProduct}
              onNavigate={handleNavigate}
            />
          )}

          {(currentView === 'login' || currentView === 'signup') && (
            <AuthView
              initialMode={currentView === 'signup' ? 'signup' : 'login'}
              userSession={userSession}
              onLoginSuccess={handleLoginSuccess}
              onLogout={handleLogout}
              onNavigate={handleNavigate}
            />
          )}
        </PublicLayout>
      )}
    </AuthProvider>
  );
}

export default function App() {
  return (
    <MotionPreferenceProvider>
      <LanguageProvider>
        <InquiriesProvider>
          <AppShell />
        </InquiriesProvider>
      </LanguageProvider>
    </MotionPreferenceProvider>
  );
}
