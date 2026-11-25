import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  X,
  Eye,
  ArrowLeft,
  Plus,
  Trash2,
  History,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  FileEdit,
  Sparkles,
} from 'lucide-react';
import {
  ManagedProduct,
  PriceType,
  ProductHistoryEntry,
  ProductIconKey,
  ProductItem,
  ProductStatus,
} from '../../types';
import {
  AdminCategoryKey,
  CATEGORY_LABELS,
  PRICE_TYPE_LABELS,
  STATUS_LABELS,
  createProduct,
  getProduct,
  listProductHistory,
  sanitizeText,
  updateProduct,
} from '../../services/api';
import {
  ProductFormValues,
  createProductFormSchema,
  slugifyVietnamese,
} from '../../schemas/productSchema';
import { PRODUCT_ICON_OPTIONS, renderProductIcon } from '../../utils/productIcons';
import { ProductCard } from '../ProductCard';

interface AdminProductDrawerProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  product: ManagedProduct | null;
  existingSlugs: string[];
  onClose: () => void;
  onSaved: (saved: ManagedProduct, action: 'create' | 'update') => void;
  onReloadProduct?: (fresh: ManagedProduct) => void;
}

type FieldErrors = Partial<Record<keyof ProductFormValues | `features.${number}`, string>>;

const STANDARD_PRICING_UNITS = [
  'VNĐ / tháng',
  'VNĐ / năm',
  'VNĐ / người dùng / tháng',
  'VNĐ / gói',
  'VNĐ / lần',
];

function todayDateInput(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function buildInitialValues(product: ManagedProduct | null): ProductFormValues {
  if (!product) {
    return {
      name: '',
      nameEn: '',
      slug: '',
      category: 'cloud',
      tagline: '',
      description: '',
      features: [''],
      iconKey: 'cloud',
      priceType: 'official',
      priceAmount: '',
      pricingUnit: 'VNĐ / tháng',
      priceNote: '',
      priceSource: '',
      priceCheckedAt: todayDateInput(),
      status: 'draft',
      isNew: false,
    };
  }

  return {
    name: product.name || '',
    nameEn: product.nameEn || '',
    slug: product.slug || '',
    category: product.category,
    tagline: product.tagline || '',
    description: product.description || product.shortDesc || product.fullDesc || '',
    features:
      product.features && product.features.length > 0
        ? product.features.slice(0, 3)
        : [''],
    iconKey: product.iconKey || 'cloud',
    priceType: product.priceType || 'reference',
    priceAmount:
      product.priceType === 'contact' || product.priceAmount === null
        ? ''
        : String(product.priceAmount),
    pricingUnit: product.pricingUnit || 'VNĐ / tháng',
    priceNote: product.priceNote || '',
    priceSource: product.priceSource || '',
    priceCheckedAt: product.priceCheckedAt || todayDateInput(),
    status: product.status || 'published',
    isNew: Boolean(product.isNew),
  };
}

export const AdminProductDrawer: React.FC<AdminProductDrawerProps> = ({
  isOpen,
  mode,
  product,
  existingSlugs,
  onClose,
  onSaved,
  onReloadProduct,
}) => {
  const [activeTab, setActiveTab] = useState<'form' | 'history'>('form');
  const [showPreview, setShowPreview] = useState(false);

  const [formValues, setFormValues] = useState<ProductFormValues>(() =>
    buildInitialValues(product)
  );
  const [initialSnapshot, setInitialSnapshot] = useState<string>(() =>
    JSON.stringify(buildInitialValues(product))
  );
  const [slugTouched, setSlugTouched] = useState<boolean>(mode === 'edit');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isConflictError, setIsConflictError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);

  // History state
  const [historyItems, setHistoryItems] = useState<ProductHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const init = buildInitialValues(product);
    setFormValues(init);
    setInitialSnapshot(JSON.stringify(init));
    setSlugTouched(mode === 'edit');
    setFieldErrors({});
    setSubmitError(null);
    setIsConflictError(false);
    setShowPreview(false);
    setActiveTab('form');
    setShowUnsavedConfirm(false);
  }, [isOpen, mode, product]);

  const loadHistory = useCallback(async (productId: string) => {
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const list = await listProductHistory(productId);
      setHistoryItems(list);
    } catch (err) {
      setHistoryError(
        err instanceof Error ? err.message : 'Không thể tải lịch sử cập nhật.'
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && mode === 'edit' && product && activeTab === 'history') {
      loadHistory(product.id);
    }
  }, [isOpen, mode, product, activeTab, loadHistory]);

  const isDirty = useMemo(
    () => JSON.stringify(formValues) !== initialSnapshot,
    [formValues, initialSnapshot]
  );

  const attemptClose = useCallback(() => {
    if (isSubmitting) return;
    if (isDirty) {
      setShowUnsavedConfirm(true);
    } else {
      onClose();
    }
  }, [isDirty, isSubmitting, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showUnsavedConfirm) {
          setShowUnsavedConfirm(false);
        } else {
          attemptClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showUnsavedConfirm, attemptClose]);

  if (!isOpen) return null;

  const updateField = <K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K]
  ) => {
    setFormValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'name' && !slugTouched) {
        next.slug = slugifyVietnamese(String(value));
      }
      if (field === 'status') {
        if (value === 'draft' || value === 'hidden') {
          next.isNew = false;
        } else if (value === 'published') {
          next.isNew = true;
        }
      }
      return next;
    });
    if (field === 'slug') {
      setSlugTouched(true);
    }
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
    setSubmitError(null);
  };

  const handleFeatureChange = (index: number, value: string) => {
    setFormValues((prev) => {
      const nextFeatures = [...prev.features];
      nextFeatures[index] = value;
      return { ...prev, features: nextFeatures };
    });
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy[`features.${index}`];
      delete copy.features;
      return copy;
    });
  };

  const handleAddFeature = () => {
    if (formValues.features.length >= 3) return;
    setFormValues((prev) => ({
      ...prev,
      features: [...prev.features, ''],
    }));
  };

  const handleRemoveFeature = (index: number) => {
    setFormValues((prev) => ({
      ...prev,
      features: prev.features.filter((_, idx) => idx !== index),
    }));
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy[`features.${index}`];
      delete copy.features;
      return copy;
    });
  };

  const buildPayloadForValidation = (): ProductFormValues => {
    const trimmedFeatures = formValues.features.map((f) => f.trim());
    // If the user left only 1 empty initial row without typing anything, treat features as empty unless they have multiple rows
    const cleanedFeatures =
      trimmedFeatures.length === 1 && trimmedFeatures[0] === ''
        ? []
        : trimmedFeatures;
    return {
      ...formValues,
      features: cleanedFeatures,
    };
  };

  const handleReloadLatest = async () => {
    if (!product) return;
    try {
      const fresh = await getProduct(product.id);
      if (fresh) {
        onReloadProduct?.(fresh);
        const init = buildInitialValues(fresh);
        setFormValues(init);
        setInitialSnapshot(JSON.stringify(init));
        setFieldErrors({});
        setSubmitError(null);
        setIsConflictError(false);
      }
    } catch {
      // ignore reload error
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const payload = buildPayloadForValidation();
    const schema = createProductFormSchema({
      existingSlugs,
      currentSlug: mode === 'edit' ? product?.slug : undefined,
    });

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'features' && typeof issue.path[1] === 'number') {
          const key = `features.${issue.path[1]}` as const;
          if (!nextErrors[key]) nextErrors[key] = issue.message;
        } else if (issue.path[0]) {
          const key = issue.path[0] as keyof ProductFormValues;
          if (!nextErrors[key]) nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setSubmitError('Vui lòng kiểm tra và sửa các trường báo lỗi bên dưới.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setIsConflictError(false);

    try {
      const data = parsed.data;
      const numericPrice =
        data.priceType === 'contact' ? null : Number(data.priceAmount);

      const servicePayload = {
        name: data.name,
        nameEn: data.nameEn,
        slug: data.slug,
        category: data.category,
        tagline: data.tagline,
        description: data.description,
        features: data.features,
        iconKey: data.iconKey,
        priceType: data.priceType,
        priceAmount: numericPrice,
        pricingUnit: data.priceType === 'contact' ? '' : data.pricingUnit,
        priceNote: data.priceType === 'contact' ? '' : data.priceNote,
        priceSource: data.priceType === 'contact' ? '' : data.priceSource,
        priceCheckedAt: data.priceType === 'contact' ? '' : data.priceCheckedAt,
        status: data.status,
        isNew: data.isNew,
      };

      let saved: ManagedProduct;
      if (mode === 'create') {
        saved = await createProduct(servicePayload);
      } else {
        if (!product) throw new Error('Không tìm thấy sản phẩm.');
        saved = await updateProduct(product.id, servicePayload, product.version);
      }

      onSaved(saved, mode === 'edit' ? 'update' : 'create');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Không thể lưu thông tin sản phẩm.';
      setSubmitError(msg);
      if (msg.includes('vừa được cập nhật bởi người khác')) {
        setIsConflictError(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    setSubmitError(null);
    const trimmedName = formValues.name.trim();
    const trimmedSlug = formValues.slug.trim();

    if (trimmedName.length < 3 || trimmedSlug.length < 2) {
      setSubmitError('Vui lòng nhập tối thiểu Tên tiếng Việt (>= 3 ký tự) và Mã sản phẩm (slug) để lưu nháp.');
      return;
    }

    setIsSubmitting(true);
    setIsConflictError(false);
    try {
      const servicePayload = {
        name: sanitizeText(formValues.name),
        nameEn: sanitizeText(formValues.nameEn),
        slug: sanitizeText(formValues.slug),
        category: formValues.category,
        tagline: sanitizeText(formValues.tagline),
        description: sanitizeText(formValues.description),
        shortDesc: sanitizeText(formValues.description),
        fullDesc: sanitizeText(formValues.description),
        features: formValues.features.map((f) => sanitizeText(f)).filter(Boolean),
        iconKey: formValues.iconKey,
        priceType: formValues.priceType,
        priceStatus: formValues.priceType,
        priceAmount: formValues.priceAmount && /^\d+$/.test(formValues.priceAmount) ? Number(formValues.priceAmount) : 0,
        startingPrice: '0',
        pricingUnit: sanitizeText(formValues.pricingUnit) || 'VNĐ / tháng',
        priceNote: sanitizeText(formValues.priceNote),
        priceSource: sanitizeText(formValues.priceSource),
        priceCheckedAt: formValues.priceCheckedAt,
        status: 'draft' as ProductStatus,
        isNew: false,
      };

      let saved: ManagedProduct;
      if (mode === 'create') {
        saved = await createProduct(servicePayload);
      } else {
        if (!product) throw new Error('Không tìm thấy sản phẩm.');
        saved = await updateProduct(product.id, servicePayload, product.version);
      }

      onSaved(saved, mode === 'edit' ? 'update' : 'create');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể lưu nháp sản phẩm.';
      setSubmitError(msg);
      if (msg.includes('vừa được cập nhật bởi người khác')) {
        setIsConflictError(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Build live preview ProductItem for ProductCard
  const previewNumericPrice =
    formValues.priceType !== 'contact' && /^\d+$/.test(formValues.priceAmount.trim())
      ? Number(formValues.priceAmount.trim())
      : null;

  const previewProduct: ProductItem = {
    id: product?.id || formValues.slug || 'preview',
    slug: sanitizeText(formValues.slug) || 'san-pham-moi',
    name: sanitizeText(formValues.name) || 'Tên sản phẩm mới',
    nameEn: sanitizeText(formValues.nameEn) || sanitizeText(formValues.name),
    codeName: (sanitizeText(formValues.slug) || 'PREVIEW').toUpperCase(),
    tagline: sanitizeText(formValues.tagline) || 'Tagline mô tả ngắn giải pháp',
    category: formValues.category,
    categoryName: CATEGORY_LABELS[formValues.category],
    shortDesc: sanitizeText(formValues.description),
    fullDesc: sanitizeText(formValues.description),
    features: formValues.features.map((f) => sanitizeText(f)).filter(Boolean),
    specs: product?.specs || [
      { label: 'Nhóm giải pháp', value: CATEGORY_LABELS[formValues.category] },
      { label: 'Mô hình triển khai', value: 'Cloud SaaS' },
    ],
    iconKey: formValues.iconKey,
    priceType: formValues.priceType,
    priceStatus: formValues.priceType,
    priceAmount: previewNumericPrice,
    startingPrice:
      formValues.priceType === 'contact'
        ? 'Liên hệ báo giá'
        : previewNumericPrice !== null
        ? previewNumericPrice.toLocaleString('vi-VN')
        : '0',
    pricingUnit:
      formValues.priceType === 'contact'
        ? ''
        : sanitizeText(formValues.pricingUnit) || 'VNĐ / tháng',
    priceNote:
      formValues.priceType === 'contact' ? '' : sanitizeText(formValues.priceNote),
    sla: product?.sla || '99.95%',
    deploymentMode: product?.deploymentMode || 'Cloud SaaS',
    compliance: product?.compliance || ['ISO 27001'],
    isPopular: product?.isPopular,
    isNew: formValues.isNew,
    status: formValues.status,
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#0A1F44]/40 backdrop-blur-xs"
        onClick={attemptClose}
      />

      <div
        data-lenis-prevent
        className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between overflow-hidden animate-view-fade"
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0B5CD5]">
                  {mode === 'create' ? 'Tạo mới sản phẩm' : 'Cập nhật sản phẩm'}
                </span>
                {mode === 'edit' && product && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 text-slate-600">
                    v{product.version}
                  </span>
                )}
                {isDirty && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    Chưa lưu
                  </span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#0A1F44] mt-0.5">
                {mode === 'create'
                  ? 'Thêm sản phẩm mới'
                  : sanitizeText(product?.name) || 'Chỉnh sửa sản phẩm'}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('form');
                  setShowPreview((prev) => !prev);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  showPreview
                    ? 'bg-[#0B5CD5] text-white border-[#0B5CD5]'
                    : 'bg-slate-50 hover:bg-slate-100 text-[#0A1F44] border-slate-200'
                }`}
              >
                {showPreview ? (
                  <>
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Quay lại form</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-[#0B5CD5]" />
                    <span>Xem trước</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={attemptClose}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Đóng ngăn sản phẩm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Drawer Tabs (Edit mode) */}
          {mode === 'edit' && product && !showPreview && (
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('form')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'form'
                    ? 'bg-[#0B5CD5] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-[#0A1F44]'
                }`}
              >
                <FileEdit className="w-3.5 h-3.5" />
                <span>Thông tin sản phẩm</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'history'
                    ? 'bg-[#0B5CD5] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-[#0A1F44]'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Lịch sử cập nhật</span>
              </button>
            </div>
          )}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#F8FAFC]">
          {/* PREVIEW MODE */}
          {showPreview ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#EAF3FF] border border-[#0B5CD5]/25 text-xs text-[#0A1F44] flex items-center justify-between gap-3">
                <span>
                  Đây là bản <strong>Xem trước trực tiếp</strong> hiển thị đúng thẻ sản phẩm như trên trang công khai.
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white text-[#0B5CD5] font-semibold text-[11px] shrink-0">
                  {STATUS_LABELS[formValues.status]}
                </span>
              </div>
              <ProductCard product={previewProduct} isPreview />
            </div>
          ) : activeTab === 'history' && mode === 'edit' && product ? (
            /* HISTORY TAB */
            <div className="space-y-4">
              {historyLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-24 rounded-2xl bg-slate-200/70 animate-pulse"
                    />
                  ))}
                </div>
              ) : historyError ? (
                <div className="p-6 rounded-2xl bg-white border border-red-200 text-center space-y-2">
                  <p className="text-xs font-semibold text-[#ED1B24]">
                    {sanitizeText(historyError)}
                  </p>
                  <button
                    type="button"
                    onClick={() => loadHistory(product.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B5CD5] text-white text-xs font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Thử lại</span>
                  </button>
                </div>
              ) : historyItems.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">
                  Chưa có lịch sử chỉnh sửa nào cho sản phẩm này.
                </div>
              ) : (
                <div className="space-y-3">
                  {historyItems.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAF3FF] text-[#0B5CD5]">
                            {sanitizeText(entry.actionLabel)}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-slate-500">
                            v{entry.versionAfter}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums text-[11px] text-slate-500">
                          {sanitizeText(entry.timestampFormatted)}
                        </span>
                      </div>

                      <div className="text-xs text-slate-600">
                        Người thực hiện:{' '}
                        <strong className="text-[#0A1F44]">
                          {sanitizeText(entry.actorName)}
                        </strong>{' '}
                        <span className="text-slate-400">
                          ({sanitizeText(entry.actorEmail)})
                        </span>
                      </div>

                      {entry.changes.length > 0 && (
                        <div className="space-y-1.5 pt-2 border-t border-slate-100">
                          {entry.changes.map((ch, idx) => (
                            <div
                              key={idx}
                              className="text-xs bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/60"
                            >
                              <span className="font-semibold text-[#0A1F44]">
                                {sanitizeText(ch.fieldLabel)}:
                              </span>{' '}
                              <span className="text-slate-500 line-through">
                                {sanitizeText(ch.oldValue)}
                              </span>{' '}
                              <span className="text-slate-400">→</span>{' '}
                              <span className="font-semibold text-[#0B5CD5]">
                                {sanitizeText(ch.newValue)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* FORM TAB */
            <form
              id="admin-product-form"
              onSubmit={handleSubmit}
              className="space-y-5"
              noValidate
            >
              {submitError && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-[#ED1B24] space-y-2">
                  <div className="flex items-start gap-2 font-semibold">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{sanitizeText(submitError)}</span>
                  </div>
                  {isConflictError && (
                    <button
                      type="button"
                      onClick={handleReloadLatest}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-[#0A1F44] hover:bg-slate-50 font-semibold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#0B5CD5]" />
                      <span>Tải lại dữ liệu mới nhất</span>
                    </button>
                  )}
                </div>
              )}

              {/* Basic Info Card */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B5CD5]">
                  1. Thông tin định danh & Danh mục
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Vietnamese Name */}
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="prod-name-vi"
                        className="text-xs font-semibold text-[#0A1F44]"
                      >
                        Tên tiếng Việt <span className="text-[#ED1B24]">*</span>
                      </label>
                      <span className="text-[11px] font-mono text-slate-400">
                        {formValues.name.trim().length}/80
                      </span>
                    </div>
                    <input
                      id="prod-name-vi"
                      type="text"
                      value={formValues.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="VD: Nền tảng trí tuệ nhân tạo MobiFone Cloud AI"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none ${
                        fieldErrors.name
                          ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                          : 'border-slate-200 focus:border-[#0B5CD5]'
                      }`}
                    />
                    {fieldErrors.name && (
                      <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  {/* English Name */}
                  <div>
                    <label
                      htmlFor="prod-name-en"
                      className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                    >
                      Tên tiếng Anh
                    </label>
                    <input
                      id="prod-name-en"
                      type="text"
                      value={formValues.nameEn}
                      onChange={(e) => updateField('nameEn', e.target.value)}
                      placeholder="VD: MobiFone Cloud"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none ${
                        fieldErrors.nameEn
                          ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                          : 'border-slate-200 focus:border-[#0B5CD5]'
                      }`}
                    />
                    {fieldErrors.nameEn && (
                      <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                        {fieldErrors.nameEn}
                      </p>
                    )}
                  </div>

                  {/* Slug */}
                  <div>
                    <label
                      htmlFor="prod-slug"
                      className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                    >
                      Mã sản phẩm (slug) <span className="text-[#ED1B24]">*</span>
                    </label>
                    <input
                      id="prod-slug"
                      type="text"
                      value={formValues.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        updateField('slug', e.target.value.toLowerCase());
                      }}
                      placeholder="vd: mobifone-cloud-ai"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none ${
                        fieldErrors.slug
                          ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                          : 'border-slate-200 focus:border-[#0B5CD5]'
                      }`}
                    />
                    {fieldErrors.slug && (
                      <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                        {fieldErrors.slug}
                      </p>
                    )}
                  </div>

                  {/* Category */}
                  <div>
                    <label
                      htmlFor="prod-category"
                      className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                    >
                      Nhóm giải pháp <span className="text-[#ED1B24]">*</span>
                    </label>
                    <select
                      id="prod-category"
                      value={formValues.category}
                      onChange={(e) =>
                        updateField('category', e.target.value as AdminCategoryKey)
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B5CD5]"
                    >
                      {(Object.keys(CATEGORY_LABELS) as AdminCategoryKey[]).map(
                        (catKey) => (
                          <option key={catKey} value={catKey}>
                            {CATEGORY_LABELS[catKey]}
                          </option>
                        )
                      )}
                    </select>
                    {fieldErrors.category && (
                      <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                        {fieldErrors.category}
                      </p>
                    )}
                  </div>

                  {/* Status */}
                  <div>
                    <label
                      htmlFor="prod-status"
                      className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                    >
                      Trạng thái hiển thị <span className="text-[#ED1B24]">*</span>
                    </label>
                    <select
                      id="prod-status"
                      value={formValues.status}
                      onChange={(e) =>
                        updateField('status', e.target.value as ProductStatus)
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B5CD5]"
                    >
                      <option value="draft">Nháp</option>
                      <option value="published">Hiển thị</option>
                      <option value="hidden">Đã ẩn</option>
                    </select>
                    {fieldErrors.status && (
                      <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                        {fieldErrors.status}
                      </p>
                    )}
                  </div>
                </div>

                {/* Mark as New Checkbox */}
                <label className="inline-flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formValues.isNew}
                    onChange={(e) => updateField('isNew', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#0B5CD5] focus:ring-[#0B5CD5]"
                  />
                  <span className="text-xs font-semibold text-[#0A1F44] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Đánh dấu là sản phẩm mới</span>
                  </span>
                </label>
              </div>

              {/* Content & Features Card */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B5CD5]">
                  2. Nội dung giới thiệu & Tính năng
                </h4>

                {/* Tagline */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="prod-tagline"
                      className="text-xs font-semibold text-[#0A1F44]"
                    >
                      Tagline <span className="text-[#ED1B24]">*</span>
                    </label>
                    <span className="text-[11px] font-mono text-slate-400">
                      {formValues.tagline.trim().length}/120
                    </span>
                  </div>
                  <input
                    id="prod-tagline"
                    type="text"
                    value={formValues.tagline}
                    onChange={(e) => updateField('tagline', e.target.value)}
                    placeholder="Câu mô tả ngắn gọn giá trị giải pháp..."
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none ${
                      fieldErrors.tagline
                        ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                        : 'border-slate-200 focus:border-[#0B5CD5]'
                    }`}
                  />
                  {fieldErrors.tagline && (
                    <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                      {fieldErrors.tagline}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="prod-description"
                      className="text-xs font-semibold text-[#0A1F44]"
                    >
                      Mô tả sản phẩm <span className="text-[#ED1B24]">*</span>
                    </label>
                    <span className="text-[11px] font-mono text-slate-400">
                      {formValues.description.trim().length}/500
                    </span>
                  </div>
                  <textarea
                    id="prod-description"
                    rows={3}
                    value={formValues.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Mô tả chi tiết lợi ích, đối tượng doanh nghiệp và khả năng tích hợp..."
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none resize-none ${
                      fieldErrors.description
                        ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                        : 'border-slate-200 focus:border-[#0B5CD5]'
                    }`}
                  />
                  {fieldErrors.description && (
                    <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                      {fieldErrors.description}
                    </p>
                  )}
                </div>

                {/* Features (Max 3) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-[#0A1F44]">
                      Tính năng nổi bật (tối đa 3 ý, mỗi ý tối đa 100 ký tự)
                    </label>
                    <button
                      type="button"
                      disabled={formValues.features.length >= 3}
                      onClick={handleAddFeature}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF3FF] hover:bg-[#dcebff] disabled:opacity-40 text-[#0B5CD5] text-[11px] font-semibold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Thêm tính năng ({formValues.features.length}/3)</span>
                    </button>
                  </div>

                  {formValues.features.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center">
                      <p className="text-xs text-slate-500 italic">
                        Chưa có tính năng nổi bật nào. Bấm &apos;+ Thêm tính năng&apos; để bổ sung
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {formValues.features.map((feat, idx) => {
                        const err = fieldErrors[`features.${idx}`];
                        return (
                          <div key={idx}>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-mono text-slate-400 w-4 text-center">
                                {idx + 1}.
                              </span>
                              <input
                                type="text"
                                value={feat}
                                onChange={(e) =>
                                  handleFeatureChange(idx, e.target.value)
                                }
                                placeholder={`Nhập tính năng #${idx + 1}...`}
                                className={`flex-1 px-3 py-2 rounded-xl border text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none ${
                                  err
                                    ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                                    : 'border-slate-200 focus:border-[#0B5CD5]'
                                }`}
                              />
                              <span className="text-[10px] font-mono text-slate-400 w-10 text-right">
                                {feat.trim().length}/100
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveFeature(idx)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-[#ED1B24] hover:bg-red-50 cursor-pointer"
                                aria-label={`Xóa tính năng ${idx + 1}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {err && (
                              <p className="text-xs font-semibold text-[#ED1B24] mt-1 pl-6">
                                {err}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {fieldErrors.features && (
                    <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                      {fieldErrors.features}
                    </p>
                  )}
                </div>

                {/* Curated Icon Picker (NO image upload) */}
                <div>
                  <label className="block text-xs font-semibold text-[#0A1F44] mb-2">
                    Biểu tượng sản phẩm (chọn trong bộ biểu tượng có sẵn)
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {PRODUCT_ICON_OPTIONS.map((opt) => {
                      const active = formValues.iconKey === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            updateField('iconKey', opt.key as ProductIconKey)
                          }
                          title={opt.label}
                          className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer min-h-[76px] ${
                            active
                              ? 'border-[#0B5CD5] bg-[#EAF3FF] text-[#0B5CD5] ring-2 ring-[#0B5CD5]/20'
                              : 'border-slate-200 bg-slate-50 hover:bg-white text-slate-600'
                          }`}
                        >
                          {renderProductIcon(opt.key, 'w-4 h-4 mb-1')}
                          <span className="text-[11px] font-medium leading-tight line-clamp-2 break-words w-full">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.iconKey && (
                    <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                      {fieldErrors.iconKey}
                    </p>
                  )}
                </div>
              </div>

              {/* Pricing Card */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B5CD5]">
                  3. Thông tin Giá & Nguồn tham chiếu
                </h4>

                <div>
                  <label className="block text-xs font-semibold text-[#0A1F44] mb-2">
                    Loại giá <span className="text-[#ED1B24]">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'official', label: PRICE_TYPE_LABELS.official },
                        { id: 'reference', label: PRICE_TYPE_LABELS.reference },
                        { id: 'contact', label: PRICE_TYPE_LABELS.contact },
                      ] as const
                    ).map((pt) => {
                      const active = formValues.priceType === pt.id;
                      return (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() => updateField('priceType', pt.id as PriceType)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'border-[#0B5CD5] bg-[#EAF3FF] text-[#0B5CD5]'
                              : 'border-slate-200 bg-slate-50 hover:bg-white text-slate-600'
                          }`}
                        >
                          {pt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formValues.priceType !== 'contact' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label
                        htmlFor="prod-price-amount"
                        className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                      >
                        Mức giá (số nguyên VND) <span className="text-[#ED1B24]">*</span>
                      </label>
                      <input
                        id="prod-price-amount"
                        type="number"
                        min={0}
                        step={1}
                        value={formValues.priceAmount}
                        onChange={(e) => updateField('priceAmount', e.target.value)}
                        placeholder="VD: 350000"
                        className={`w-full px-3.5 py-2.5 rounded-xl border font-mono text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none ${
                          fieldErrors.priceAmount
                            ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                            : 'border-slate-200 focus:border-[#0B5CD5]'
                        }`}
                      />
                      {fieldErrors.priceAmount && (
                        <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                          {fieldErrors.priceAmount}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="prod-pricing-unit"
                        className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                      >
                        Đơn vị tính <span className="text-[#ED1B24]">*</span>
                      </label>
                      <select
                        id="prod-pricing-unit"
                        value={
                          STANDARD_PRICING_UNITS.includes(formValues.pricingUnit)
                            ? formValues.pricingUnit
                            : 'other'
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'other') {
                            updateField('pricingUnit', '');
                          } else {
                            updateField('pricingUnit', val);
                          }
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none mb-2 ${
                          fieldErrors.pricingUnit
                            ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                            : 'border-slate-200 focus:border-[#0B5CD5]'
                        }`}
                      >
                        {STANDARD_PRICING_UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                        <option value="other">Khác (nhập tùy chỉnh)...</option>
                      </select>

                      {(!STANDARD_PRICING_UNITS.includes(formValues.pricingUnit) ||
                        formValues.pricingUnit === '') && (
                        <input
                          type="text"
                          value={formValues.pricingUnit}
                          onChange={(e) => updateField('pricingUnit', e.target.value)}
                          placeholder="Nhập đơn vị tính tùy chỉnh..."
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none"
                        />
                      )}

                      {fieldErrors.pricingUnit && (
                        <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                          {fieldErrors.pricingUnit}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="prod-price-source"
                        className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                      >
                        Nguồn giá <span className="text-[#ED1B24]">*</span>
                      </label>
                      <input
                        id="prod-price-source"
                        type="text"
                        value={formValues.priceSource}
                        onChange={(e) => updateField('priceSource', e.target.value)}
                        placeholder="VD: Quyết định bảng giá số 124/QĐ-MBF"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none ${
                          fieldErrors.priceSource
                            ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                            : 'border-slate-200 focus:border-[#0B5CD5]'
                        }`}
                      />
                      {fieldErrors.priceSource && (
                        <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                          {fieldErrors.priceSource}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="prod-price-date"
                        className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                      >
                        Ngày tra cứu <span className="text-[#ED1B24]">*</span>
                      </label>
                      <input
                        id="prod-price-date"
                        type="date"
                        max={todayDateInput()}
                        value={formValues.priceCheckedAt}
                        onChange={(e) =>
                          updateField('priceCheckedAt', e.target.value)
                        }
                        className={`w-full px-3.5 py-2.5 rounded-xl border font-mono text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none ${
                          fieldErrors.priceCheckedAt
                            ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                            : 'border-slate-200 focus:border-[#0B5CD5]'
                        }`}
                      />
                      {fieldErrors.priceCheckedAt && (
                        <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                          {fieldErrors.priceCheckedAt}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="prod-price-note"
                        className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                      >
                        Ghi chú giá (VAT, điều kiện áp dụng...)
                      </label>
                      <input
                        id="prod-price-note"
                        type="text"
                        value={formValues.priceNote}
                        onChange={(e) => updateField('priceNote', e.target.value)}
                        placeholder="VD: Giá chưa bao gồm VAT 10%, tối thiểu 12 tháng"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-[#0A1F44] bg-slate-50 focus:bg-white focus:outline-none ${
                          fieldErrors.priceNote
                            ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                            : 'border-slate-200 focus:border-[#0B5CD5]'
                        }`}
                      />
                      {fieldErrors.priceNote && (
                        <p className="text-xs font-semibold text-[#ED1B24] mt-1">
                          {fieldErrors.priceNote}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={attemptClose}
            className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 cursor-pointer"
          >
            Đóng
          </button>

          {activeTab === 'form' && !showPreview && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#0A1F44] text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? 'Đang lưu...' : 'Lưu nháp'}
              </button>

              <button
                type="submit"
                form="admin-product-form"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0B5CD5] hover:bg-[#094BB3] text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Đang lưu...'
                    : mode === 'create'
                    ? 'Tạo sản phẩm'
                    : 'Lưu thay đổi'}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Unsaved Changes Confirmation Dialog (Custom modal — no window.confirm) */}
        {showUnsavedConfirm && (
          <div className="fixed inset-0 z-50 bg-[#0A1F44]/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#0A1F44]">
                    Bạn có thay đổi chưa lưu
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Dữ liệu chưa được lưu sẽ bị mất. Bạn có chắc muốn đóng?
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUnsavedConfirm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0A1F44] cursor-pointer"
                >
                  Tiếp tục chỉnh sửa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUnsavedConfirm(false);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-[#ED1B24] hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Bỏ thay đổi &amp; Thoát
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
