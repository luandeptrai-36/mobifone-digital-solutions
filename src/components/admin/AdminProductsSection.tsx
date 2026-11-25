import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  ArrowUpDown,
  Pencil,
  EyeOff,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { ManagedProduct, ProductStatus } from '../../types';
import {
  AdminCategoryKey,
  CATEGORY_LABELS,
  ListProductsResult,
  PRICE_TYPE_LABELS,
  STATUS_LABELS,
  formatVnd,
  isProductNew,
  listProducts,
  sanitizeText,
  setProductStatus,
  subscribeProductsChange,
} from '../../services/api';
import { renderProductIcon } from '../../utils/productIcons';
import { AdminProductDrawer } from './AdminProductDrawer';

interface AdminProductsSectionProps {
  onActionBanner?: (message: string) => void;
}

function formatDateTimeDisplay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function renderProductStatusBadge(status: ProductStatus) {
  if (status === 'published') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span>{STATUS_LABELS.published}</span>
      </span>
    );
  }
  if (status === 'draft') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        <span>{STATUS_LABELS.draft}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
      <span>{STATUS_LABELS.hidden}</span>
    </span>
  );
}

export const AdminProductsSection: React.FC<AdminProductsSectionProps> = ({
  onActionBanner,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | AdminCategoryKey>(
    'all'
  );
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [result, setResult] = useState<ListProductsResult | null>(null);
  const [allSlugs, setAllSlugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [editingProduct, setEditingProduct] = useState<ManagedProduct | null>(
    null
  );

  // Soft-hide / restore confirm modal state
  const [statusModalTarget, setStatusModalTarget] = useState<{
    product: ManagedProduct;
    nextStatus: ProductStatus;
  } | null>(null);
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const fetchProducts = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError(null);
      try {
        const [paged, allRes] = await Promise.all([
          listProducts({
            search,
            category: categoryFilter,
            status: statusFilter,
            includeAllStatuses: true,
            sortBy: 'updatedAt',
            sortDir,
            page,
            pageSize,
          }),
          listProducts({
            includeAllStatuses: true,
            status: 'all',
            page: 1,
            pageSize: 500,
          }),
        ]);
        setResult(paged);
        setAllSlugs(allRes.items.map((p) => p.slug));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách sản phẩm.'
        );
      } finally {
        setLoading(false);
      }
    },
    [search, categoryFilter, statusFilter, sortDir, page, pageSize]
  );

  useEffect(() => {
    fetchProducts(false);
  }, [fetchProducts]);

  useEffect(() => {
    const unsubscribe = subscribeProductsChange(() => {
      fetchProducts(true);
    });
    return unsubscribe;
  }, [fetchProducts]);

  const openCreateDrawer = () => {
    setDrawerMode('create');
    setEditingProduct(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (prod: ManagedProduct) => {
    setDrawerMode('edit');
    setEditingProduct(prod);
    setDrawerOpen(true);
  };

  const handleConfirmStatusChange = async () => {
    if (!statusModalTarget || statusSubmitting) return;
    setStatusSubmitting(true);
    setStatusError(null);
    try {
      const updated = await setProductStatus(
        statusModalTarget.product.id,
        statusModalTarget.nextStatus
      );
      setStatusModalTarget(null);
      onActionBanner?.(
        updated.status === 'hidden'
          ? `Đã ẩn sản phẩm "${updated.name}" khỏi website công khai.`
          : `Đã khôi phục sản phẩm "${updated.name}" về trạng thái Hiển thị.`
      );
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'Không thể thay đổi trạng thái.'
      );
    } finally {
      setStatusSubmitting(false);
    }
  };

  const stats = result?.stats;

  return (
    <div className="space-y-5 animate-view-fade">
      {/* Top 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Tổng sản phẩm
          </span>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#0A1F44]">
            {stats ? stats.total : '—'}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Đang hiển thị
          </span>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-emerald-700">
            {stats ? stats.published : '—'}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Bản nháp
          </span>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#D97706]">
            {stats ? stats.draft : '—'}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Thêm mới trong 30 ngày
          </span>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#0B5CD5]">
            {stats ? stats.newLast30Days : '—'}
          </div>
        </div>
      </div>

      {/* Filter & Actions Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo tên sản phẩm hoặc slug..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value as 'all' | AdminCategoryKey);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-[#0A1F44] focus:outline-none focus:border-[#0B5CD5]"
            >
              <option value="all">Tất cả nhóm giải pháp</option>
              {(Object.keys(CATEGORY_LABELS) as AdminCategoryKey[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {CATEGORY_LABELS[key]}
                  </option>
                )
              )}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | ProductStatus);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-[#0A1F44] focus:outline-none focus:border-[#0B5CD5]"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="published">Hiển thị</option>
              <option value="draft">Nháp</option>
              <option value="hidden">Đã ẩn</option>
            </select>

            {/* Sort Button */}
            <button
              type="button"
              onClick={() =>
                setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'))
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0A1F44] cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#0B5CD5]" />
              <span>
                Cập nhật: {sortDir === 'desc' ? 'Mới nhất' : 'Cũ nhất'}
              </span>
            </button>

            {/* Add New Product CTA */}
            <button
              type="button"
              onClick={openCreateDrawer}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B5CD5] hover:bg-[#094BB3] text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm sản phẩm mới</span>
            </button>
          </div>
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
        {loading ? (
          <div className="space-y-2.5 py-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-14 w-full rounded-xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="py-10 px-4 text-center flex flex-col items-center gap-2.5">
            <AlertCircle className="w-6 h-6 text-[#ED1B24]" />
            <p className="text-xs font-semibold text-[#0A1F44]">
              {sanitizeText(error)}
            </p>
            <button
              type="button"
              onClick={() => fetchProducts(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B5CD5] text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Thử tải lại</span>
            </button>
          </div>
        ) : !result || result.items.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <p className="text-xs font-bold text-[#0A1F44]">
              Không tìm thấy sản phẩm phù hợp
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Thử thay đổi từ khóa hoặc bộ lọc trạng thái / nhóm giải pháp.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 pr-4">Sản phẩm</th>
                    <th className="py-3 px-4">Nhóm giải pháp</th>
                    <th className="py-3 px-4">Giá &amp; Loại giá</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          setSortDir((p) => (p === 'desc' ? 'asc' : 'desc'))
                        }
                        className="inline-flex items-center gap-1 hover:text-[#0B5CD5] cursor-pointer"
                      >
                        <span>Ngày cập nhật</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 pl-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {result.items.map((item) => {
                    const isNew = isProductNew(item);
                    const isHidden = item.status === 'hidden';
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3.5 pr-4">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#EAF3FF] text-[#0B5CD5] flex items-center justify-center shrink-0 mt-0.5">
                              {renderProductIcon(item.iconKey, 'w-4 h-4')}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-[#0A1F44]">
                                  {sanitizeText(item.name)}
                                </span>
                                {isNew && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white">
                                    <Sparkles className="w-2.5 h-2.5" />
                                    <span>Mới</span>
                                  </span>
                                )}
                                <span className="text-[10px] font-mono text-slate-400">
                                  v{item.version}
                                </span>
                              </div>
                              <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                                {sanitizeText(item.slug)}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                          {sanitizeText(CATEGORY_LABELS[item.category])}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="space-y-1">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                                item.priceType === 'official'
                                  ? 'bg-[#EAF3FF] text-[#0B5CD5] border-[#0B5CD5]/25'
                                  : item.priceType === 'reference'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              {item.priceType === 'contact'
                                ? 'Liên hệ'
                                : PRICE_TYPE_LABELS[item.priceType]}
                            </span>
                            <div className="font-mono tabular-nums font-semibold text-[#0A1F44]">
                              {item.priceType === 'contact' ||
                              item.priceAmount === null
                                ? 'Liên hệ báo giá'
                                : formatVnd(item.priceAmount)}
                            </div>
                            {item.priceType !== 'contact' && item.pricingUnit && (
                              <div className="text-[11px] text-slate-500">
                                {sanitizeText(item.pricingUnit)}
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {renderProductStatusBadge(item.status)}
                        </td>

                        <td className="py-3.5 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                          {formatDateTimeDisplay(item.updatedAt)}
                        </td>

                        <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditDrawer(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EAF3FF] hover:bg-[#dcebff] text-[#0B5CD5] text-xs font-semibold cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Sửa</span>
                            </button>

                            {isHidden ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setStatusError(null);
                                  setStatusModalTarget({
                                    product: item,
                                    nextStatus: 'published',
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Khôi phục</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setStatusError(null);
                                  setStatusModalTarget({
                                    product: item,
                                    nextStatus: 'hidden',
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-[#ED1B24] border border-slate-200 text-xs font-semibold cursor-pointer"
                              >
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>Ẩn</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3 text-slate-500">
                <span>
                  Hiển thị{' '}
                  <strong className="text-[#0A1F44] font-mono tabular-nums">
                    {result.items.length}
                  </strong>{' '}
                  /{' '}
                  <strong className="text-[#0A1F44] font-mono tabular-nums">
                    {result.total}
                  </strong>{' '}
                  sản phẩm
                </span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[#0A1F44] font-mono text-xs"
                >
                  <option value={10}>10 / trang</option>
                  <option value={20}>20 / trang</option>
                  <option value={50}>50 / trang</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={result.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-[#0A1F44] font-semibold cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Trước</span>
                </button>
                <span className="font-mono tabular-nums text-slate-600 px-2">
                  Trang {result.page} / {result.totalPages}
                </span>
                <button
                  type="button"
                  disabled={result.page >= result.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(result.totalPages, p + 1))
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

      {/* Add / Edit Slide-over Drawer */}
      <AdminProductDrawer
        isOpen={drawerOpen}
        mode={drawerMode}
        product={editingProduct}
        existingSlugs={allSlugs}
        onClose={() => setDrawerOpen(false)}
        onReloadProduct={(fresh) => setEditingProduct(fresh)}
        onSaved={(saved, action) => {
          setDrawerOpen(false);
          fetchProducts(true);
          onActionBanner?.(
            action === 'create'
              ? `Đã tạo mới sản phẩm "${saved.name}" (${saved.slug}).`
              : `Đã cập nhật sản phẩm "${saved.name}" (v${saved.version}).`
          );
        }}
      />

      {/* Soft Hide / Restore Confirmation Modal */}
      {statusModalTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1F44]/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !statusSubmitting && setStatusModalTarget(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm sm:text-base font-bold text-[#0A1F44] flex items-center gap-2">
                {statusModalTarget.nextStatus === 'hidden' ? (
                  <>
                    <EyeOff className="w-4 h-4 text-[#ED1B24]" />
                    <span>Xác nhận ẩn sản phẩm</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Xác nhận khôi phục sản phẩm</span>
                  </>
                )}
              </h3>
              <button
                type="button"
                onClick={() => !statusSubmitting && setStatusModalTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
              <p>
                Sản phẩm:{' '}
                <strong className="text-[#0A1F44]">
                  {sanitizeText(statusModalTarget.product.name)}
                </strong>{' '}
                (
                <span className="font-mono text-[#0B5CD5]">
                  {sanitizeText(statusModalTarget.product.slug)}
                </span>
                )
              </p>
              {statusModalTarget.nextStatus === 'hidden' ? (
                <p>
                  Sản phẩm sau khi ẩn sẽ không hiển thị trên website công khai và không thể đặt mua mới. Các đơn hàng đã phát sinh trước đây vẫn giữ nguyên tên và giá tại thời điểm đặt.
                </p>
              ) : (
                <p>
                  Sản phẩm sẽ được khôi phục về trạng thái <strong>Hiển thị</strong> và xuất hiện trở lại trên website công khai.
                </p>
              )}
              {statusError && (
                <p className="text-xs font-semibold text-[#ED1B24]">
                  {sanitizeText(statusError)}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={statusSubmitting}
                onClick={() => setStatusModalTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={statusSubmitting}
                onClick={handleConfirmStatusChange}
                className={`px-4 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                  statusModalTarget.nextStatus === 'hidden'
                    ? 'bg-[#ED1B24] hover:bg-red-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {statusSubmitting
                  ? 'Đang xử lý...'
                  : statusModalTarget.nextStatus === 'hidden'
                  ? 'Xác nhận Ẩn'
                  : 'Xác nhận Khôi phục'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
