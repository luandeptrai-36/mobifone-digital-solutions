import React, { useState, useRef, useEffect } from 'react';
import { ViewMode, UserSession } from '../types';
import {
  Menu,
  X,
  ArrowUpRight,
  User,
  LogOut,
  ShieldCheck,
  Globe,
  ChevronDown,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useInquiries } from '../context/InquiriesContext';
import { Magnet } from './react-bits';

interface HeaderProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  userSession?: UserSession;
  onLogout?: () => void;
  onRequestConsultation: (productName?: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onLogout,
  onRequestConsultation,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const { language, toggleLanguage, t } = useLanguage();
  const { user, isAdmin, logout } = useAuth();
  const { items } = useInquiries();

  // Count pending orders for the red notification dot on "Quản trị"
  const pendingOrdersCount = items.filter((item) => item.approvalStatus === 'pending').length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    onLogout?.();
  };

  const navItems: { label: string; view: ViewMode; isAdminItem?: boolean }[] = [
    { label: t('Trang chủ', 'Home'), view: 'home' },
    { label: t('Sản phẩm', 'Products'), view: 'products' },
    { label: t('Hỗ trợ các giải pháp', 'Solution Advisor'), view: 'search' },
    { label: t('Bảng giá & Dự toán', 'Pricing & Calculator'), view: 'pricing' },
    { label: t('Đăng kí tư vấn & dùng thử', 'Consultation & Free Trial'), view: 'consultation' },
    ...(isAdmin
      ? [{ label: t('Quản trị', 'Admin'), view: 'admin' as ViewMode, isAdminItem: true }]
      : []),
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-[#0B5CD5]/10 transition-all">
      <div className="max-w-[1280px] mx-auto px-6 md:px-8 h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => {
            onNavigate('home');
            setMobileMenuOpen(false);
          }}
          className="text-left flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none"
        >
          <img
            src="/assets/MobiFone_logo.svg"
            alt="MobiFone"
            className="h-5 w-auto object-contain"
          />
        </button>

        {/* Zone 2: Navigation Links (includes "Quản trị" with red dot when role === 'admin') */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
          {navItems.map((item) => {
            const isActive =
              currentView === item.view ||
              (item.view === 'products' && currentView === 'product-detail');
            return (
              <button
                key={item.view}
                onClick={() => onNavigate(item.view)}
                className={`relative inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 py-1 hover:text-[#0B5CD5] ${
                  isActive
                    ? 'text-[#0A1F44] font-bold border-b-2 border-[#0B5CD5]'
                    : ''
                }`}
              >
                {item.isAdminItem && (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0B5CD5]" />
                )}
                <span>{item.label}</span>
                {item.isAdminItem && pendingOrdersCount > 0 && (
                  <span
                    title={`${pendingOrdersCount} ${t('đơn chờ duyệt', 'pending orders')}`}
                    className="relative flex h-2.5 w-2.5 ml-0.5"
                  >
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ED1B24] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#ED1B24]" />
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Unified Login / Account Menu + Primary CTA */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {/* Language Toggle (VI / EN) */}
          <button
            onClick={toggleLanguage}
            title={t('Chuyển sang Tiếng Anh (EN)', 'Switch to Vietnamese (VI)')}
            aria-label={t('Chuyển đổi ngôn ngữ', 'Toggle language')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#F4F9FF] border border-[#0B5CD5]/15 hover:border-[#0B5CD5]/40 text-xs font-semibold text-[#0A1F44] transition-all"
          >
            <Globe className="w-3.5 h-3.5 text-[#0B5CD5]" />
            <span className={language === 'vi' ? 'text-[#0B5CD5] font-bold' : 'text-[#475569]'}>
              VI
            </span>
            <span className="text-slate-300">/</span>
            <span className={language === 'en' ? 'text-[#0B5CD5] font-bold' : 'text-[#475569]'}>
              EN
            </span>
          </button>

          {user ? (
            <div className="relative" ref={accountMenuRef}>
              <button
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F4F9FF] hover:bg-[#EAF3FF] border border-[#0B5CD5]/20 text-xs font-semibold text-[#0A1F44] transition-all"
              >
                <User className="w-3.5 h-3.5 text-[#0B5CD5]" />
                <span className="max-w-[140px] truncate">{user.email}</span>
                {isAdmin && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#0B5CD5]/10 text-[#0B5CD5] text-[10px] font-bold uppercase">
                    Admin
                  </span>
                )}
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#475569] transition-transform ${
                    accountMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 glass-card rounded-2xl p-2 shadow-xl border border-white/80 z-50">
                  <div className="px-3 py-2 border-b border-[#0B5CD5]/10">
                    <p className="text-xs font-bold text-[#0A1F44] truncate">{user.name}</p>
                    <p className="text-[11px] text-[#334155] truncate">{user.email}</p>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onNavigate('admin');
                      }}
                      className="w-full mt-1 flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#0A1F44] hover:bg-[#EAF3FF] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0B5CD5]" />
                        <span>{t('Quản trị đơn hàng', 'Order Management')}</span>
                      </span>
                      {pendingOrdersCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#ED1B24] text-white text-[10px] font-bold">
                          {pendingOrdersCount}
                        </span>
                      )}
                    </button>
                  )}

                  <button
                    onClick={handleSignOut}
                    className="w-full mt-1 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#ED1B24] hover:bg-red-50/80 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t('Đăng xuất', 'Sign Out')}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Magnet strength={0.2}>
              <button
                onClick={() => onNavigate('login')}
                className={`px-4 py-2 text-sm font-medium transition-all rounded-full border cursor-pointer ${
                  currentView === 'login'
                    ? 'bg-[#EAF3FF] text-[#0B5CD5] border-[#0B5CD5]/30 font-semibold'
                    : 'bg-white/90 text-[#0A1F44] border-[#0B5CD5]/20 hover:border-[#0B5CD5]/45 hover:bg-[#F4F9FF]'
                }`}
              >
                {t('Đăng nhập', 'Sign In')}
              </button>
            </Magnet>
          )}

          <Magnet strength={0.25}>
            <button
              onClick={() => onRequestConsultation()}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0B5CD5] hover:bg-[#094BB3] rounded-full transition-all shadow-[0_6px_20px_-2px_rgba(11,92,213,0.35)] active:scale-98 animate-pulse-subtle"
            >
              <span>{t('Tư vấn giải pháp', 'Get Consultation')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </Magnet>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F4F9FF] border border-[#0B5CD5]/15 text-xs font-semibold text-[#0A1F44]"
            aria-label={t('Chuyển đổi ngôn ngữ', 'Toggle language')}
          >
            <Globe className="w-3 h-3 text-[#0B5CD5]" />
            <span>{language.toUpperCase()}</span>
          </button>
          <button
            onClick={() => onRequestConsultation()}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0B5CD5] rounded-full shadow-[0_4px_14px_rgba(11,92,213,0.3)]"
          >
            {t('Tư vấn', 'Consult')}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#0A1F44] hover:bg-slate-100 rounded-lg"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-2xl border-b border-[#0B5CD5]/15 px-6 py-5 shadow-lg flex flex-col gap-4">
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => (
              <button
                key={item.view}
                onClick={() => {
                  onNavigate(item.view);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center justify-between text-left py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  currentView === item.view ||
                  (item.view === 'products' && currentView === 'product-detail')
                    ? 'bg-[#EAF3FF] text-[#0B5CD5] font-semibold'
                    : 'text-[#475569] hover:text-[#0A1F44]'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="pt-3 border-t border-[#0B5CD5]/12 flex flex-col gap-2">
            {user ? (
              <div className="flex items-center justify-between py-2 text-sm">
                <div className="flex flex-col">
                  <span className="text-[#0A1F44] font-semibold">{user.email}</span>
                  <span className="text-xs text-[#334155]">
                    {isAdmin
                      ? t('Quản trị viên (Admin)', 'Administrator (Admin)')
                      : t('Khách hàng Doanh nghiệp', 'Enterprise Client')}
                  </span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 text-xs text-[#ED1B24] font-semibold"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('Đăng xuất', 'Sign Out')}</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  onNavigate('login');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 text-center text-sm font-semibold text-white bg-[#0B5CD5] rounded-full"
              >
                {t('Đăng nhập', 'Sign In')}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
