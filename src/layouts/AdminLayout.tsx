import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  History,
  Bell,
  LogOut,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  CheckCircle2,
  Package,
} from 'lucide-react';
import { ViewMode } from '../types';
import { useAuth } from '../context/AuthContext';
import { useInquiries } from '../context/InquiriesContext';
import { useOrderStream, OrderStreamEvent } from '../hooks/useOrderStream';
import {
  getOverview,
  subscribeAdminDataChange,
  sanitizeText,
} from '../services/api';

export type AdminSection = 'overview' | 'orders' | 'products' | 'audit';

interface AdminLayoutProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  onNavigate: (view: ViewMode, options?: { replace?: boolean }) => void;
  onLogout?: () => void;
  children: React.ReactNode;
}

const SECTION_TITLES: Record<AdminSection, string> = {
  overview: 'Tổng quan hệ thống',
  orders: 'Quản lý đơn hàng',
  products: 'Quản lý sản phẩm',
  audit: 'Nhật ký hoạt động',
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeSection,
  onSelectSection,
  onNavigate,
  onLogout,
  children,
}) => {
  const { user, isAdmin, logout } = useAuth();
  const { addCustomerInquiry } = useInquiries();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState<number>(0);

  // Notification bell & live toast state
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [bellDropdownOpen, setBellDropdownOpen] = useState(false);
  const [liveToast, setLiveToast] = useState<OrderStreamEvent | null>(null);

  const bellDropdownRef = useRef<HTMLDivElement>(null);

  const refreshPendingBadge = useCallback(async () => {
    try {
      const overview = await getOverview();
      setPendingOrdersCount(overview.pendingOrders);
    } catch {
      // Ignore errors
    }
  }, []);

  useEffect(() => {
    refreshPendingBadge();
    const unsubscribe = subscribeAdminDataChange(() => {
      refreshPendingBadge();
    });
    return unsubscribe;
  }, [refreshPendingBadge]);

  // Close notification dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        bellDropdownRef.current &&
        !bellDropdownRef.current.contains(e.target as Node)
      ) {
        setBellDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-hide toast after 5 seconds
  useEffect(() => {
    if (!liveToast) return;
    const t = window.setTimeout(() => {
      setLiveToast(null);
    }, 5000);
    return () => window.clearTimeout(t);
  }, [liveToast]);

  const handleStreamNewOrder = useCallback(
    (_orderInput: Parameters<typeof addCustomerInquiry>[0], eventMeta: OrderStreamEvent) => {
      setUnreadNotifications((prev) => prev + 1);
      setLiveToast(eventMeta);
      refreshPendingBadge();
    },
    [refreshPendingBadge]
  );

  const { streamEvents } = useOrderStream({
    enabled: isAdmin,
    onNewOrder: handleStreamNewOrder,
  });

  const handleAdminSignOut = async () => {
    await logout();
    onLogout?.();
    onNavigate('login', { replace: true });
  };

  const navItems: {
    id: AdminSection;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    {
      id: 'overview',
      label: 'Tổng quan',
      icon: LayoutDashboard,
    },
    {
      id: 'orders',
      label: 'Đơn hàng',
      icon: ClipboardList,
      badge: pendingOrdersCount,
    },
    {
      id: 'products',
      label: 'Sản phẩm',
      icon: Package,
    },
    {
      id: 'audit',
      label: 'Nhật ký hoạt động',
      icon: History,
    },
  ];

  const renderSidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && sidebarCollapsed;

    return (
      <div className="flex flex-col h-full bg-[#0A1F44] text-white select-none">
        {/* Top Brand Area */}
        <div
          className={`h-16 px-4 flex items-center border-b border-white/10 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onSelectSection('overview');
              setMobileDrawerOpen(false);
            }}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-[#0B5CD5] flex items-center justify-center shrink-0 font-bold text-white text-sm tracking-tight shadow-xs">
              M
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <img
                  src="/assets/MobiFone_logo.svg"
                  alt="MobiFone"
                  referrerPolicy="no-referrer"
                  className="h-4 w-auto object-contain brightness-0 invert"
                />
                <p className="text-[11px] text-sky-200/80 truncate mt-0.5">
                  Cổng Quản trị B2B
                </p>
              </div>
            )}
          </button>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              aria-label="Đóng menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={isCollapsed ? item.label : undefined}
                onClick={() => {
                  onSelectSection(item.id);
                  setMobileDrawerOpen(false);
                }}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                } py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B5CD5] text-white shadow-xs'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && (
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  )}
                </span>

                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`${
                      isCollapsed
                        ? 'ml-1 px-1.5 py-0.5 text-[10px]'
                        : 'px-2 py-0.5 text-[11px]'
                    } rounded-full font-mono tabular-nums font-bold ${
                      active
                        ? 'bg-white text-[#0B5CD5]'
                        : 'bg-[#F59E0B] text-[#0A1F44]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Collapse Button (Desktop Only) */}
        {!isMobile && (
          <div className="p-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-2' : ' gap-2.5 px-3.5'
              } py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer`}
              title={isCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4 shrink-0" />
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">Thu gọn menu</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      data-lenis-prevent
      className="min-h-screen flex bg-[#F4F7FB] text-[#0A1F44] font-sans antialiased selection:bg-[#0B5CD5]/15 selection:text-[#0B5CD5]"
    >
      {/* Desktop Left Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen flex flex-col">
          {renderSidebarContent(false)}
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0A1F44]/50 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full flex flex-col shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Right Column: Top Header + Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Trigger + Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#0A1F44] hover:bg-slate-100"
              aria-label="Mở menu quản trị"
            >
              <Menu className="w-5 h-5" />
            </button>

            <h1 className="text-base sm:text-lg font-bold text-[#0A1F44] truncate">
              {SECTION_TITLES[activeSection]}
            </h1>
          </div>

          {/* Right: "Xem website", Notification Bell, Admin Name, Sign Out */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            {/* Link "Xem website" opening public website in new tab */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#0B5CD5]/40 hover:bg-[#F4F9FF] text-xs font-semibold text-[#0B5CD5] transition-colors whitespace-nowrap"
            >
              <span>Xem website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* Notification Bell for New Orders */}
            <div className="relative" ref={bellDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setBellDropdownOpen((prev) => !prev);
                  setUnreadNotifications(0);
                }}
                aria-label="Thông báo đơn hàng mới"
                className="relative p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-[#0A1F44] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4 text-[#0B5CD5]" />
                {(unreadNotifications > 0 || pendingOrdersCount > 0) && (
                  <span className=" -top-1 -right-1 absolute min-w-[18px] h-[18px] px-1 rounded-full bg-[#ED1B24] text-white text-[10px] font-mono tabular-nums font-bold flex items-center justify-center">
                    {unreadNotifications > 0
                      ? unreadNotifications
                      : pendingOrdersCount}
                  </span>
                )}
              </button>

              {bellDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-[#0A1F44]">
                      Thông báo đơn hàng mới
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[#0B5CD5] font-semibold">
                      {pendingOrdersCount} chờ duyệt
                    </span>
                  </div>

                  {streamEvents.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-500">
                      Chưa có thông báo đơn mới trong phiên này.
                    </div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                      {streamEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            setBellDropdownOpen(false);
                            onSelectSection('orders');
                          }}
                          className="w-full text-left py-2.5 px-2 hover:bg-slate-50 rounded-xl transition-colors"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-mono font-bold text-[#0B5CD5]">
                              {sanitizeText(ev.ticketId)}
                            </span>
                            <span className="font-mono tabular-nums text-slate-400">
                              {sanitizeText(ev.receivedAt)}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#0A1F44] truncate mt-0.5">
                            {sanitizeText(ev.companyName)}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {sanitizeText(ev.selectedProducts.join(', '))} ·{' '}
                            {sanitizeText(ev.totalPostTrialPriceFormatted)}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 mt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setBellDropdownOpen(false);
                        onSelectSection('orders');
                      }}
                      className="w-full py-1.5 text-center text-xs font-semibold text-[#0B5CD5] hover:bg-[#F4F9FF] rounded-lg transition-colors"
                    >
                      Xem tất cả đơn hàng
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Admin Name / Email */}
            {user && (
              <div className="hidden md:flex flex-col items-end text-right pl-2 border-l border-slate-200">
                <span className="text-xs font-bold text-[#0A1F44] leading-tight">
                  {sanitizeText(user.name)}
                </span>
                <span className="text-[11px] text-slate-500 leading-tight">
                  {sanitizeText(user.email)}
                </span>
              </div>
            )}

            {/* Sign Out Button */}
            <button
              type="button"
              onClick={handleAdminSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#ED1B24] text-[#0A1F44] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </header>

        {/* Live Incoming Order Toast Notification */}
        {liveToast && (
          <div
            role="status"
            className="fixed top-20 right-6 z-50 w-88 max-w-[calc(100vw-2rem)] bg-white border border-[#0B5CD5]/30 rounded-2xl shadow-xl p-4 flex items-start gap-3 animate-view-fade"
          >
            <div className="w-8 h-8 rounded-xl bg-[#EAF3FF] text-[#0B5CD5] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0A1F44]">
                  Đơn hàng mới ({sanitizeText(liveToast.ticketId)})
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {sanitizeText(liveToast.receivedAt)}
                </span>
              </div>
              <p className="text-xs text-slate-700 font-medium truncate mt-0.5">
                {sanitizeText(liveToast.companyName)}
              </p>
              <p className="text-[11px] text-[#0B5CD5] font-semibold mt-0.5">
                {sanitizeText(liveToast.selectedProducts.join(', '))} ·{' '}
                {sanitizeText(liveToast.totalPostTrialPriceFormatted)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLiveToast(null)}
              className="text-slate-400 hover:text-slate-700 p-1"
              aria-label="Đóng thông báo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main Scrollable Content Area */}
        <main
          data-lenis-prevent
          className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 overflow-y-auto"
        >
          {children}
        </main>
      </div>
    </div>
  );
};
