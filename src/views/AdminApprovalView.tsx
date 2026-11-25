import React, { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Search,
  Check,
  XCircle,
  Eye,
  X,
  RefreshCw,
  AlertCircle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut,
  CheckCircle2,
  Clock,
  Building2,
  FileText,
  SlidersHorizontal,
  Calendar,
  PackagePlus,
  Pencil,
  EyeOff,
  RotateCcw,
  Tag,
} from 'lucide-react';
import { ProductItem, ViewMode, UserSession } from '../types';
import { AdminSection } from '../layouts/AdminLayout';
import { AdminProductsSection } from '../components/admin/AdminProductsSection';
import {
  AdminCategoryKey,
  AdminOrderRecord,
  AdminOrderStatus,
  AdminTimeRange,
  AuditActionType,
  AdminAuditLog,
  OverviewMetrics,
  TimeseriesPoint,
  StatusBreakdownItem,
  CategoryBreakdownItem,
  TopProductItem,
  ListOrdersResult,
  getOverview,
  getOrdersTimeseries,
  getStatusBreakdown,
  getByCategory,
  getTopProducts,
  listOrders,
  reviewOrder,
  listAuditLogs,
  subscribeAdminDataChange,
  sanitizeText,
  formatVnd,
  formatCompactVnd,
  formatOrderValue,
} from '../services/api';

interface AdminApprovalViewProps {
  activeSection?: AdminSection;
  onSelectSection?: (section: AdminSection) => void;
  userSession?: UserSession;
  onNavigate: (view: ViewMode, options?: { replace?: boolean }) => void;
  onSelectProductForPreview?: (product: ProductItem) => void;
  onLogout?: () => void;
}

/**
 * Animated KPI Number using GSAP (runs once on initial page load).
 */
const AnimatedKpiValue: React.FC<{
  value: number;
  formatter: (val: number) => string;
  shouldAnimateOnce: boolean;
}> = ({ value, formatter, shouldAnimateOnce }) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const animatedOnceRef = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    if (shouldAnimateOnce && !animatedOnceRef.current) {
      animatedOnceRef.current = true;
      const counter = { current: 0 };
      const tween = gsap.to(counter, {
        current: value,
        duration: 1.15,
        ease: 'power2.out',
        onUpdate: () => {
          if (spanRef.current) {
            spanRef.current.textContent = formatter(counter.current);
          }
        },
      });
      return () => {
        tween.kill();
      };
    } else {
      el.textContent = formatter(value);
    }
  }, [value, formatter, shouldAnimateOnce]);

  return (
    <span ref={spanRef} className="font-mono tabular-nums">
      {formatter(shouldAnimateOnce && !animatedOnceRef.current ? 0 : value)}
    </span>
  );
};

const ChartSkeleton: React.FC<{ heightClass?: string }> = ({
  heightClass = 'h-[280px]',
}) => (
  <div
    className={`w-full ${heightClass} rounded-xl bg-slate-100/80 animate-pulse flex flex-col justify-end p-5 gap-3`}
  >
    <div className="flex items-end gap-3 h-full">
      <div className="flex-1 bg-slate-200/80 rounded-t-lg h-[45%]" />
      <div className="flex-1 bg-slate-200/80 rounded-t-lg h-[75%]" />
      <div className="flex-1 bg-slate-200/80 rounded-t-lg h-[60%]" />
      <div className="flex-1 bg-slate-200/80 rounded-t-lg h-[88%]" />
      <div className="flex-1 bg-slate-200/80 rounded-t-lg h-[52%]" />
      <div className="flex-1 bg-slate-200/80 rounded-t-lg h-[70%]" />
    </div>
    <div className="h-3 w-1/3 bg-slate-200 rounded" />
  </div>
);

const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-2.5 py-2">
    {Array.from({ length: rows }).map((_, idx) => (
      <div
        key={idx}
        className="h-12 w-full rounded-xl bg-slate-100 animate-pulse flex items-center justify-between px-4"
      >
        <div className="h-3 w-1/4 bg-slate-200 rounded" />
        <div className="h-3 w-1/3 bg-slate-200 rounded" />
        <div className="h-3 w-20 bg-slate-200 rounded" />
      </div>
    ))}
  </div>
);

const BlockErrorState: React.FC<{
  message: string;
  onRetry: () => void;
}> = ({ message, onRetry }) => (
  <div className="py-10 px-4 text-center flex flex-col items-center justify-center gap-2.5">
    <AlertCircle className="w-6 h-6 text-[#ED1B24]" />
    <p className="text-xs font-semibold text-[#0A1F44]">{sanitizeText(message)}</p>
    <button
      type="button"
      onClick={onRetry}
      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B5CD5] hover:bg-[#094BB3] text-white text-xs font-semibold transition-colors cursor-pointer"
    >
      <RefreshCw className="w-3.5 h-3.5" />
      <span>Thử tải lại</span>
    </button>
  </div>
);

const BlockEmptyState: React.FC<{
  title: string;
  subtitle?: string;
}> = ({ title, subtitle }) => (
  <div className="py-12 px-4 text-center">
    <p className="text-xs font-bold text-[#0A1F44]">{sanitizeText(title)}</p>
    {subtitle && (
      <p className="text-xs text-slate-500 mt-1">{sanitizeText(subtitle)}</p>
    )}
  </div>
);

function renderStatusLabel(status: AdminOrderStatus) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5CD5]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Đã duyệt</span>
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ED1B24]">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>Từ chối</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706]">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>Chờ duyệt</span>
    </span>
  );
}

export const AdminApprovalView: React.FC<AdminApprovalViewProps> = ({
  activeSection = 'overview',
  onSelectSection,
}) => {
  // Track whether KPI GSAP count-up has already run on this page visit
  const hasAnimatedKpiRef = useRef(false);

  // ================= OVERVIEW STATE =================
  const [overviewData, setOverviewData] = useState<OverviewMetrics | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  const [daysRange, setDaysRange] = useState<7 | 30 | 90>(30);
  const [timeseriesData, setTimeseriesData] = useState<TimeseriesPoint[]>([]);
  const [timeseriesLoading, setTimeseriesLoading] = useState(true);
  const [timeseriesError, setTimeseriesError] = useState<string | null>(null);

  const [statusData, setStatusData] = useState<StatusBreakdownItem[]>([]);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [categoryData, setCategoryData] = useState<CategoryBreakdownItem[]>([]);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const [topProductsData, setTopProductsData] = useState<TopProductItem[]>([]);
  const [topProductsLoading, setTopProductsLoading] = useState(true);
  const [topProductsError, setTopProductsError] = useState<string | null>(null);

  const [overviewTimeFilter, setOverviewTimeFilter] =
    useState<AdminTimeRange>('all');
  const [latestPendingOrders, setLatestPendingOrders] = useState<AdminOrderRecord[]>([]);
  const [latestPendingLoading, setLatestPendingLoading] = useState(true);
  const [latestPendingError, setLatestPendingError] = useState<string | null>(null);

  // ================= ORDERS TABLE (/admin/orders) STATE =================
  const [ordersSearch, setOrdersSearch] = useState('');
  const [ordersStatusFilter, setOrdersStatusFilter] = useState<
    'all' | AdminOrderStatus | 'in_progress' | 'completed' | 'cancelled'
  >('all');
  const [ordersCategoryFilter, setOrdersCategoryFilter] = useState<
    'all' | AdminCategoryKey
  >('all');
  const [ordersTimeFilter, setOrdersTimeFilter] =
    useState<AdminTimeRange>('all');
  const [ordersSortBy, setOrdersSortBy] = useState<
    'createdAt' | 'valueVnd' | 'companyName' | 'status'
  >('createdAt');
  const [ordersSortDir, setOrdersSortDir] = useState<'asc' | 'desc'>('desc');
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersPageSize, setOrdersPageSize] = useState(10);

  const [ordersResult, setOrdersResult] = useState<ListOrdersResult | null>(null);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  // ================= AUDIT LOG (/admin/audit) STATE =================
  const [auditActionFilter, setAuditActionFilter] = useState<
    'all' | AuditActionType
  >('all');
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [auditLoading, setAuditLoading] = useState(true);
  const [auditError, setAuditError] = useState<string | null>(null);

  // ================= SHARED DRAWER & CONFIRM MODAL STATE =================
  const [drawerOrder, setDrawerOrder] = useState<AdminOrderRecord | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    order: AdminOrderRecord;
    mode: 'approved' | 'rejected';
  } | null>(null);
  const [reviewReasonInput, setReviewReasonInput] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // ================= FETCH FUNCTIONS =================
  const fetchOverviewAll = useCallback(
    async (isSilentRefresh = false) => {
      if (!isSilentRefresh) {
        setOverviewLoading(true);
        setStatusLoading(true);
        setCategoryLoading(true);
        setTopProductsLoading(true);
        setLatestPendingLoading(true);
      }
      setOverviewError(null);
      setStatusError(null);
      setCategoryError(null);
      setTopProductsError(null);
      setLatestPendingError(null);

      try {
        const [ov, st, cat, top, pendingRes] = await Promise.all([
          getOverview(),
          getStatusBreakdown(),
          getByCategory(),
          getTopProducts(),
          listOrders({
            status: 'pending',
            timeRange: overviewTimeFilter,
            sortBy: 'createdAt',
            sortDir: 'desc',
            page: 1,
            pageSize: 5,
          }),
        ]);
        setOverviewData(ov);
        setStatusData(st);
        setCategoryData(cat);
        setTopProductsData(top);
        setLatestPendingOrders(pendingRes.items);
        hasAnimatedKpiRef.current = true;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Lỗi tải dữ liệu tổng quan.';
        setOverviewError(msg);
        setStatusError(msg);
        setCategoryError(msg);
        setTopProductsError(msg);
        setLatestPendingError(msg);
      } finally {
        setOverviewLoading(false);
        setStatusLoading(false);
        setCategoryLoading(false);
        setTopProductsLoading(false);
        setLatestPendingLoading(false);
      }
    },
    [overviewTimeFilter]
  );

  const fetchTimeseries = useCallback(
    async (range: 7 | 30 | 90, isSilentRefresh = false) => {
      if (!isSilentRefresh) {
        setTimeseriesLoading(true);
      }
      setTimeseriesError(null);
      try {
        const pts = await getOrdersTimeseries(range);
        setTimeseriesData(pts);
      } catch (err) {
        setTimeseriesError(
          err instanceof Error ? err.message : 'Không thể tải dữ liệu biểu đồ chuỗi thời gian.'
        );
      } finally {
        setTimeseriesLoading(false);
      }
    },
    []
  );

  const fetchOrdersList = useCallback(
    async (isSilentRefresh = false) => {
      if (!isSilentRefresh) {
        setOrdersLoading(true);
      }
      setOrdersError(null);
      try {
        const res = await listOrders({
          search: ordersSearch,
          status: ordersStatusFilter,
          category: ordersCategoryFilter,
          timeRange: ordersTimeFilter,
          sortBy: ordersSortBy,
          sortDir: ordersSortDir,
          page: ordersPage,
          pageSize: ordersPageSize,
        });
        setOrdersResult(res);
      } catch (err) {
        setOrdersError(
          err instanceof Error ? err.message : 'Không thể tải danh sách đơn hàng.'
        );
      } finally {
        setOrdersLoading(false);
      }
    },
    [
      ordersSearch,
      ordersStatusFilter,
      ordersCategoryFilter,
      ordersTimeFilter,
      ordersSortBy,
      ordersSortDir,
      ordersPage,
      ordersPageSize,
    ]
  );

  const fetchAuditLogsList = useCallback(
    async (isSilentRefresh = false) => {
      if (!isSilentRefresh) {
        setAuditLoading(true);
      }
      setAuditError(null);
      try {
        const logs = await listAuditLogs({ action: auditActionFilter });
        setAuditLogs(logs);
      } catch (err) {
        setAuditError(
          err instanceof Error ? err.message : 'Không thể tải nhật ký hoạt động.'
        );
      } finally {
        setAuditLoading(false);
      }
    },
    [auditActionFilter]
  );

  // Initial load & reactive updates
  useEffect(() => {
    fetchOverviewAll(false);
  }, [fetchOverviewAll]);

  useEffect(() => {
    fetchTimeseries(daysRange, false);
  }, [daysRange, fetchTimeseries]);

  useEffect(() => {
    fetchOrdersList(false);
  }, [fetchOrdersList]);

  useEffect(() => {
    fetchAuditLogsList(false);
  }, [fetchAuditLogsList]);

  // Subscribe to real-time order stream or review mutations without full reload
  useEffect(() => {
    const unsubscribe = subscribeAdminDataChange(() => {
      fetchOverviewAll(true);
      fetchTimeseries(daysRange, true);
      fetchOrdersList(true);
      fetchAuditLogsList(true);
    });
    return unsubscribe;
  }, [
    daysRange,
    fetchOverviewAll,
    fetchTimeseries,
    fetchOrdersList,
    fetchAuditLogsList,
  ]);

  // Open Approve / Reject Confirmation Modal
  const openReviewConfirm = (
    order: AdminOrderRecord,
    mode: 'approved' | 'rejected'
  ) => {
    setConfirmModal({ order, mode });
    setReviewReasonInput('');
    setReviewError('');
  };

  const handleConfirmReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmModal || isSubmittingReview) return;

    const { order, mode } = confirmModal;
    const trimmedReason = sanitizeText(reviewReasonInput);

    if (mode === 'rejected' && !trimmedReason) {
      setReviewError('Vui lòng nhập lý do từ chối đơn hàng.');
      return;
    }

    setIsSubmittingReview(true);
    setReviewError('');

    try {
      const updated = await reviewOrder(order.id, mode, trimmedReason);
      if (drawerOrder?.id === updated.id) {
        setDrawerOrder(updated);
      }
      setConfirmModal(null);
      setReviewReasonInput('');
      setActionBanner(
        mode === 'approved'
          ? `Đã phê duyệt đơn hàng ${updated.code} (${updated.companyName}).`
          : `Đã từ chối đơn hàng ${updated.code}. Lý do: ${trimmedReason}`
      );
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : 'Không thể xử lý đơn hàng.'
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const toggleSortColumn = (
    col: 'createdAt' | 'valueVnd' | 'companyName' | 'status'
  ) => {
    if (ordersSortBy === col) {
      setOrdersSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setOrdersSortBy(col);
      setOrdersSortDir('desc');
    }
    setOrdersPage(1);
  };

  // ================= KPI CARDS DEFINITION =================
  const kpiCards: {
    id: string;
    label: string;
    value: number;
    delta: number;
    formatter: (v: number) => string;
    tooltipTitle?: string;
    invertDeltaGood?: boolean;
  }[] = overviewData
    ? [
        {
          id: 'total',
          label: 'Tổng đơn',
          value: overviewData.totalOrders,
          delta: overviewData.totalOrdersDelta,
          formatter: (v: number) => Math.round(v).toLocaleString('vi-VN'),
        },
        {
          id: 'pending',
          label: 'Chờ duyệt',
          value: overviewData.pendingOrders,
          delta: overviewData.pendingOrdersDelta,
          formatter: (v: number) => Math.round(v).toLocaleString('vi-VN'),
        },
        {
          id: 'approved',
          label: 'Đã duyệt',
          value: overviewData.approvedOrders,
          delta: overviewData.approvedOrdersDelta,
          formatter: (v: number) => Math.round(v).toLocaleString('vi-VN'),
        },
        {
          id: 'rejected',
          label: 'Từ chối',
          value: overviewData.rejectedOrders,
          delta: overviewData.rejectedOrdersDelta,
          formatter: (v: number) => Math.round(v).toLocaleString('vi-VN'),
        },
        {
          id: 'value',
          label: 'Tổng giá trị đơn đã duyệt',
          value: overviewData.approvedValueVnd,
          delta: overviewData.approvedValueDelta,
          formatter: formatCompactVnd,
          tooltipTitle: formatVnd(overviewData.approvedValueVnd),
        },
        {
          id: 'rate',
          label: 'Tỷ lệ duyệt',
          value: overviewData.approvalRate,
          delta: overviewData.approvalRateDelta,
          formatter: (v: number) => `${v.toFixed(1)}%`,
        },
        {
          id: 'time',
          label: 'Thời gian xử lý TB',
          value: overviewData.avgProcessingHours,
          delta: overviewData.avgProcessingDelta,
          formatter: (v: number) => `${v.toFixed(1)} giờ`,
          invertDeltaGood: true,
        },
      ]
    : [];

  return (
    <div className="space-y-6 pb-12">
      {/* Feedback Banner */}
      {actionBanner && (
        <div
          role="status"
          className="bg-white border border-[#0B5CD5]/30 rounded-2xl px-4 py-3 shadow-xs flex items-center justify-between gap-3 animate-view-fade"
        >
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#0A1F44]">
            <CheckCircle2 className="w-4 h-4 text-[#0B5CD5] shrink-0" />
            <span>{sanitizeText(actionBanner)}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="p-1 text-slate-400 hover:text-slate-700"
            aria-label="Đóng thông báo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 1. TRANG TỔNG QUAN (/admin)                                           */}
      {/* ===================================================================== */}
      {activeSection === 'overview' && (
        <div className="space-y-6 animate-view-fade">
          {/* KPI Cards Row */}
          {overviewLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
              {Array.from({ length: 7 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs h-28 animate-pulse flex flex-col justify-between"
                >
                  <div className="h-3 w-2/3 bg-slate-200 rounded" />
                  <div className="h-6 w-1/2 bg-slate-200 rounded" />
                  <div className="h-3 w-1/3 bg-slate-100 rounded" />
                </div>
              ))}
            </div>
          ) : overviewError ? (
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
              <BlockErrorState
                message={overviewError}
                onRetry={() => fetchOverviewAll(false)}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
              {kpiCards.map((card) => {
                const isUp = card.delta >= 0;
                const isPositiveTrend = card.invertDeltaGood ? !isUp : isUp;
                return (
                  <div
                    key={card.id}
                    className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between"
                  >
                    <span className="text-xs font-medium text-slate-500">
                      {card.label}
                    </span>

                    <div
                      title={card.tooltipTitle}
                      className="my-2 text-base sm:text-lg font-bold text-[#0A1F44] whitespace-nowrap leading-snug"
                    >
                      <AnimatedKpiValue
                        value={card.value}
                        formatter={card.formatter}
                        shouldAnimateOnce={!hasAnimatedKpiRef.current}
                      />
                    </div>

                    <div className="flex items-center gap-1 text-[11px] font-mono tabular-nums">
                      {isUp ? (
                        <TrendingUp
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isPositiveTrend ? 'text-[#0B5CD5]' : 'text-[#D97706]'
                          }`}
                        />
                      ) : (
                        <TrendingDown
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isPositiveTrend ? 'text-[#0B5CD5]' : 'text-[#ED1B24]'
                          }`}
                        />
                      )}
                      <span
                        className={`font-semibold ${
                          isPositiveTrend ? 'text-[#0B5CD5]' : 'text-[#ED1B24]'
                        }`}
                      >
                        {isUp ? `+${card.delta}%` : `${card.delta}%`}
                      </span>
                      <span className="text-slate-400 font-sans">vs 7 ngày</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Row 2: Line/Area Chart (Orders per day 7/30/90d) + Donut Chart (Status Breakdown) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Area Chart: Orders per day */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#0A1F44]">
                    Biến động số lượng đơn hàng theo ngày
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Thống kê tổng số đơn và đơn đã duyệt trong {daysRange} ngày gần nhất
                  </p>
                </div>

                {/* 7 / 30 / 90 Days Selector */}
                <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 self-start">
                  {([7, 30, 90] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDaysRange(d)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        daysRange === d
                          ? 'bg-white text-[#0B5CD5] shadow-xs'
                          : 'text-slate-600 hover:text-[#0A1F44]'
                      }`}
                    >
                      {d} ngày
                    </button>
                  ))}
                </div>
              </div>

              {timeseriesLoading ? (
                <ChartSkeleton heightClass="h-[290px]" />
              ) : timeseriesError ? (
                <BlockErrorState
                  message={timeseriesError}
                  onRetry={() => fetchTimeseries(daysRange, false)}
                />
              ) : timeseriesData.length === 0 ? (
                <BlockEmptyState title="Không có dữ liệu chuỗi thời gian" />
              ) : (
                <div className="w-full h-[290px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={timeseriesData}
                      margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorOrdersTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0B5CD5" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#0B5CD5" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="colorOrdersApproved" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#64748B' }}
                        tickLine={false}
                        axisLine={{ stroke: '#CBD5E1' }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#64748B' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        formatter={(value, name) => {
                          const num = Number(value) || 0;
                          if (name === 'valueVnd') {
                            return [formatVnd(num), 'Tổng giá trị đơn'];
                          }
                          if (name === 'approvedCount') {
                            return [`${num.toLocaleString('vi-VN')} đơn`, 'Đã duyệt'];
                          }
                          return [`${num.toLocaleString('vi-VN')} đơn`, 'Tổng số đơn'];
                        }}
                        labelFormatter={(label) => `Ngày ${label}`}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #E2E8F0',
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        verticalAlign="top"
                        height={28}
                        formatter={(val) =>
                          val === 'ordersCount' ? 'Tổng số đơn' : 'Đơn đã duyệt'
                        }
                      />
                      <Area
                        type="monotone"
                        dataKey="ordersCount"
                        stroke="#0B5CD5"
                        strokeWidth={2.2}
                        fillOpacity={1}
                        fill="url(#colorOrdersTotal)"
                      />
                      <Area
                        type="monotone"
                        dataKey="approvedCount"
                        stroke="#06B6D4"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorOrdersApproved)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              <p className="text-[11px] text-slate-400 italic mt-3 pt-2 border-t border-slate-100">
                Dữ liệu minh họa
              </p>
            </div>

            {/* Donut Chart: Status Breakdown */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col">
              <div className="mb-4">
                <h2 className="text-sm sm:text-base font-bold text-[#0A1F44]">
                  Tỷ lệ trạng thái đơn hàng
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Phân bổ Chờ duyệt, Đã duyệt và Từ chối
                </p>
              </div>

              {statusLoading ? (
                <ChartSkeleton heightClass="h-[290px]" />
              ) : statusError ? (
                <BlockErrorState
                  message={statusError}
                  onRetry={() => fetchOverviewAll(false)}
                />
              ) : statusData.length === 0 ? (
                <BlockEmptyState title="Chưa có dữ liệu trạng thái" />
              ) : (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="w-full h-[210px] min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={82}
                          paddingAngle={3}
                        >
                          {statusData.map((entry) => (
                            <Cell key={entry.status} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [
                            `${Number(value || 0).toLocaleString('vi-VN')} đơn`,
                            'Số lượng',
                          ]}
                          contentStyle={{
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {statusData.map((item) => (
                      <div
                        key={item.status}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-2 text-slate-700 font-medium">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span>{item.name}</span>
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-[#0A1F44]">
                          {item.count.toLocaleString('vi-VN')} đơn ({item.percentage}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-[11px] text-slate-400 italic mt-3 pt-2 border-t border-slate-100">
                Dữ liệu minh họa
              </p>
            </div>
          </div>

          {/* Row 3: Category Bar Chart + Top 5 Products Horizontal Bar Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart: Orders & Value by Solution Group */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col">
              <div className="mb-4">
                <h2 className="text-sm sm:text-base font-bold text-[#0A1F44]">
                  Số đơn &amp; Giá trị theo nhóm giải pháp
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Điện toán đám mây, Văn phòng số &amp; Ký số, AI Voice &amp; Tổng đài, An toàn thông tin
                </p>
              </div>

              {categoryLoading ? (
                <ChartSkeleton heightClass="h-[280px]" />
              ) : categoryError ? (
                <BlockErrorState
                  message={categoryError}
                  onRetry={() => fetchOverviewAll(false)}
                />
              ) : categoryData.length === 0 ? (
                <BlockEmptyState title="Không có dữ liệu theo nhóm giải pháp" />
              ) : (
                <div className="w-full h-[280px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={categoryData}
                      margin={{ top: 10, right: 16, left: -8, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="shortName"
                        tick={{ fontSize: 11, fill: '#334155' }}
                        tickLine={false}
                        axisLine={{ stroke: '#CBD5E1' }}
                      />
                      <YAxis
                        yAxisId="left"
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#64748B' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tick={{ fontSize: 11, fill: '#06B6D4' }}
                        tickFormatter={(v) => `${v}tr`}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        formatter={(value, name, props) => {
                          const num = Number(value) || 0;
                          if (name === 'totalValueMillions') {
                            const fullVnd =
                              props?.payload?.totalValueVnd ?? num * 1_000_000;
                            return [
                              formatVnd(fullVnd),
                              'Tổng giá trị',
                            ];
                          }
                          return [`${num.toLocaleString('vi-VN')} đơn`, 'Số lượng đơn'];
                        }}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #E2E8F0',
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        verticalAlign="top"
                        height={28}
                        formatter={(val) =>
                          val === 'orderCount'
                            ? 'Số lượng đơn'
                            : 'Tổng giá trị (Triệu VND)'
                        }
                      />
                      <Bar
                        yAxisId="left"
                        dataKey="orderCount"
                        fill="#0B5CD5"
                        radius={[6, 6, 0, 0]}
                        barSize={26}
                      />
                      <Bar
                        yAxisId="right"
                        dataKey="totalValueMillions"
                        fill="#0A1F44"
                        radius={[6, 6, 0, 0]}
                        barSize={26}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
              <p className="text-[11px] text-slate-400 italic mt-3 pt-2 border-t border-slate-100">
                Dữ liệu minh họa
              </p>
            </div>

            {/* Horizontal Bar Chart: Top 5 Most Ordered Products */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col">
              <div className="mb-4">
                <h2 className="text-sm sm:text-base font-bold text-[#0A1F44]">
                  Top 5 sản phẩm được đặt nhiều nhất
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Xếp hạng theo tổng số lượng đơn đăng ký trong 90 ngày qua
                </p>
              </div>

              {topProductsLoading ? (
                <ChartSkeleton heightClass="h-[280px]" />
              ) : topProductsError ? (
                <BlockErrorState
                  message={topProductsError}
                  onRetry={() => fetchOverviewAll(false)}
                />
              ) : topProductsData.length === 0 ? (
                <BlockEmptyState title="Chưa có dữ liệu sản phẩm" />
              ) : (
                <div className="w-full h-[280px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={topProductsData}
                      margin={{ top: 6, right: 20, left: 12, bottom: 6 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#64748B' }}
                        tickLine={false}
                        axisLine={{ stroke: '#CBD5E1' }}
                      />
                      <YAxis
                        type="category"
                        dataKey="productName"
                        width={175}
                        tick={{ fontSize: 11, fill: '#0A1F44' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        formatter={(value, _name, props) => {
                          const count = Number(value) || 0;
                          const valVnd = props?.payload?.totalValueVnd || 0;
                          return [
                            `${count.toLocaleString('vi-VN')} đơn (${
                              valVnd > 0 ? formatVnd(valVnd) : 'Chờ báo giá'
                            })`,
                            'Tổng đơn đặt',
                          ];
                        }}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #E2E8F0',
                          fontSize: '12px',
                        }}
                      />
                      <Bar
                        dataKey="orderCount"
                        fill="#06B6D4"
                        radius={[0, 6, 6, 0]}
                        barSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
              <p className="text-[11px] text-slate-400 italic mt-3 pt-2 border-t border-slate-100">
                Dữ liệu minh họa
              </p>
            </div>
          </div>

          {/* Row 4: Table "Đơn chờ duyệt mới nhất" (5 rows) */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0A1F44]">
                  Đơn chờ duyệt mới nhất
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  5 yêu cầu đăng ký mới nhất đang chờ thẩm định theo mốc thời gian
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Time Filter for Overview Pending Table */}
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100">
                  {(
                    [
                      { id: 'all', label: 'Tất cả' },
                      { id: 'week', label: 'Tuần' },
                      { id: 'month', label: 'Tháng' },
                      { id: 'quarter', label: 'Quý' },
                    ] as const
                  ).map((tf) => (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => setOverviewTimeFilter(tf.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        overviewTimeFilter === tf.id
                          ? 'bg-white text-[#0B5CD5] shadow-xs'
                          : 'text-slate-600 hover:text-[#0A1F44]'
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>

                {onSelectSection && (
                  <button
                    type="button"
                    onClick={() => onSelectSection('orders')}
                    className="text-xs font-semibold text-[#0B5CD5] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Xem toàn bộ danh sách đơn &rarr;
                  </button>
                )}
              </div>
            </div>

            {latestPendingLoading ? (
              <TableSkeleton rows={5} />
            ) : latestPendingError ? (
              <BlockErrorState
                message={latestPendingError}
                onRetry={() => fetchOverviewAll(false)}
              />
            ) : latestPendingOrders.length === 0 ? (
              <BlockEmptyState
                title="Không có đơn hàng nào đang chờ duyệt"
                subtitle="Mọi đơn đăng ký mới sẽ tự động hiển thị tại đây theo thời gian thực."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                      <th className="py-3 pr-4">Mã đơn</th>
                      <th className="py-3 px-4">Doanh nghiệp</th>
                      <th className="py-3 px-4">Giải pháp đăng ký</th>
                      <th className="py-3 px-4">Nhóm giải pháp</th>
                      <th className="py-3 px-4 text-right">Giá trị</th>
                      <th className="py-3 px-4">Thời gian gửi</th>
                      <th className="py-3 pl-4 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {latestPendingOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3 pr-4 font-mono tabular-nums font-bold text-[#0B5CD5] whitespace-nowrap">
                          {sanitizeText(order.code)}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#0A1F44]">
                          <div className="max-w-[220px] truncate">
                            {sanitizeText(order.companyName)}
                          </div>
                          <div className="text-[11px] font-normal text-slate-500 truncate">
                            {sanitizeText(order.contactName)} · {sanitizeText(order.contactPhone)}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#0A1F44] font-medium">
                          {sanitizeText(order.productName)}
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                          {sanitizeText(order.categoryName)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0A1F44] whitespace-nowrap">
                          {formatOrderValue(order)}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                          {sanitizeText(order.createdAtFormatted)}
                        </td>
                        <td className="py-3 pl-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openReviewConfirm(order, 'approved')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B5CD5] hover:bg-[#094BB3] text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Duyệt</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openReviewConfirm(order, 'rejected')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-[#ED1B24] border border-red-200 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Từ chối</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDrawerOrder(order)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-[#0A1F44] text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#0B5CD5]" />
                              <span>Xem chi tiết</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. TRANG ĐƠN HÀNG (/admin/orders)                                     */}
      {/* ===================================================================== */}
      {activeSection === 'orders' && (
        <div className="space-y-5 animate-view-fade">
          {/* Filter & Search Toolbar Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            {/* Row 1: Time Range Filter (Tuần, Tháng, Quý, Tất cả) + Status Tabs */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              {/* Time Milestone Filter: Tất cả, Tuần, Tháng, Quý */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1F44]">
                  <Calendar className="w-3.5 h-3.5 text-[#0B5CD5]" />
                  <span>Mốc thời gian:</span>
                </span>
                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {(
                    [
                      { id: 'all', label: 'Tất cả thời gian' },
                      { id: 'week', label: 'Tuần này (7 ngày)' },
                      { id: 'month', label: 'Tháng này (30 ngày)' },
                      { id: 'quarter', label: 'Quý này (90 ngày)' },
                    ] as const
                  ).map((tf) => (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => {
                        setOrdersTimeFilter(tf.id);
                        setOrdersPage(1);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        ordersTimeFilter === tf.id
                          ? 'bg-[#0B5CD5] text-white shadow-xs'
                          : 'text-slate-600 hover:text-[#0A1F44]'
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Segmented Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl self-start">
                {(
                  [
                    { id: 'all', label: 'Tất cả trạng thái' },
                    { id: 'pending', label: 'Chờ xử lý' },
                    { id: 'in_progress', label: 'Đang thực hiện' },
                    { id: 'completed', label: 'Hoàn thành' },
                    { id: 'rejected', label: 'Đã hủy' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setOrdersStatusFilter(st.id);
                      setOrdersPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      ordersStatusFilter === st.id
                        ? 'bg-white text-[#0B5CD5] shadow-xs'
                        : 'text-slate-600 hover:text-[#0A1F44]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Search, Category Filter & Sort Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Period Processing Progress Summary */}
              {ordersResult?.periodStats && (
                <div className="flex-1 min-w-0 bg-slate-50/90 rounded-xl px-4 py-2.5 border border-slate-200/70">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                    <span className="font-semibold text-[#0A1F44]">
                      Tiến độ xử lý đơn (
                      {ordersTimeFilter === 'week'
                        ? 'Tuần - 7 ngày qua'
                        : ordersTimeFilter === 'month'
                        ? 'Tháng - 30 ngày qua'
                        : ordersTimeFilter === 'quarter'
                        ? 'Quý - 90 ngày qua'
                        : 'Toàn bộ thời gian'}
                      ):{' '}
                      <strong className="font-mono tabular-nums text-[#0B5CD5]">
                        {ordersResult.periodStats.approvedInPeriod +
                          ordersResult.periodStats.rejectedInPeriod}
                        /{ordersResult.periodStats.totalInPeriod} đơn
                      </strong>{' '}
                      ({ordersResult.periodStats.processedRate}% hoàn thành)
                    </span>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono tabular-nums">
                      <span className="text-[#0B5CD5] font-semibold">
                        Đã duyệt: {ordersResult.periodStats.approvedInPeriod}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-[#D97706] font-semibold">
                        Chờ duyệt: {ordersResult.periodStats.pendingInPeriod}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-[#ED1B24] font-semibold">
                        Từ chối: {ordersResult.periodStats.rejectedInPeriod}
                      </span>
                    </div>
                  </div>

                  {/* Multi-segment visual progress bar */}
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden flex">
                    {ordersResult.periodStats.totalInPeriod > 0 && (
                      <>
                        <div
                          style={{
                            width: `${
                              (ordersResult.periodStats.approvedInPeriod /
                                ordersResult.periodStats.totalInPeriod) *
                              100
                            }%`,
                          }}
                          className="h-full bg-[#0B5CD5] transition-all duration-300"
                          title={`Đã duyệt: ${ordersResult.periodStats.approvedInPeriod} đơn`}
                        />
                        <div
                          style={{
                            width: `${
                              (ordersResult.periodStats.rejectedInPeriod /
                                ordersResult.periodStats.totalInPeriod) *
                              100
                            }%`,
                          }}
                          className="h-full bg-[#ED1B24] transition-all duration-300"
                          title={`Từ chối: ${ordersResult.periodStats.rejectedInPeriod} đơn`}
                        />
                        <div
                          style={{
                            width: `${
                              (ordersResult.periodStats.pendingInPeriod /
                                ordersResult.periodStats.totalInPeriod) *
                              100
                            }%`,
                          }}
                          className="h-full bg-[#F59E0B] transition-all duration-300"
                          title={`Chờ duyệt: ${ordersResult.periodStats.pendingInPeriod} đơn`}
                        />
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={ordersSearch}
                    onChange={(e) => {
                      setOrdersSearch(e.target.value);
                      setOrdersPage(1);
                    }}
                    placeholder="Tìm mã đơn, công ty, email, sản phẩm..."
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white w-64"
                  />
                </div>

                <select
                  value={ordersCategoryFilter}
                  onChange={(e) => {
                    setOrdersCategoryFilter(
                      e.target.value as 'all' | AdminCategoryKey
                    );
                    setOrdersPage(1);
                  }}
                  aria-label="Lọc theo nhóm giải pháp"
                  className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-[#0A1F44] focus:outline-none focus:border-[#0B5CD5]"
                >
                  <option value="all">Tất cả nhóm giải pháp</option>
                  <option value="cloud">Điện toán đám mây</option>
                  <option value="office">Văn phòng số &amp; Ký số</option>
                  <option value="ai">AI Voice &amp; Tổng đài</option>
                  <option value="security">An toàn thông tin</option>
                </select>

                <div className="inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={`${ordersSortBy}:${ordersSortDir}`}
                    onChange={(e) => {
                      const [by, dir] = e.target.value.split(':') as [
                        'createdAt' | 'valueVnd' | 'companyName' | 'status',
                        'asc' | 'desc',
                      ];
                      setOrdersSortBy(by);
                      setOrdersSortDir(dir);
                      setOrdersPage(1);
                    }}
                    aria-label="Sắp xếp đơn hàng"
                    className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-[#0A1F44] focus:outline-none focus:border-[#0B5CD5]"
                  >
                    <option value="createdAt:desc">Mới nhất trước</option>
                    <option value="createdAt:asc">Cũ nhất trước</option>
                    <option value="valueVnd:desc">Giá trị: Cao đến thấp</option>
                    <option value="valueVnd:asc">Giá trị: Thấp đến cao</option>
                    <option value="companyName:asc">Tên doanh nghiệp (A-Z)</option>
                    <option value="status:asc">Theo trạng thái</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Orders Data Table Card */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            {ordersLoading ? (
              <TableSkeleton rows={8} />
            ) : ordersError ? (
              <BlockErrorState
                message={ordersError}
                onRetry={() => fetchOrdersList(false)}
              />
            ) : !ordersResult || ordersResult.items.length === 0 ? (
              <BlockEmptyState
                title="Không tìm thấy đơn hàng phù hợp"
                subtitle="Hãy thử thay đổi bộ lọc trạng thái, nhóm giải pháp hoặc từ khóa tìm kiếm."
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                        <th className="py-3 pr-3">Mã đơn</th>
                        <th className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() => toggleSortColumn('companyName')}
                            className="inline-flex items-center gap-1 hover:text-[#0A1F44] cursor-pointer"
                          >
                            <span>Doanh nghiệp &amp; Liên hệ</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        </th>
                        <th className="py-3 px-3">Giải pháp</th>
                        <th className="py-3 px-3">Nhóm giải pháp</th>
                        <th className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => toggleSortColumn('valueVnd')}
                            className="inline-flex items-center justify-end gap-1 hover:text-[#0A1F44] cursor-pointer"
                          >
                            <span>Giá trị (VND)</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        </th>
                        <th className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() => toggleSortColumn('status')}
                            className="inline-flex items-center gap-1 hover:text-[#0A1F44] cursor-pointer"
                          >
                            <span>Trạng thái</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        </th>
                        <th className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() => toggleSortColumn('createdAt')}
                            className="inline-flex items-center gap-1 hover:text-[#0A1F44] cursor-pointer"
                          >
                            <span>Ngày tạo</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        </th>
                        <th className="py-3 pl-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {ordersResult.items.map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="py-3 pr-3 font-mono tabular-nums font-bold text-[#0B5CD5] whitespace-nowrap">
                            {sanitizeText(order.code)}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-[#0A1F44] max-w-[230px] truncate">
                              {sanitizeText(order.companyName)}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate max-w-[230px]">
                              {sanitizeText(order.contactName)} ·{' '}
                              {sanitizeText(order.contactEmail)}
                            </div>
                          </td>
                          <td className="py-3 px-3 font-medium text-[#0A1F44]">
                            {sanitizeText(order.productName)}
                          </td>
                          <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                            {sanitizeText(order.categoryName)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#0A1F44] whitespace-nowrap">
                            {formatOrderValue(order)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {renderStatusLabel(order.status)}
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                            {sanitizeText(order.createdAtFormatted)}
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              {order.status === 'pending' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openReviewConfirm(order, 'approved')
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B5CD5] hover:bg-[#094BB3] text-white text-xs font-semibold transition-colors cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Duyệt</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openReviewConfirm(order, 'rejected')
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-[#ED1B24] border border-red-200 text-xs font-semibold transition-colors cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    <span>Từ chối</span>
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => setDrawerOrder(order)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-[#0A1F44] text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#0B5CD5]" />
                                <span>Chi tiết</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Footer */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span>
                      Hiển thị{' '}
                      <strong className="font-mono tabular-nums text-[#0A1F44]">
                        {(ordersResult.page - 1) * ordersResult.pageSize + 1}
                      </strong>{' '}
                      –{' '}
                      <strong className="font-mono tabular-nums text-[#0A1F44]">
                        {Math.min(
                          ordersResult.page * ordersResult.pageSize,
                          ordersResult.total
                        )}
                      </strong>{' '}
                      trên tổng số{' '}
                      <strong className="font-mono tabular-nums text-[#0A1F44]">
                        {ordersResult.total}
                      </strong>{' '}
                      đơn hàng
                    </span>

                    <select
                      value={ordersPageSize}
                      onChange={(e) => {
                        setOrdersPageSize(Number(e.target.value));
                        setOrdersPage(1);
                      }}
                      aria-label="Số dòng mỗi trang"
                      className="ml-2 px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-[#0A1F44]"
                    >
                      <option value={10}>10 / trang</option>
                      <option value={20}>20 / trang</option>
                      <option value={50}>50 / trang</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={ordersResult.page <= 1}
                      onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-[#0A1F44] font-semibold cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Trước</span>
                    </button>

                    <span className="px-3 py-1 font-mono tabular-nums font-semibold text-[#0A1F44]">
                      Trang {ordersResult.page} / {ordersResult.totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={ordersResult.page >= ordersResult.totalPages}
                      onClick={() =>
                        setOrdersPage((p) =>
                          Math.min(ordersResult.totalPages, p + 1)
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-[#0A1F44] font-semibold cursor-pointer"
                    >
                      <span>Sau</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2.5 TRANG QUẢN LÝ SẢN PHẨM (/admin/products)                          */}
      {/* ===================================================================== */}
      {activeSection === 'products' && (
        <AdminProductsSection onActionBanner={setActionBanner} />
      )}

      {/* ===================================================================== */}
      {/* 3. TRANG NHẬT KÝ HOẠT ĐỘNG (/admin/audit)                             */}
      {/* ===================================================================== */}
      {activeSection === 'audit' && (
        <div className="space-y-5 animate-view-fade">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0A1F44]">
                Nhật ký hoạt động quản trị
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Theo dõi đầy đủ lịch sử đăng nhập, phê duyệt/từ chối đơn, tạo/sửa/đổi trạng thái/ẩn/khôi phục sản phẩm và đăng xuất
              </p>
            </div>

            {/* Action Type Filter */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl self-start">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'login', label: 'Đăng nhập' },
                  { id: 'approve', label: 'Duyệt đơn' },
                  { id: 'reject', label: 'Từ chối' },
                  { id: 'product_create', label: 'Tạo sản phẩm' },
                  { id: 'product_update', label: 'Sửa sản phẩm' },
                  { id: 'product_status', label: 'Đổi trạng thái' },
                  { id: 'product_hide', label: 'Ẩn sản phẩm' },
                  { id: 'product_restore', label: 'Khôi phục' },
                  { id: 'logout', label: 'Đăng xuất' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAuditActionFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    auditActionFilter === tab.id
                      ? 'bg-white text-[#0B5CD5] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A1F44]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            {auditLoading ? (
              <TableSkeleton rows={6} />
            ) : auditError ? (
              <BlockErrorState
                message={auditError}
                onRetry={() => fetchAuditLogsList(false)}
              />
            ) : auditLogs.length === 0 ? (
              <BlockEmptyState
                title="Không có bản ghi nhật ký nào"
                subtitle="Chưa có hoạt động nào khớp với bộ lọc hiện tại."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                      <th className="py-3 pr-4">Thời gian</th>
                      <th className="py-3 px-4">Người thực hiện</th>
                      <th className="py-3 px-4">Hành động</th>
                      <th className="py-3 px-4">Đối tượng / Mã đơn</th>
                      <th className="py-3 px-4">Chi tiết</th>
                      <th className="py-3 pl-4 text-right">Địa chỉ IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {auditLogs.map((log) => (
                      <tr
                        key={log.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3 pr-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                          {sanitizeText(log.timestampFormatted)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#0A1F44]">
                            {sanitizeText(log.actorEmail)}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {sanitizeText(log.actorName)}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-semibold">
                          {log.action === 'approve' && (
                            <span className="inline-flex items-center gap-1.5 text-[#0B5CD5]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{sanitizeText(log.actionLabel)}</span>
                            </span>
                          )}
                          {log.action === 'reject' && (
                            <span className="inline-flex items-center gap-1.5 text-[#ED1B24]">
                              <XCircle className="w-3.5 h-3.5" />
                              <span>{sanitizeText(log.actionLabel)}</span>
                            </span>
                          )}
                          {log.action === 'login' && (
                            <span className="inline-flex items-center gap-1.5 text-emerald-700">
                              <LogIn className="w-3.5 h-3.5" />
                              <span>{sanitizeText(log.actionLabel)}</span>
                            </span>
                          )}
                          {log.action === 'logout' && (
                            <span className="inline-flex items-center gap-1.5 text-slate-600">
                              <LogOut className="w-3.5 h-3.5" />
                              <span>{sanitizeText(log.actionLabel)}</span>
                            </span>
                          )}
                          {log.action === 'product_create' && (
                            <span className="inline-flex items-center gap-1.5 text-emerald-700">
                              <PackagePlus className="w-3.5 h-3.5" />
                              <span>{sanitizeText(log.actionLabel)}</span>
                            </span>
                          )}
                          {log.action === 'product_update' && (
                            <span className="inline-flex items-center gap-1.5 text-[#0B5CD5]">
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{sanitizeText(log.actionLabel)}</span>
                            </span>
                          )}
                          {log.action === 'product_status' && (
                            <span className="inline-flex items-center gap-1.5 text-amber-700">
                              <Tag className="w-3.5 h-3.5" />
                              <span>{sanitizeText(log.actionLabel)}</span>
                            </span>
                          )}
                          {log.action === 'product_hide' && (
                            <span className="inline-flex items-center gap-1.5 text-slate-600">
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>{sanitizeText(log.actionLabel)}</span>
                            </span>
                          )}
                          {log.action === 'product_restore' && (
                            <span className="inline-flex items-center gap-1.5 text-emerald-700">
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{sanitizeText(log.actionLabel)}</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {log.orderCode ? (
                            <span className="font-mono font-bold text-[#0B5CD5]">
                              {sanitizeText(log.orderCode)}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                          {log.targetName && (
                            <div className="text-[11px] text-slate-500 max-w-[220px] truncate">
                              {sanitizeText(log.targetName)}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-700 max-w-[320px]">
                          {sanitizeText(log.details)}
                        </td>
                        <td className="py-3 pl-4 text-right font-mono tabular-nums text-slate-400 whitespace-nowrap">
                          {sanitizeText(log.ipAddress)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* RIGHT SLIDE-OVER ORDER DETAIL DRAWER                                  */}
      {/* ===================================================================== */}
      {drawerOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#0A1F44]/40 backdrop-blur-xs"
            onClick={() => setDrawerOrder(null)}
          />

          <div
            data-lenis-prevent
            className="relative z-10 w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between overflow-y-auto animate-view-fade"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-slate-200 flex items-start justify-between gap-4 sticky top-0 bg-white z-10">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#0B5CD5]">
                    {sanitizeText(drawerOrder.code)}
                  </span>
                  <span>·</span>
                  {renderStatusLabel(drawerOrder.status)}
                </div>
                <h3 className="text-base font-bold text-[#0A1F44] mt-1">
                  {sanitizeText(drawerOrder.productName)}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {sanitizeText(drawerOrder.categoryName)} · Ngày tạo:{' '}
                  <span className="font-mono tabular-nums">
                    {sanitizeText(drawerOrder.createdAtFormatted)}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOrder(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
                aria-label="Đóng ngăn chi tiết"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 space-y-5 flex-1 text-xs">
              {/* Customer Organization Info */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-[#0A1F44]">
                  <Building2 className="w-4 h-4 text-[#0B5CD5]" />
                  <span>Thông tin Doanh nghiệp đăng ký</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div>
                    <span className="text-slate-500">Doanh nghiệp:</span>
                    <p className="font-semibold text-[#0A1F44] mt-0.5">
                      {sanitizeText(drawerOrder.companyName)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Mã số thuế:</span>
                    <p className="font-mono tabular-nums font-semibold text-[#0A1F44] mt-0.5">
                      {sanitizeText(drawerOrder.taxId)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Người đại diện liên hệ:</span>
                    <p className="font-semibold text-[#0A1F44] mt-0.5">
                      {sanitizeText(drawerOrder.contactName)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Phòng ban / Đơn vị:</span>
                    <p className="font-semibold text-[#0A1F44] mt-0.5">
                      {sanitizeText(drawerOrder.department)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Email:</span>
                    <p className="font-semibold text-[#0A1F44] mt-0.5">
                      {sanitizeText(drawerOrder.contactEmail)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Số điện thoại:</span>
                    <p className="font-mono tabular-nums font-semibold text-[#0A1F44] mt-0.5">
                      {sanitizeText(drawerOrder.contactPhone)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Financial & SLA Info */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-500">Giá trị đơn:</span>
                  <p className="text-sm font-mono tabular-nums font-bold text-[#0B5CD5] mt-0.5">
                    {formatOrderValue(drawerOrder)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Chu kỳ thanh toán:</span>
                  <p className="font-semibold text-[#0A1F44] mt-0.5">
                    {sanitizeText(drawerOrder.billingCycle)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Mô hình triển khai:</span>
                  <p className="font-semibold text-[#0A1F44] mt-0.5">
                    {sanitizeText(drawerOrder.deploymentMode)}
                  </p>
                </div>
                {drawerOrder.sla && (
                  <div>
                    <span className="text-slate-500">Cam kết SLA:</span>
                    <p className="font-mono tabular-nums font-semibold text-[#0A1F44] mt-0.5">
                      {sanitizeText(drawerOrder.sla)}
                    </p>
                  </div>
                )}
              </div>

              {/* Technical Specs */}
              <div>
                <h4 className="font-bold text-[#0A1F44] mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#0B5CD5]" />
                  <span>Cấu hình kỹ thuật yêu cầu</span>
                </h4>
                <div className="space-y-1.5">
                  {drawerOrder.specs.map((sp, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-2 px-3 rounded-xl bg-slate-50 border border-slate-200/60"
                    >
                      <span className="text-slate-600">{sanitizeText(sp.label)}</span>
                      <span className="font-semibold text-[#0A1F44]">
                        {sanitizeText(sp.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Notes */}
              <div>
                <h4 className="font-bold text-[#0A1F44] mb-1.5">
                  Ghi chú triển khai
                </h4>
                <p className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 leading-relaxed">
                  {sanitizeText(drawerOrder.notes)}
                </p>
              </div>

              {/* Review History if Reviewed */}
              {drawerOrder.status !== 'pending' && (
                <div
                  className={`p-4 rounded-2xl border ${
                    drawerOrder.status === 'approved'
                      ? 'bg-[#F4F9FF] border-[#0B5CD5]/25'
                      : 'bg-red-50/70 border-red-200'
                  }`}
                >
                  <p className="font-bold text-[#0A1F44]">
                    Kết quả thẩm định ({sanitizeText(drawerOrder.reviewedBy)} ·{' '}
                    <span className="font-mono tabular-nums">
                      {sanitizeText(drawerOrder.reviewedAtFormatted)}
                    </span>
                    )
                  </p>
                  <p className="text-slate-700 mt-1">
                    {sanitizeText(drawerOrder.reviewReason)}
                  </p>
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-5 border-t border-slate-200 bg-white sticky bottom-0 flex items-center justify-end gap-2.5">
              {drawerOrder.status === 'pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => openReviewConfirm(drawerOrder, 'approved')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B5CD5] hover:bg-[#094BB3] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Duyệt đơn</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openReviewConfirm(drawerOrder, 'rejected')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-[#ED1B24] border border-red-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Từ chối</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setDrawerOrder(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0A1F44] cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* APPROVE / REJECT CONFIRMATION MODAL                                   */}
      {/* ===================================================================== */}
      {confirmModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1F44]/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmModal(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0A1F44] flex items-center gap-2">
                {confirmModal.mode === 'approved' ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-[#0B5CD5]" />
                    <span>Xác nhận phê duyệt đơn hàng</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-[#ED1B24]" />
                    <span>Xác nhận từ chối đơn hàng</span>
                  </>
                )}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-600 mb-4 space-y-1">
              <p>
                Mã đơn:{' '}
                <strong className="font-mono text-[#0B5CD5]">
                  {sanitizeText(confirmModal.order.code)}
                </strong>
              </p>
              <p>
                Doanh nghiệp:{' '}
                <strong className="text-[#0A1F44]">
                  {sanitizeText(confirmModal.order.companyName)}
                </strong>
              </p>
              <p>
                Giải pháp:{' '}
                <strong className="text-[#0A1F44]">
                  {sanitizeText(confirmModal.order.productName)}
                </strong>{' '}
                (
                <span className="font-mono tabular-nums font-semibold">
                  {formatOrderValue(confirmModal.order)}
                </span>
                )
              </p>
            </div>

            <form onSubmit={handleConfirmReviewSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="review-reason-textarea"
                  className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                >
                  {confirmModal.mode === 'rejected' ? (
                    <>
                      Lý do từ chối <span className="text-[#ED1B24]">*</span>
                    </>
                  ) : (
                    'Ghi chú phê duyệt (tùy chọn)'
                  )}
                </label>
                <textarea
                  id="review-reason-textarea"
                  rows={3}
                  value={reviewReasonInput}
                  onChange={(e) => {
                    setReviewReasonInput(e.target.value);
                    setReviewError('');
                  }}
                  placeholder={
                    confirmModal.mode === 'rejected'
                      ? 'Nhập lý do từ chối bắt buộc...'
                      : 'Nhập ghi chú bàn giao hoặc để trống...'
                  }
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white"
                />
                {reviewError && (
                  <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                    {sanitizeText(reviewError)}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className={`px-5 py-2 rounded-xl text-white text-xs font-semibold transition-colors cursor-pointer ${
                    confirmModal.mode === 'approved'
                      ? 'bg-[#0B5CD5] hover:bg-[#094BB3]'
                      : 'bg-[#ED1B24] hover:bg-red-700'
                  } disabled:opacity-50`}
                >
                  {isSubmittingReview
                    ? 'Đang xử lý...'
                    : confirmModal.mode === 'approved'
                    ? 'Xác nhận Duyệt'
                    : 'Xác nhận Từ chối'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
