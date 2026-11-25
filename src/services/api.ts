import { authService } from './auth';
import { PRODUCTS_DATA } from '../data/productsData';
import {
  ManagedProduct,
  OrderProductSnapshot,
  PriceType,
  ProductHistoryEntry,
  ProductHistoryFieldChange,
  ProductIconKey,
  ProductStatus,
} from '../types';
import { DEFAULT_ICON_BY_PRODUCT_ID } from '../utils/productIcons';
import { createProductFormSchema, slugifyVietnamese } from '../schemas/productSchema';

export type AdminCategoryKey = 'cloud' | 'office' | 'ai' | 'security';
export type AdminOrderStatus = 'pending' | 'approved' | 'rejected';
export type AuditActionType =
  | 'login'
  | 'approve'
  | 'reject'
  | 'logout'
  | 'product_create'
  | 'product_update'
  | 'product_status'
  | 'product_hide'
  | 'product_restore';

export interface AdminOrderSpec {
  label: string;
  value: string;
}

export interface AdminOrderRecord {
  id: string;
  code: string;
  companyName: string;
  taxId: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  department: string;
  productId: string;
  productName: string;
  productCode: string;
  category: AdminCategoryKey;
  categoryName: string;
  valueVnd: number;
  billingCycle: string;
  deploymentMode: string;
  sla: string;
  status: AdminOrderStatus;
  createdAtIso: string;
  createdAtFormatted: string;
  daysAgo: number;
  processingHours: number;
  reviewedBy?: string;
  reviewedAtFormatted?: string;
  reviewReason?: string;
  notes: string;
  specs: AdminOrderSpec[];
  productSnapshots?: OrderProductSnapshot[];
}

export interface OverviewMetrics {
  totalOrders: number;
  totalOrdersDelta: number;
  pendingOrders: number;
  pendingOrdersDelta: number;
  approvedOrders: number;
  approvedOrdersDelta: number;
  rejectedOrders: number;
  rejectedOrdersDelta: number;
  approvedValueVnd: number;
  approvedValueDelta: number;
  approvalRate: number;
  approvalRateDelta: number;
  avgProcessingHours: number;
  avgProcessingDelta: number;
}

export interface TimeseriesPoint {
  dateKey: string;
  label: string;
  ordersCount: number;
  approvedCount: number;
  pendingCount: number;
  rejectedCount: number;
  valueVnd: number;
}

export interface StatusBreakdownItem {
  status: AdminOrderStatus;
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface CategoryBreakdownItem {
  category: AdminCategoryKey;
  categoryName: string;
  shortName: string;
  orderCount: number;
  totalValueVnd: number;
  totalValueMillions: number;
}

export interface TopProductItem {
  productCode: string;
  productName: string;
  categoryName: string;
  orderCount: number;
  totalValueVnd: number;
}

export type AdminTimeRange = 'all' | 'week' | 'month' | 'quarter';

export interface ListOrdersParams {
  search?: string;
  status?: 'all' | AdminOrderStatus | 'in_progress' | 'completed' | 'cancelled';
  category?: 'all' | AdminCategoryKey;
  timeRange?: AdminTimeRange;
  sortBy?: 'createdAt' | 'valueVnd' | 'companyName' | 'status';
  sortDir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface ListOrdersResult {
  items: AdminOrderRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  pendingCount: number;
  periodStats: {
    totalInPeriod: number;
    pendingInPeriod: number;
    approvedInPeriod: number;
    rejectedInPeriod: number;
    processedRate: number;
    totalValueVnd: number;
  };
}

export interface AdminAuditLog {
  id: string;
  action: AuditActionType;
  actionLabel: string;
  actorEmail: string;
  actorName: string;
  timestampFormatted: string;
  timestampMs: number;
  orderCode?: string;
  targetName?: string;
  details: string;
  ipAddress: string;
}

export interface ListProductsParams {
  search?: string;
  category?: 'all' | AdminCategoryKey;
  status?: 'all' | ProductStatus;
  onlyNew?: boolean;
  includeAllStatuses?: boolean;
  sortBy?: 'updatedAt' | 'createdAt' | 'name';
  sortDir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface ProductStatsSummary {
  total: number;
  published: number;
  draft: number;
  hidden: number;
  newLast30Days: number;
}

export interface ListProductsResult {
  items: ManagedProduct[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  stats: ProductStatsSummary;
}

export interface CreateProductInput {
  name: string;
  nameEn?: string;
  slug: string;
  category: AdminCategoryKey;
  tagline: string;
  description: string;
  features: string[];
  iconKey: ProductIconKey;
  priceType: PriceType;
  priceAmount?: number | null;
  pricingUnit?: string;
  priceNote?: string;
  priceSource?: string;
  priceCheckedAt?: string;
  status: ProductStatus;
  isNew?: boolean;
}

export type UpdateProductInput = Partial<CreateProductInput>;

export interface CreateCustomerOrderInput {
  ticketId: string;
  companyName: string;
  taxId?: string;
  contactName: string;
  position?: string;
  phone: string;
  email: string;
  province?: string;
  selectedProductIdentifiers: string[]; // id, slug, or name
  userScale?: string;
  trialDuration?: string;
  notes?: string;
}

/**
 * Escapes/strips dangerous angle brackets from user-provided strings.
 * React JSX escapes text automatically; this provides an extra defense-in-depth layer.
 */
export function sanitizeText(input: string | undefined | null): string {
  if (!input) return '';
  return String(input).replace(/[<>]/g, '').trim();
}

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} VND`;
}

export function formatCompactVnd(amount: number): string {
  const safeAmount = Math.max(0, Number(amount) || 0);
  if (safeAmount >= 1_000_000_000) {
    const billions = safeAmount / 1_000_000_000;
    return `${billions.toLocaleString('vi-VN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} tỷ VND`;
  }
  if (safeAmount >= 1_000_000) {
    const millions = safeAmount / 1_000_000;
    return `${millions.toLocaleString('vi-VN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    })} triệu VND`;
  }
  return formatVnd(safeAmount);
}

export function formatOrderValue(order: { valueVnd: number }): string {
  return formatVnd(order.valueVnd);
}

export const CATEGORY_LABELS: Record<AdminCategoryKey, string> = {
  cloud: 'Điện toán đám mây',
  office: 'Văn phòng số & Ký số',
  ai: 'AI Voice & Tổng đài',
  security: 'An toàn thông tin',
};

export const STATUS_LABELS: Record<ProductStatus, string> = {
  draft: 'Nháp',
  published: 'Hiển thị',
  hidden: 'Đã ẩn',
};

export const PRICE_TYPE_LABELS: Record<PriceType, string> = {
  official: 'Giá niêm yết',
  reference: 'Giá tham khảo',
  contact: 'Liên hệ báo giá',
};

const BASE_MONTHLY_PRICE_VND: Record<string, number> = {
  'mobifone-smart-cloud': 280000,
  'mobifone-vpc': 2500000,
  'mobifone-cloud-backup': 450000,
  'mobifone-object-storage': 320000,
  'mobifone-econtract': 350000,
  'mobifone-einvoice': 270000,
  'mobifone-smart-ca': 450000,
  'mobifone-voice-brandname': 500000,
  'mobifone-ai-voice': 1500000,
  'mobifone-3c': 180000,
  'mobifone-tts-api': 900000,
  'mobifone-ekyc-ocr': 1200000,
  'mobifone-cyber-soc': 8500000,
  'mobifone-anti-ddos': 5000000,
  'mobifone-waf': 1800000,
  'mobifone-edr': 65000,
};

const NEW_WINDOW_DAYS = 30;
const DAY_MS = 86400 * 1000;
const MOCK_PRODUCTS_STORAGE_KEY = 'mock_products_v1';
const USE_MOCK_STORAGE = import.meta.env.VITE_USE_MOCK === 'true';

function formatVNDateTime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function formatDateKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatShortDateLabel(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
}

export function isProductNew(product: {
  isNew?: boolean;
  status?: ProductStatus;
  publishedAt?: string | null;
}): boolean {
  if (product.status && product.status !== 'published') return false;
  if (product.isNew) return true;
  if (!product.publishedAt) return false;
  const pubMs = new Date(product.publishedAt).getTime();
  if (Number.isNaN(pubMs)) return false;
  const diffDays = (Date.now() - pubMs) / DAY_MS;
  return diffDays >= -1 && diffDays <= NEW_WINDOW_DAYS;
}

export function isCreatedWithin30Days(product: { createdAt?: string }): boolean {
  if (!product.createdAt) return false;
  const createdMs = new Date(product.createdAt).getTime();
  if (Number.isNaN(createdMs)) return false;
  const diffDays = (Date.now() - createdMs) / DAY_MS;
  return diffDays >= -1 && diffDays <= NEW_WINDOW_DAYS;
}

function formatStartingPriceText(priceType: PriceType, priceAmount: number | null): string {
  if (priceType === 'contact' || priceAmount === null || Number.isNaN(priceAmount)) {
    return 'Liên hệ báo giá';
  }
  return Math.round(priceAmount).toLocaleString('vi-VN');
}

function buildSeedProducts(): {
  products: ManagedProduct[];
  histories: Record<string, ProductHistoryEntry[]>;
} {
  const now = Date.now();
  const seededNewIds = new Set(['mobifone-ai-voice', 'mobifone-econtract']);
  const histories: Record<string, ProductHistoryEntry[]> = {};

  const products: ManagedProduct[] = PRODUCTS_DATA.map((p, index) => {
    const baseAmount = BASE_MONTHLY_PRICE_VND[p.id] ?? 1000000;
    const daysOld = 45 + index * 2;
    const createdDate = new Date(now - daysOld * DAY_MS);
    const updatedDate = new Date(now - (40 + index) * DAY_MS);
    const slug = slugifyVietnamese(p.id) || `sp-${index + 1}`;
    const isSeedNew = seededNewIds.has(p.id);

    const managed: ManagedProduct = {
      ...p,
      id: p.id,
      slug,
      name: sanitizeText(p.name),
      nameVi: sanitizeText(p.name),
      nameEn: sanitizeText(p.nameEn || p.name),
      codeName: sanitizeText(p.codeName),
      tagline: sanitizeText(p.tagline),
      category: p.category,
      categoryName: CATEGORY_LABELS[p.category],
      shortDesc: sanitizeText(p.shortDesc),
      fullDesc: sanitizeText(p.fullDesc),
      description: sanitizeText(p.shortDesc || p.fullDesc),
      features: p.features.slice(0, 3).map((f) => sanitizeText(f)),
      specs: p.specs.map((s) => ({
        label: sanitizeText(s.label),
        value: sanitizeText(s.value),
      })),
      iconKey: DEFAULT_ICON_BY_PRODUCT_ID[p.id] || 'cloud',
      priceType: 'reference',
      priceStatus: 'reference',
      priceAmount: baseAmount,
      numericStartingPrice: baseAmount,
      startingPrice: formatStartingPriceText('reference', baseAmount),
      pricingUnit: sanitizeText(p.pricingUnit),
      priceNote: 'Giá tham khảo chưa bao gồm VAT (10%)',
      priceSource: 'Biểu cước Giải pháp Số MobiFone 2026',
      priceCheckedAt: formatDateKey(createdDate),
      status: 'published',
      isNew: isSeedNew,
      version: 1,
      createdAt: createdDate.toISOString(),
      updatedAt: updatedDate.toISOString(),
      publishedAt: createdDate.toISOString(),
    };

    histories[managed.id] = [
      {
        id: `hist-seed-${managed.id}-1`,
        productId: managed.id,
        action: 'create',
        actionLabel: 'Khởi tạo danh mục chuẩn',
        actorEmail: 'admin@mobifone.vn',
        actorName: 'Quản trị viên',
        timestampIso: createdDate.toISOString(),
        timestampFormatted: formatVNDateTime(createdDate),
        versionAfter: 1,
        changes: [
          {
            field: 'status',
            fieldLabel: 'Trạng thái',
            oldValue: '—',
            newValue: 'Hiển thị',
          },
          {
            field: 'priceAmount',
            fieldLabel: 'Mức giá',
            oldValue: '—',
            newValue: `${formatVnd(baseAmount)} (${managed.pricingUnit})`,
          },
        ],
      },
    ];

    return managed;
  });

  return { products, histories };
}

function loadInitialProductsState(): {
  products: ManagedProduct[];
  histories: Record<string, ProductHistoryEntry[]>;
} {
  const seed = buildSeedProducts();

  if (USE_MOCK_STORAGE && typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(MOCK_PRODUCTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return {
            products: parsed,
            histories: seed.histories,
          };
        }
      }
      window.localStorage.setItem(
        MOCK_PRODUCTS_STORAGE_KEY,
        JSON.stringify(seed.products)
      );
    } catch {
      // Ignore storage failures and use in-memory seed
    }
  }

  return seed;
}

const initialProductsState = loadInitialProductsState();
let productsStore: ManagedProduct[] = initialProductsState.products;
let productHistoryStore: Record<string, ProductHistoryEntry[]> =
  initialProductsState.histories;

function persistProductsIfMockEnabled() {
  if (!USE_MOCK_STORAGE || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      MOCK_PRODUCTS_STORAGE_KEY,
      JSON.stringify(productsStore)
    );
  } catch {
    // Ignore storage quota errors
  }
}

interface ProductCatalogSeed {
  id: string;
  slug: string;
  code: string;
  name: string;
  category: AdminCategoryKey;
  contractPackageValuesVnd: number[];
  billingCycle: string;
  deploymentMode: string;
  sla: string;
  specs: AdminOrderSpec[];
  pricingUnit: string;
  priceType: PriceType;
  unitPriceVnd: number;
  priceFormatted: string;
}

const PRODUCT_CATALOG: ProductCatalogSeed[] = productsStore.map((p) => {
  const base = p.priceAmount ?? BASE_MONTHLY_PRICE_VND[p.id] ?? 1000000;
  const contractPackageValuesVnd = [base * 6, base * 12, base * 24, base * 36];

  return {
    id: p.id,
    slug: p.slug,
    code: p.codeName,
    name: p.name,
    category: p.category,
    contractPackageValuesVnd,
    billingCycle: '12 tháng',
    deploymentMode: p.deploymentMode,
    sla: p.sla || '99.99%',
    specs: p.specs.map((s) => ({
      label: s.label,
      value: s.value,
    })),
    pricingUnit: p.pricingUnit,
    priceType: p.priceType,
    unitPriceVnd: base,
    priceFormatted:
      p.priceType === 'contact'
        ? 'Liên hệ báo giá'
        : `${formatVnd(base)} / ${p.pricingUnit}`,
  };
});

const COMPANIES_SEED = [
  {
    companyName: 'Công ty Cổ phần Logistics Cảng Hải Phòng',
    taxId: '0201648291',
    contactName: 'Phạm Hoàng Long',
    contactEmail: 'long.pham@hplogistics.vn',
    contactPhone: '0904 812 339',
    department: 'Khối Hạ tầng & Vận hành Số',
  },
  {
    companyName: 'Ngân hàng Thương mại Cổ phần Đại Dương Số',
    taxId: '0100892415',
    contactName: 'Lê Thu Hà',
    contactEmail: 'ha.le@oceandigitalbank.vn',
    contactPhone: '0918 334 902',
    department: 'Khối Công nghệ Thông tin',
  },
  {
    companyName: 'Bệnh viện Đa khoa Quốc tế Minh Tâm',
    taxId: '0401892341',
    contactName: 'BS. Nguyễn Quốc Khánh',
    contactEmail: 'khanh.nguyen@minhtamhospital.vn',
    contactPhone: '0935 771 628',
    department: 'Ban Chuyển đổi số Y tế',
  },
  {
    companyName: 'Tập đoàn Sản xuất Công nghiệp Hòa Bình Xanh',
    taxId: '0105421983',
    contactName: 'Trần Quang Minh',
    contactEmail: 'minh.tq@hoabinhgreen.com.vn',
    contactPhone: '0989 214 556',
    department: 'Phòng Quản trị Hệ thống ERP',
  },
  {
    companyName: 'Công ty TNHH Thương mại Điện tử Á Châu',
    taxId: '0314928174',
    contactName: 'Vũ Ngọc Mai',
    contactEmail: 'mai.vu@asiacommerce.vn',
    contactPhone: '0972 663 108',
    department: 'Khối Dịch vụ Khách hàng',
  },
  {
    companyName: 'Tổng Công ty Cấp nước & Môi trường Đô thị Nam Bộ',
    taxId: '0301189420',
    contactName: 'Đặng Văn Hậu',
    contactEmail: 'hau.dv@sawaco-urban.vn',
    contactPhone: '0913 440 812',
    department: 'Trung tâm Điều hành Thông minh',
  },
  {
    companyName: 'Công ty Cổ phần Chứng khoán Phú Hưng Thịnh',
    taxId: '0107731902',
    contactName: 'Hoàng Bảo Trâm',
    contactEmail: 'tram.hb@phtsecurities.vn',
    contactPhone: '0908 519 420',
    department: 'Ban An toàn Thông tin',
  },
  {
    companyName: 'Hệ thống Giáo dục Quốc tế Sao Khuê',
    taxId: '0108391044',
    contactName: 'Ngô Tuấn Kiệt',
    contactEmail: 'kiet.nt@saokhueedu.vn',
    contactPhone: '0946 128 775',
    department: 'Phòng Hành chính & Đào tạo Số',
  },
  {
    companyName: 'Công ty Cổ phần Dược phẩm Trung ương 5',
    taxId: '0400381920',
    contactName: 'Đỗ Thị Thanh Hương',
    contactEmail: 'huong.dtt@danapha-corp.vn',
    contactPhone: '0932 908 114',
    department: 'Ban Kế hoạch & Cung ứng',
  },
  {
    companyName: 'Công ty TNHH Khu Công nghiệp Bắc Ninh Tech',
    taxId: '2300918273',
    contactName: 'Bùi Đức Thắng',
    contactEmail: 'thang.bd@bntechpark.vn',
    contactPhone: '0963 778 290',
    department: 'Ban Quản lý Hạ tầng Viễn thông',
  },
];

/**
 * Generates ~122 illustrative B2B orders distributed across the last 90 days
 * storing immutable product name & price snapshots at order placement time.
 */
function buildInitialOrdersAndLogs(): {
  orders: AdminOrderRecord[];
  auditLogs: AdminAuditLog[];
} {
  const now = Date.now();
  const orders: AdminOrderRecord[] = [];
  const auditLogs: AdminAuditLog[] = [];

  const totalSeedCount = 122;

  for (let i = 0; i < totalSeedCount; i++) {
    const daysAgo =
      i < 16
        ? Math.floor(i / 2)
        : i < 56
        ? 7 + Math.floor(((i - 16) * 23) / 40)
        : 30 + Math.floor(((i - 56) * 60) / (totalSeedCount - 56));

    const product = PRODUCT_CATALOG[(i * 3 + (daysAgo % 5)) % PRODUCT_CATALOG.length];
    const company = COMPANIES_SEED[(i * 7 + daysAgo) % COMPANIES_SEED.length];

    const valueVnd =
      product.contractPackageValuesVnd[i % product.contractPackageValuesVnd.length];

    let status: AdminOrderStatus;
    if (i < 12 && i % 2 === 0) {
      status = 'pending';
    } else if (i < 28 && i % 5 === 0) {
      status = 'pending';
    } else if (i % 7 === 0) {
      status = 'rejected';
    } else {
      status = 'approved';
    }

    const hourOffset = ((i * 5) % 9) + 8;
    const minuteOffset = (i * 13) % 60;
    const createdDate = new Date(now - daysAgo * DAY_MS);
    createdDate.setHours(hourOffset, minuteOffset, 0, 0);

    const processingHours =
      status === 'pending'
        ? 0
        : Number((1.2 + ((i * 3) % 14) * 0.45).toFixed(1));

    const reviewedDate = new Date(
      createdDate.getTime() + processingHours * 3600 * 1000
    );

    const codeNum = 260900 - i;
    const orderCode = `MBF-${codeNum}`;

    const reviewReason =
      status === 'approved'
        ? 'Hồ sơ pháp lý doanh nghiệp và yêu cầu kỹ thuật hợp lệ.'
        : status === 'rejected'
        ? i % 2 === 0
          ? 'Mã số thuế doanh nghiệp chưa khớp với giấy ủy quyền đăng ký dịch vụ.'
          : 'Yêu cầu cấu hình riêng cần chuyển sang luồng khảo sát kiến trúc chuyên biệt.'
        : undefined;

    const snapshot: OrderProductSnapshot = {
      productId: product.id,
      productSlug: product.slug,
      productCode: product.code,
      productName: product.name,
      category: product.category,
      categoryName: CATEGORY_LABELS[product.category],
      priceType: product.priceType,
      unitPriceVnd: valueVnd,
      priceFormatted: formatVnd(valueVnd),
      pricingUnit: product.pricingUnit,
    };

    const record: AdminOrderRecord = {
      id: `order-${codeNum}`,
      code: orderCode,
      companyName: company.companyName,
      taxId: company.taxId,
      contactName: company.contactName,
      contactEmail: company.contactEmail,
      contactPhone: company.contactPhone,
      department: company.department,
      productId: product.id,
      productName: product.name,
      productCode: product.code,
      category: product.category,
      categoryName: CATEGORY_LABELS[product.category],
      valueVnd,
      billingCycle: product.billingCycle,
      deploymentMode: product.deploymentMode,
      sla: product.sla,
      status,
      createdAtIso: createdDate.toISOString(),
      createdAtFormatted: formatVNDateTime(createdDate),
      daysAgo,
      processingHours,
      reviewedBy: status !== 'pending' ? 'admin@mobifone.vn' : undefined,
      reviewedAtFormatted:
        status !== 'pending' ? formatVNDateTime(reviewedDate) : undefined,
      reviewReason,
      notes: `Đăng ký giải pháp ${product.name} cho ${company.department} (${company.companyName}).`,
      specs: product.specs,
      productSnapshots: [snapshot],
    };

    orders.push(record);

    if (status !== 'pending' && auditLogs.length < 36) {
      auditLogs.push({
        id: `aud-seed-${codeNum}`,
        action: status === 'approved' ? 'approve' : 'reject',
        actionLabel: status === 'approved' ? 'Duyệt đơn hàng' : 'Từ chối đơn hàng',
        actorEmail: 'admin@mobifone.vn',
        actorName: 'Quản trị viên',
        timestampFormatted: formatVNDateTime(reviewedDate),
        timestampMs: reviewedDate.getTime(),
        orderCode: record.code,
        targetName: `${record.companyName} — ${record.productName}`,
        details:
          status === 'approved'
            ? `Phê duyệt đơn ${record.code} (${formatOrderValue(record)}).`
            : `Từ chối đơn ${record.code}. Lý do: ${reviewReason}`,
        ipAddress: '10.151.42.18',
      });
    }
  }

  const loginTimestamps = [
    now - 45 * 60 * 1000,
    now - 6 * 3600 * 1000,
    now - 26 * 3600 * 1000,
    now - 52 * 3600 * 1000,
  ];
  loginTimestamps.forEach((ts, idx) => {
    const dt = new Date(ts);
    auditLogs.push({
      id: `aud-login-${idx}`,
      action: idx % 2 === 0 ? 'login' : 'logout',
      actionLabel: idx % 2 === 0 ? 'Đăng nhập hệ thống' : 'Đăng xuất hệ thống',
      actorEmail: 'admin@mobifone.vn',
      actorName: 'Quản trị viên',
      timestampFormatted: formatVNDateTime(dt),
      timestampMs: ts,
      details:
        idx % 2 === 0
          ? 'Đăng nhập thành công vào Cổng Quản trị MobiFone B2B.'
          : 'Kết thúc phiên làm việc và đăng xuất an toàn.',
      ipAddress: '10.151.42.18',
    });
  });

  orders.sort(
    (a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime()
  );
  auditLogs.sort((a, b) => b.timestampMs - a.timestampMs);

  return { orders, auditLogs };
}

const initialSeed = buildInitialOrdersAndLogs();
let ordersStore: AdminOrderRecord[] = initialSeed.orders;
let auditLogsStore: AdminAuditLog[] = initialSeed.auditLogs;

type StoreChangeListener = () => void;
const storeListeners = new Set<StoreChangeListener>();
const productListeners = new Set<StoreChangeListener>();

function notifyStoreListeners() {
  storeListeners.forEach((fn) => fn());
}

function notifyProductListeners() {
  productListeners.forEach((fn) => fn());
  storeListeners.forEach((fn) => fn());
}

export function subscribeAdminDataChange(listener: StoreChangeListener): () => void {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

export function subscribeProductsChange(listener: StoreChangeListener): () => void {
  productListeners.add(listener);
  return () => {
    productListeners.delete(listener);
  };
}

/**
 * Records authentication events (login / logout) into the audit log store.
 */
export function recordAuthAuditEvent(
  action: 'login' | 'logout',
  actorEmail: string,
  actorName = 'Quản trị viên'
): void {
  const now = new Date();
  const entry: AdminAuditLog = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    actionLabel: action === 'login' ? 'Đăng nhập hệ thống' : 'Đăng xuất hệ thống',
    actorEmail: sanitizeText(actorEmail),
    actorName: sanitizeText(actorName),
    timestampFormatted: formatVNDateTime(now),
    timestampMs: now.getTime(),
    details:
      action === 'login'
        ? 'Đăng nhập thành công vào Cổng Quản trị MobiFone B2B.'
        : 'Đăng xuất khỏi Cổng Quản trị MobiFone B2B.',
    ipAddress: '10.151.42.18',
  };
  auditLogsStore = [entry, ...auditLogsStore];
  notifyStoreListeners();
}

let streamSeq = 901;

/**
 * Inserts a new incoming order into the central store (used by useOrderStream polling).
 * Only picks from currently published products and freezes a snapshot of the product & price.
 */
export function insertIncomingRealtimeOrder(): AdminOrderRecord {
  const idx = streamSeq++;
  const publishedProducts = productsStore.filter((p) => p.status === 'published');
  const pool = publishedProducts.length > 0 ? publishedProducts : productsStore;
  const prod = pool[idx % pool.length];
  const company = COMPANIES_SEED[idx % COMPANIES_SEED.length];
  const now = new Date();

  const baseUnitPrice =
    prod.priceType === 'contact' ? 0 : prod.priceAmount ?? 1000000;
  const multiplier = [6, 12, 24][idx % 3];
  const valueVnd = baseUnitPrice * multiplier;

  const snapshot: OrderProductSnapshot = {
    productId: prod.id,
    productSlug: prod.slug,
    productCode: prod.codeName,
    productName: prod.name,
    category: prod.category,
    categoryName: CATEGORY_LABELS[prod.category],
    priceType: prod.priceType,
    unitPriceVnd: baseUnitPrice,
    priceFormatted:
      prod.priceType === 'contact'
        ? 'Liên hệ báo giá'
        : `${formatVnd(baseUnitPrice)} (${prod.pricingUnit})`,
    pricingUnit: prod.pricingUnit,
  };

  const newOrder: AdminOrderRecord = {
    id: `order-live-${Date.now()}-${idx}`,
    code: `MBF-${260900 + idx}`,
    companyName: company.companyName,
    taxId: company.taxId,
    contactName: company.contactName,
    contactEmail: company.contactEmail,
    contactPhone: company.contactPhone,
    department: company.department,
    productId: prod.id,
    productName: prod.name,
    productCode: prod.codeName,
    category: prod.category,
    categoryName: CATEGORY_LABELS[prod.category],
    valueVnd,
    billingCycle: '12 tháng',
    deploymentMode: prod.deploymentMode,
    sla: prod.sla || '99.99%',
    status: 'pending',
    createdAtIso: now.toISOString(),
    createdAtFormatted: formatVNDateTime(now),
    daysAgo: 0,
    processingHours: 0,
    notes: `Đơn đăng ký mới thời gian thực cho giải pháp ${prod.name} từ ${company.companyName}.`,
    specs: prod.specs,
    productSnapshots: [snapshot],
  };

  ordersStore = [newOrder, ...ordersStore];
  notifyStoreListeners();
  return newOrder;
}

/**
 * Places a customer order/consultation request from the public website.
 * Rejects draft/hidden products and stores immutable product & price snapshots.
 */
export async function createCustomerOrder(
  input: CreateCustomerOrderInput
): Promise<AdminOrderRecord> {
  await delay(140);

  const identifiers = input.selectedProductIdentifiers.map((s) =>
    sanitizeText(s).toLowerCase()
  );

  const matchedProducts: ManagedProduct[] = [];
  for (const ident of identifiers) {
    const found = productsStore.find(
      (p) =>
        p.id.toLowerCase() === ident ||
        p.slug.toLowerCase() === ident ||
        p.name.toLowerCase() === ident
    );
    if (found) {
      if (found.status !== 'published') {
        throw new Error(
          `Sản phẩm "${sanitizeText(found.name)}" hiện không khả dụng để đặt mua.`
        );
      }
      matchedProducts.push(found);
    }
  }

  // Fallback to first published product when consultation comes from custom bundle summary note
  const resolvedProducts =
    matchedProducts.length > 0
      ? matchedProducts
      : productsStore.filter((p) => p.status === 'published').slice(0, 1);

  if (resolvedProducts.length === 0) {
    throw new Error('Hiện không có sản phẩm nào đang hiển thị để đặt hàng.');
  }

  const primary = resolvedProducts[0];
  const snapshots: OrderProductSnapshot[] = resolvedProducts.map((prod) => {
    const unitPrice =
      prod.priceType === 'contact' ? 0 : prod.priceAmount ?? 0;
    return {
      productId: prod.id,
      productSlug: prod.slug,
      productCode: prod.codeName,
      productName: prod.name,
      category: prod.category,
      categoryName: CATEGORY_LABELS[prod.category],
      priceType: prod.priceType,
      unitPriceVnd: unitPrice,
      priceFormatted:
        prod.priceType === 'contact'
          ? 'Liên hệ báo giá'
          : `${formatVnd(unitPrice)} (${prod.pricingUnit})`,
      pricingUnit: prod.pricingUnit,
    };
  });

  const totalValueVnd = snapshots.reduce((sum, s) => sum + s.unitPriceVnd, 0);
  const now = new Date();
  const productNamesSummary = resolvedProducts.map((p) => p.name).join(', ');

  const record: AdminOrderRecord = {
    id: `order-web-${Date.now()}`,
    code: sanitizeText(input.ticketId) || `MBF-${Date.now().toString().slice(-6)}`,
    companyName: sanitizeText(input.companyName),
    taxId: sanitizeText(input.taxId) || 'Đang cập nhật',
    contactName: sanitizeText(input.contactName),
    contactEmail: sanitizeText(input.email),
    contactPhone: sanitizeText(input.phone),
    department: sanitizeText(input.position) || 'Ban Chuyển đổi số',
    productId: primary.id,
    productName: productNamesSummary,
    productCode: primary.codeName,
    category: primary.category,
    categoryName: CATEGORY_LABELS[primary.category],
    valueVnd: totalValueVnd,
    billingCycle: sanitizeText(input.trialDuration) || '7 ngày POC',
    deploymentMode: primary.deploymentMode,
    sla: primary.sla || '99.99%',
    status: 'pending',
    createdAtIso: now.toISOString(),
    createdAtFormatted: formatVNDateTime(now),
    daysAgo: 0,
    processingHours: 0,
    notes:
      sanitizeText(input.notes) ||
      `Yêu cầu tư vấn & đặt mua ${productNamesSummary} (${sanitizeText(
        input.userScale
      )}).`,
    specs: primary.specs,
    productSnapshots: snapshots,
  };

  ordersStore = [record, ...ordersStore];
  notifyStoreListeners();
  return record;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function calcDeltaPercent(current: number, previous: number): number {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

// ============================================================================
// PRODUCT CATALOG & ADMIN MANAGEMENT SERVICE API
// ============================================================================

/**
 * listProducts(params)
 * Returns products filtered by search, category, status, new flag, sorting & pagination.
 * Public callers default to status === 'published' unless includeAllStatuses or explicit status is provided.
 */
export async function listProducts(
  params: ListProductsParams = {}
): Promise<ListProductsResult> {
  await delay(90);

  const {
    search = '',
    category = 'all',
    status,
    onlyNew = false,
    includeAllStatuses = false,
    sortBy = 'updatedAt',
    sortDir = 'desc',
    page = 1,
    pageSize = 20,
  } = params;

  const effectiveStatus: 'all' | ProductStatus =
    status !== undefined
      ? status
      : includeAllStatuses
      ? 'all'
      : 'published';

  const stats: ProductStatsSummary = {
    total: productsStore.length,
    published: productsStore.filter((p) => p.status === 'published').length,
    draft: productsStore.filter((p) => p.status === 'draft').length,
    hidden: productsStore.filter((p) => p.status === 'hidden').length,
    newLast30Days: productsStore.filter((p) => isCreatedWithin30Days(p)).length,
  };

  const q = sanitizeText(search).toLowerCase();

  const filtered = productsStore.filter((item) => {
    const matchStatus =
      effectiveStatus === 'all' || item.status === effectiveStatus;
    const matchCategory = category === 'all' || item.category === category;
    const matchNew = !onlyNew || isProductNew(item);
    const matchSearch =
      q === '' ||
      item.name.toLowerCase().includes(q) ||
      item.nameEn.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q) ||
      item.codeName.toLowerCase().includes(q) ||
      item.tagline.toLowerCase().includes(q);
    return matchStatus && matchCategory && matchNew && matchSearch;
  });

  filtered.sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'updatedAt') {
      cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    } else if (sortBy === 'createdAt') {
      cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    } else if (sortBy === 'name') {
      cmp = a.name.localeCompare(b.name, 'vi');
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    stats,
  };
}

/**
 * getProduct(id)
 * Finds a product by id or slug.
 */
export async function getProduct(id: string): Promise<ManagedProduct | null> {
  await delay(60);
  const target = productsStore.find((p) => p.id === id || p.slug === id);
  return target ? { ...target } : null;
}

function appendProductAuditLog(params: {
  action: AuditActionType;
  actionLabel: string;
  actorEmail: string;
  actorName: string;
  product: ManagedProduct;
  details: string;
}) {
  const now = new Date();
  const entry: AdminAuditLog = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action: params.action,
    actionLabel: params.actionLabel,
    actorEmail: sanitizeText(params.actorEmail),
    actorName: sanitizeText(params.actorName),
    timestampFormatted: formatVNDateTime(now),
    timestampMs: now.getTime(),
    orderCode: sanitizeText(params.product.slug),
    targetName: sanitizeText(params.product.name),
    details: sanitizeText(params.details),
    ipAddress: '10.151.42.18',
  };
  auditLogsStore = [entry, ...auditLogsStore];
}

function appendProductHistory(
  productId: string,
  entry: Omit<ProductHistoryEntry, 'id' | 'productId'>
) {
  const fullEntry: ProductHistoryEntry = {
    ...entry,
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    productId,
  };
  const existing = productHistoryStore[productId] || [];
  productHistoryStore[productId] = [fullEntry, ...existing];
}

function formatPriceForDiff(product: {
  priceType: PriceType;
  priceAmount: number | null;
  pricingUnit: string;
}): string {
  if (product.priceType === 'contact') return 'Liên hệ báo giá';
  const amountText =
    product.priceAmount !== null ? formatVnd(product.priceAmount) : '0 VND';
  return `${PRICE_TYPE_LABELS[product.priceType]}: ${amountText}${
    product.pricingUnit ? ` (${product.pricingUnit})` : ''
  }`;
}

/**
 * createProduct(input)
 * Admin-only service method to create a new product with Zod validation,
 * unique slug enforcement, version = 1, history entry, and audit log.
 */
export async function createProduct(
  input: CreateProductInput
): Promise<ManagedProduct> {
  await delay(180);
  const adminUser = await authService.requireAdminSession();

  const schema = createProductFormSchema({
    existingSlugs: productsStore.map((p) => p.slug),
  });

  const cleanFeatures = (input.features || [])
    .map((f) => sanitizeText(f))
    .filter(Boolean);

  const normalizedPayload = {
    name: sanitizeText(input.name),
    nameEn: sanitizeText(input.nameEn),
    slug: sanitizeText(input.slug).toLowerCase(),
    category: input.category,
    tagline: sanitizeText(input.tagline),
    description: sanitizeText(input.description),
    features: cleanFeatures,
    iconKey: input.iconKey,
    priceType: input.priceType,
    priceAmount:
      input.priceType === 'contact'
        ? ''
        : input.priceAmount !== undefined && input.priceAmount !== null
        ? String(input.priceAmount)
        : '',
    pricingUnit: sanitizeText(input.pricingUnit),
    priceNote: sanitizeText(input.priceNote),
    priceSource: sanitizeText(input.priceSource),
    priceCheckedAt: sanitizeText(input.priceCheckedAt),
    status: input.status,
    isNew: Boolean(input.isNew),
  };

  const parsed = schema.safeParse(normalizedPayload);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || 'Dữ liệu sản phẩm không hợp lệ.');
  }

  const data = parsed.data;
  const now = new Date();
  const nowIso = now.toISOString();
  const numericPrice =
    data.priceType === 'contact' ? null : Number(data.priceAmount);

  const newProduct: ManagedProduct = {
    id: data.slug,
    slug: data.slug,
    name: data.name,
    nameVi: data.name,
    nameEn: data.nameEn || data.name,
    codeName: data.slug.toUpperCase(),
    tagline: data.tagline,
    category: data.category,
    categoryName: CATEGORY_LABELS[data.category],
    shortDesc: data.description,
    fullDesc: data.description,
    description: data.description,
    features: data.features,
    specs: [
      { label: 'Nhóm giải pháp', value: CATEGORY_LABELS[data.category] },
      { label: 'Mô hình triển khai', value: 'Cloud SaaS' },
    ],
    iconKey: data.iconKey,
    priceType: data.priceType,
    priceStatus: data.priceType,
    priceAmount: numericPrice,
    numericStartingPrice: numericPrice ?? undefined,
    startingPrice: formatStartingPriceText(data.priceType, numericPrice),
    pricingUnit: data.priceType === 'contact' ? '' : data.pricingUnit,
    priceNote: data.priceType === 'contact' ? '' : data.priceNote,
    priceSource: data.priceType === 'contact' ? '' : data.priceSource,
    priceCheckedAt: data.priceType === 'contact' ? '' : data.priceCheckedAt,
    sla: '99.95%',
    deploymentMode: 'Cloud SaaS',
    compliance: ['ISO 27001'],
    isPopular: false,
    isNew: data.isNew,
    status: data.status,
    version: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
    publishedAt: data.status === 'published' ? nowIso : null,
  };

  productsStore = [newProduct, ...productsStore];
  persistProductsIfMockEnabled();

  appendProductHistory(newProduct.id, {
    action: 'create',
    actionLabel: 'Tạo sản phẩm mới',
    actorEmail: adminUser.email,
    actorName: adminUser.name,
    timestampIso: nowIso,
    timestampFormatted: formatVNDateTime(now),
    versionAfter: 1,
    changes: [
      {
        field: 'name',
        fieldLabel: 'Tên sản phẩm',
        oldValue: '—',
        newValue: newProduct.name,
      },
      {
        field: 'category',
        fieldLabel: 'Nhóm giải pháp',
        oldValue: '—',
        newValue: CATEGORY_LABELS[newProduct.category],
      },
      {
        field: 'status',
        fieldLabel: 'Trạng thái',
        oldValue: '—',
        newValue: STATUS_LABELS[newProduct.status],
      },
      {
        field: 'price',
        fieldLabel: 'Thông tin giá',
        oldValue: '—',
        newValue: formatPriceForDiff(newProduct),
      },
    ],
  });

  appendProductAuditLog({
    action: 'product_create',
    actionLabel: 'Tạo sản phẩm',
    actorEmail: adminUser.email,
    actorName: adminUser.name,
    product: newProduct,
    details: `Tạo mới sản phẩm "${newProduct.name}" (${newProduct.slug}) — Trạng thái: ${STATUS_LABELS[newProduct.status]}.`,
  });

  notifyProductListeners();
  return { ...newProduct };
}

/**
 * updateProduct(id, patch, version)
 * Admin-only service method with optimistic concurrency check (version),
 * Zod validation, field-level history diffing, and audit log creation.
 */
export async function updateProduct(
  id: string,
  patch: UpdateProductInput,
  version: number
): Promise<ManagedProduct> {
  await delay(180);
  const adminUser = await authService.requireAdminSession();

  const existing = productsStore.find((p) => p.id === id);
  if (!existing) {
    throw new Error('Không tìm thấy sản phẩm cần cập nhật.');
  }

  if (existing.version !== version) {
    throw new Error(
      'Sản phẩm vừa được cập nhật bởi người khác, vui lòng tải lại'
    );
  }

  const mergedPriceType = patch.priceType ?? existing.priceType;
  const mergedFeatures =
    patch.features !== undefined
      ? patch.features.map((f) => sanitizeText(f)).filter(Boolean)
      : existing.features;

  const candidateForValidation = {
    name: sanitizeText(patch.name ?? existing.name),
    nameEn: sanitizeText(patch.nameEn ?? existing.nameEn),
    slug: sanitizeText(patch.slug ?? existing.slug).toLowerCase(),
    category: patch.category ?? existing.category,
    tagline: sanitizeText(patch.tagline ?? existing.tagline),
    description: sanitizeText(patch.description ?? existing.description),
    features: mergedFeatures,
    iconKey: patch.iconKey ?? existing.iconKey,
    priceType: mergedPriceType,
    priceAmount:
      mergedPriceType === 'contact'
        ? ''
        : patch.priceAmount !== undefined
        ? patch.priceAmount !== null
          ? String(patch.priceAmount)
          : ''
        : existing.priceAmount !== null
        ? String(existing.priceAmount)
        : '',
    pricingUnit: sanitizeText(patch.pricingUnit ?? existing.pricingUnit),
    priceNote: sanitizeText(patch.priceNote ?? existing.priceNote),
    priceSource: sanitizeText(patch.priceSource ?? existing.priceSource),
    priceCheckedAt: sanitizeText(patch.priceCheckedAt ?? existing.priceCheckedAt),
    status: patch.status ?? existing.status,
    isNew: patch.isNew !== undefined ? Boolean(patch.isNew) : existing.isNew,
  };

  const schema = createProductFormSchema({
    existingSlugs: productsStore.filter((p) => p.id !== id).map((p) => p.slug),
    currentSlug: existing.slug,
  });

  const parsed = schema.safeParse(candidateForValidation);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || 'Dữ liệu cập nhật không hợp lệ.');
  }

  const data = parsed.data;
  const now = new Date();
  const nowIso = now.toISOString();
  const numericPrice =
    data.priceType === 'contact' ? null : Number(data.priceAmount);

  const nextPublishedAt =
    data.status === 'published'
      ? existing.publishedAt || nowIso
      : existing.publishedAt;

  const updatedProduct: ManagedProduct = {
    ...existing,
    slug: data.slug,
    name: data.name,
    nameVi: data.name,
    nameEn: data.nameEn || data.name,
    codeName: data.slug.toUpperCase(),
    category: data.category,
    categoryName: CATEGORY_LABELS[data.category],
    tagline: data.tagline,
    shortDesc: data.description,
    fullDesc: data.description,
    description: data.description,
    features: data.features,
    iconKey: data.iconKey,
    priceType: data.priceType,
    priceStatus: data.priceType,
    priceAmount: numericPrice,
    numericStartingPrice: numericPrice ?? undefined,
    startingPrice: formatStartingPriceText(data.priceType, numericPrice),
    pricingUnit: data.priceType === 'contact' ? '' : data.pricingUnit,
    priceNote: data.priceType === 'contact' ? '' : data.priceNote,
    priceSource: data.priceType === 'contact' ? '' : data.priceSource,
    priceCheckedAt: data.priceType === 'contact' ? '' : data.priceCheckedAt,
    status: data.status,
    isNew: data.isNew,
    version: existing.version + 1,
    updatedAt: nowIso,
    publishedAt: nextPublishedAt,
  };

  // Compute field-level diff for Product History & Audit Log
  const changes: ProductHistoryFieldChange[] = [];
  if (existing.name !== updatedProduct.name) {
    changes.push({
      field: 'name',
      fieldLabel: 'Tên tiếng Việt',
      oldValue: existing.name,
      newValue: updatedProduct.name,
    });
  }
  if (existing.nameEn !== updatedProduct.nameEn) {
    changes.push({
      field: 'nameEn',
      fieldLabel: 'Tên tiếng Anh',
      oldValue: existing.nameEn || '—',
      newValue: updatedProduct.nameEn || '—',
    });
  }
  if (existing.slug !== updatedProduct.slug) {
    changes.push({
      field: 'slug',
      fieldLabel: 'Mã sản phẩm (slug)',
      oldValue: existing.slug,
      newValue: updatedProduct.slug,
    });
  }
  if (existing.category !== updatedProduct.category) {
    changes.push({
      field: 'category',
      fieldLabel: 'Nhóm giải pháp',
      oldValue: CATEGORY_LABELS[existing.category],
      newValue: CATEGORY_LABELS[updatedProduct.category],
    });
  }
  if (existing.tagline !== updatedProduct.tagline) {
    changes.push({
      field: 'tagline',
      fieldLabel: 'Tagline',
      oldValue: existing.tagline,
      newValue: updatedProduct.tagline,
    });
  }
  if (existing.description !== updatedProduct.description) {
    changes.push({
      field: 'description',
      fieldLabel: 'Mô tả',
      oldValue: existing.description,
      newValue: updatedProduct.description,
    });
  }
  if (existing.features.join(' | ') !== updatedProduct.features.join(' | ')) {
    changes.push({
      field: 'features',
      fieldLabel: 'Tính năng nổi bật',
      oldValue: existing.features.join('; ') || '—',
      newValue: updatedProduct.features.join('; ') || '—',
    });
  }
  if (existing.iconKey !== updatedProduct.iconKey) {
    changes.push({
      field: 'iconKey',
      fieldLabel: 'Biểu tượng',
      oldValue: existing.iconKey,
      newValue: updatedProduct.iconKey,
    });
  }
  const oldPriceStr = formatPriceForDiff(existing);
  const newPriceStr = formatPriceForDiff(updatedProduct);
  if (oldPriceStr !== newPriceStr) {
    changes.push({
      field: 'price',
      fieldLabel: 'Giá & Đơn vị',
      oldValue: oldPriceStr,
      newValue: newPriceStr,
    });
  }
  if (existing.priceSource !== updatedProduct.priceSource) {
    changes.push({
      field: 'priceSource',
      fieldLabel: 'Nguồn giá',
      oldValue: existing.priceSource || '—',
      newValue: updatedProduct.priceSource || '—',
    });
  }
  if (existing.priceCheckedAt !== updatedProduct.priceCheckedAt) {
    changes.push({
      field: 'priceCheckedAt',
      fieldLabel: 'Ngày tra cứu giá',
      oldValue: existing.priceCheckedAt || '—',
      newValue: updatedProduct.priceCheckedAt || '—',
    });
  }
  if (existing.priceNote !== updatedProduct.priceNote) {
    changes.push({
      field: 'priceNote',
      fieldLabel: 'Ghi chú giá',
      oldValue: existing.priceNote || '—',
      newValue: updatedProduct.priceNote || '—',
    });
  }
  if (existing.isNew !== updatedProduct.isNew) {
    changes.push({
      field: 'isNew',
      fieldLabel: 'Nhãn Sản phẩm mới',
      oldValue: existing.isNew ? 'Có' : 'Không',
      newValue: updatedProduct.isNew ? 'Có' : 'Không',
    });
  }
  if (existing.status !== updatedProduct.status) {
    changes.push({
      field: 'status',
      fieldLabel: 'Trạng thái',
      oldValue: STATUS_LABELS[existing.status],
      newValue: STATUS_LABELS[updatedProduct.status],
    });
  }

  productsStore = productsStore.map((p) => (p.id === id ? updatedProduct : p));
  persistProductsIfMockEnabled();

  const statusChanged = existing.status !== updatedProduct.status;
  const historyAction =
    statusChanged && updatedProduct.status === 'hidden'
      ? 'hide'
      : statusChanged && existing.status === 'hidden'
      ? 'restore'
      : statusChanged && changes.length === 1
      ? 'status_change'
      : 'update';

  const historyActionLabel =
    historyAction === 'hide'
      ? 'Ẩn sản phẩm'
      : historyAction === 'restore'
      ? 'Khôi phục sản phẩm'
      : historyAction === 'status_change'
      ? 'Đổi trạng thái sản phẩm'
      : 'Cập nhật thông tin sản phẩm';

  appendProductHistory(id, {
    action: historyAction,
    actionLabel: historyActionLabel,
    actorEmail: adminUser.email,
    actorName: adminUser.name,
    timestampIso: nowIso,
    timestampFormatted: formatVNDateTime(now),
    versionAfter: updatedProduct.version,
    changes:
      changes.length > 0
        ? changes
        : [
            {
              field: 'version',
              fieldLabel: 'Xác nhận lưu phiên bản',
              oldValue: `v${existing.version}`,
              newValue: `v${updatedProduct.version}`,
            },
          ],
  });

  const auditAction: AuditActionType =
    historyAction === 'hide'
      ? 'product_hide'
      : historyAction === 'restore'
      ? 'product_restore'
      : statusChanged && changes.length === 1
      ? 'product_status'
      : 'product_update';

  const summaryDiffs =
    changes.length > 0
      ? changes.map((c) => `${c.fieldLabel}: ${c.oldValue} → ${c.newValue}`).join('; ')
      : `Cập nhật phiên bản v${updatedProduct.version}`;

  appendProductAuditLog({
    action: auditAction,
    actionLabel: historyActionLabel,
    actorEmail: adminUser.email,
    actorName: adminUser.name,
    product: updatedProduct,
    details: `${historyActionLabel} "${updatedProduct.name}" (${updatedProduct.slug}). ${summaryDiffs}`,
  });

  if (statusChanged && auditAction === 'product_update') {
    appendProductAuditLog({
      action: 'product_status',
      actionLabel: 'Đổi trạng thái sản phẩm',
      actorEmail: adminUser.email,
      actorName: adminUser.name,
      product: updatedProduct,
      details: `Đổi trạng thái "${updatedProduct.name}": ${STATUS_LABELS[existing.status]} → ${STATUS_LABELS[updatedProduct.status]}.`,
    });
  }

  notifyProductListeners();
  return { ...updatedProduct };
}

/**
 * setProductStatus(id, status)
 * Admin-only service method for soft-hiding, restoring, or changing product status.
 */
export async function setProductStatus(
  id: string,
  status: ProductStatus
): Promise<ManagedProduct> {
  await delay(160);
  const adminUser = await authService.requireAdminSession();

  const existing = productsStore.find((p) => p.id === id);
  if (!existing) {
    throw new Error('Không tìm thấy sản phẩm.');
  }

  if (existing.status === status) {
    return { ...existing };
  }

  const now = new Date();
  const nowIso = now.toISOString();

  const isHide = status === 'hidden';
  const isRestore = existing.status === 'hidden' && status !== 'hidden';

  const updatedProduct: ManagedProduct = {
    ...existing,
    status,
    version: existing.version + 1,
    updatedAt: nowIso,
    publishedAt:
      status === 'published'
        ? existing.publishedAt || nowIso
        : existing.publishedAt,
  };

  productsStore = productsStore.map((p) => (p.id === id ? updatedProduct : p));
  persistProductsIfMockEnabled();

  const action = isHide ? 'hide' : isRestore ? 'restore' : 'status_change';
  const actionLabel = isHide
    ? 'Ẩn sản phẩm'
    : isRestore
    ? 'Khôi phục sản phẩm'
    : 'Đổi trạng thái sản phẩm';

  appendProductHistory(id, {
    action,
    actionLabel,
    actorEmail: adminUser.email,
    actorName: adminUser.name,
    timestampIso: nowIso,
    timestampFormatted: formatVNDateTime(now),
    versionAfter: updatedProduct.version,
    changes: [
      {
        field: 'status',
        fieldLabel: 'Trạng thái',
        oldValue: STATUS_LABELS[existing.status],
        newValue: STATUS_LABELS[status],
      },
    ],
  });

  const auditAction: AuditActionType = isHide
    ? 'product_hide'
    : isRestore
    ? 'product_restore'
    : 'product_status';

  appendProductAuditLog({
    action: auditAction,
    actionLabel,
    actorEmail: adminUser.email,
    actorName: adminUser.name,
    product: updatedProduct,
    details: `${actionLabel} "${updatedProduct.name}" (${updatedProduct.slug}): ${STATUS_LABELS[existing.status]} → ${STATUS_LABELS[status]}.`,
  });

  notifyProductListeners();
  return { ...updatedProduct };
}

/**
 * listProductHistory(id)
 * Returns chronological update history for a product (newest first).
 */
export async function listProductHistory(
  id: string
): Promise<ProductHistoryEntry[]> {
  await delay(90);
  const entries = productHistoryStore[id] || [];
  return entries.map((e) => ({ ...e, changes: [...e.changes] }));
}

// ============================================================================
// ADMIN OVERVIEW, ORDERS & AUDIT LOG SERVICE API
// ============================================================================

/**
 * 1. getOverview()
 * Returns all KPI metrics and 7-day comparison deltas.
 */
export async function getOverview(): Promise<OverviewMetrics> {
  await delay(160);

  const totalOrders = ordersStore.length;
  const pendingOrders = ordersStore.filter((o) => o.status === 'pending').length;
  const approvedOrders = ordersStore.filter((o) => o.status === 'approved').length;
  const rejectedOrders = ordersStore.filter((o) => o.status === 'rejected').length;

  const approvedValueVnd = ordersStore
    .filter((o) => o.status === 'approved')
    .reduce((sum, o) => sum + o.valueVnd, 0);

  const reviewedCount = approvedOrders + rejectedOrders;
  const approvalRate =
    reviewedCount > 0 ? Number(((approvedOrders / reviewedCount) * 100).toFixed(1)) : 0;

  const processedOrders = ordersStore.filter(
    (o) => o.status !== 'pending' && o.processingHours > 0
  );
  const avgProcessingHours =
    processedOrders.length > 0
      ? Number(
          (
            processedOrders.reduce((sum, o) => sum + o.processingHours, 0) /
            processedOrders.length
          ).toFixed(1)
        )
      : 3.2;

  const last7 = ordersStore.filter((o) => o.daysAgo >= 0 && o.daysAgo < 7);
  const prev7 = ordersStore.filter((o) => o.daysAgo >= 7 && o.daysAgo < 14);

  const last7Approved = last7.filter((o) => o.status === 'approved');
  const prev7Approved = prev7.filter((o) => o.status === 'approved');

  const last7Value = last7Approved.reduce((s, o) => s + o.valueVnd, 0);
  const prev7Value = prev7Approved.reduce((s, o) => s + o.valueVnd, 0);

  const last7Reviewed = last7.filter((o) => o.status !== 'pending').length;
  const prev7Reviewed = prev7.filter((o) => o.status !== 'pending').length;
  const last7Rate =
    last7Reviewed > 0 ? (last7Approved.length / last7Reviewed) * 100 : approvalRate;
  const prev7Rate =
    prev7Reviewed > 0 ? (prev7Approved.length / prev7Reviewed) * 100 : approvalRate - 2.4;

  return {
    totalOrders,
    totalOrdersDelta: calcDeltaPercent(last7.length, Math.max(prev7.length, 1)),
    pendingOrders,
    pendingOrdersDelta: calcDeltaPercent(
      last7.filter((o) => o.status === 'pending').length,
      Math.max(prev7.filter((o) => o.status === 'pending').length, 1)
    ),
    approvedOrders,
    approvedOrdersDelta: calcDeltaPercent(
      last7Approved.length,
      Math.max(prev7Approved.length, 1)
    ),
    rejectedOrders,
    rejectedOrdersDelta: calcDeltaPercent(
      last7.filter((o) => o.status === 'rejected').length,
      Math.max(prev7.filter((o) => o.status === 'rejected').length, 1)
    ),
    approvedValueVnd,
    approvedValueDelta: calcDeltaPercent(last7Value, Math.max(prev7Value, 1)),
    approvalRate,
    approvalRateDelta: Number((last7Rate - prev7Rate).toFixed(1)),
    avgProcessingHours,
    avgProcessingDelta: -8.4,
  };
}

/**
 * 2. getOrdersTimeseries(days)
 * Returns daily order count and value for 7, 30, or 90 days.
 */
export async function getOrdersTimeseries(
  days: 7 | 30 | 90 = 30
): Promise<TimeseriesPoint[]> {
  await delay(180);

  const now = new Date();
  const bucketMap = new Map<string, TimeseriesPoint>();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * DAY_MS);
    const key = formatDateKey(d);
    bucketMap.set(key, {
      dateKey: key,
      label: formatShortDateLabel(d),
      ordersCount: 0,
      approvedCount: 0,
      pendingCount: 0,
      rejectedCount: 0,
      valueVnd: 0,
    });
  }

  for (const order of ordersStore) {
    const orderDate = new Date(order.createdAtIso);
    const key = formatDateKey(orderDate);
    const point = bucketMap.get(key);
    if (point) {
      point.ordersCount += 1;
      point.valueVnd += order.valueVnd;
      if (order.status === 'approved') point.approvedCount += 1;
      else if (order.status === 'pending') point.pendingCount += 1;
      else if (order.status === 'rejected') point.rejectedCount += 1;
    }
  }

  return Array.from(bucketMap.values());
}

/**
 * 3. getStatusBreakdown()
 * Returns status distribution for the donut chart.
 */
export async function getStatusBreakdown(): Promise<StatusBreakdownItem[]> {
  await delay(140);

  const total = Math.max(ordersStore.length, 1);
  const approved = ordersStore.filter((o) => o.status === 'approved').length;
  const pending = ordersStore.filter((o) => o.status === 'pending').length;
  const rejected = ordersStore.filter((o) => o.status === 'rejected').length;

  return [
    {
      status: 'approved',
      name: 'Đã duyệt',
      count: approved,
      percentage: Number(((approved / total) * 100).toFixed(1)),
      color: '#0B5CD5',
    },
    {
      status: 'pending',
      name: 'Chờ duyệt',
      count: pending,
      percentage: Number(((pending / total) * 100).toFixed(1)),
      color: '#F59E0B',
    },
    {
      status: 'rejected',
      name: 'Từ chối',
      count: rejected,
      percentage: Number(((rejected / total) * 100).toFixed(1)),
      color: '#ED1B24',
    },
  ];
}

/**
 * 4. getByCategory()
 * Returns order count and total value (priced orders only) for each of the 4 solution groups.
 */
export async function getByCategory(): Promise<CategoryBreakdownItem[]> {
  await delay(150);

  const categories: { key: AdminCategoryKey; shortName: string }[] = [
    { key: 'cloud', shortName: 'Điện toán đám mây' },
    { key: 'office', shortName: 'Văn phòng số & Ký số' },
    { key: 'ai', shortName: 'AI Voice & Tổng đài' },
    { key: 'security', shortName: 'An toàn thông tin' },
  ];

  return categories.map(({ key, shortName }) => {
    const matched = ordersStore.filter((o) => o.category === key);
    const totalValueVnd = matched.reduce((sum, o) => sum + o.valueVnd, 0);
    return {
      category: key,
      categoryName: CATEGORY_LABELS[key],
      shortName,
      orderCount: matched.length,
      totalValueVnd,
      totalValueMillions: Number((totalValueVnd / 1_000_000).toFixed(1)),
    };
  });
}

/**
 * 5. getTopProducts()
 * Returns Top 5 most ordered products (using frozen order snapshots).
 */
export async function getTopProducts(): Promise<TopProductItem[]> {
  await delay(150);

  const map = new Map<string, TopProductItem>();

  for (const order of ordersStore) {
    const existing = map.get(order.productCode);
    const addValue = order.valueVnd;
    if (existing) {
      existing.orderCount += 1;
      existing.totalValueVnd += addValue;
    } else {
      map.set(order.productCode, {
        productCode: order.productCode,
        productName: order.productName,
        categoryName: order.categoryName,
        orderCount: 1,
        totalValueVnd: addValue,
      });
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.orderCount - a.orderCount || b.totalValueVnd - a.totalValueVnd)
    .slice(0, 5);
}

/**
 * 6. listOrders(params)
 * Supports search, status filter, category filter, sorting, and pagination.
 */
export async function listOrders(
  params: ListOrdersParams = {}
): Promise<ListOrdersResult> {
  await delay(160);

  const {
    search = '',
    status = 'all',
    category = 'all',
    timeRange = 'all',
    sortBy = 'createdAt',
    sortDir = 'desc',
    page = 1,
    pageSize = 10,
  } = params;

  const q = sanitizeText(search).toLowerCase();
  const nowMs = Date.now();

  const matchesTimeRange = (item: AdminOrderRecord): boolean => {
    if (timeRange === 'all') return true;
    const createdMs = new Date(item.createdAtIso).getTime();
    const diffDays = (nowMs - createdMs) / DAY_MS;
    if (timeRange === 'week') return diffDays <= 7;
    if (timeRange === 'month') return diffDays <= 30;
    if (timeRange === 'quarter') return diffDays <= 90;
    return true;
  };

  const basePeriodOrders = ordersStore.filter((item) => {
    const matchTime = matchesTimeRange(item);
    const matchCategory = category === 'all' || item.category === category;
    const matchSearch =
      q === '' ||
      item.code.toLowerCase().includes(q) ||
      item.companyName.toLowerCase().includes(q) ||
      item.contactName.toLowerCase().includes(q) ||
      item.contactEmail.toLowerCase().includes(q) ||
      item.productName.toLowerCase().includes(q);
    return matchTime && matchCategory && matchSearch;
  });

  const totalInPeriod = basePeriodOrders.length;
  const pendingInPeriod = basePeriodOrders.filter((o) => o.status === 'pending').length;
  const approvedInPeriod = basePeriodOrders.filter((o) => o.status === 'approved').length;
  const rejectedInPeriod = basePeriodOrders.filter((o) => o.status === 'rejected').length;
  const processedCount = approvedInPeriod + rejectedInPeriod;
  const processedRate =
    totalInPeriod > 0
      ? Number(((processedCount / totalInPeriod) * 100).toFixed(1))
      : 0;
  const totalValueVnd = basePeriodOrders.reduce((sum, o) => sum + o.valueVnd, 0);

  const filtered = basePeriodOrders.filter((item) => {
    if (status === 'all') return true;
    if (status === 'pending') return item.status === 'pending';
    if (status === 'approved' || status === 'completed' || status === 'in_progress') return item.status === 'approved';
    if (status === 'rejected' || status === 'cancelled') return item.status === 'rejected';
    return item.status === status;
  });

  filtered.sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'createdAt') {
      cmp = new Date(a.createdAtIso).getTime() - new Date(b.createdAtIso).getTime();
    } else if (sortBy === 'valueVnd') {
      cmp = a.valueVnd - b.valueVnd;
    } else if (sortBy === 'companyName') {
      cmp = a.companyName.localeCompare(b.companyName, 'vi');
    } else if (sortBy === 'status') {
      cmp = a.status.localeCompare(b.status);
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);
  const pendingCount = ordersStore.filter((o) => o.status === 'pending').length;

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    pendingCount,
    periodStats: {
      totalInPeriod,
      pendingInPeriod,
      approvedInPeriod,
      rejectedInPeriod,
      processedRate,
      totalValueVnd,
    },
  };
}

/**
 * 7. reviewOrder(id, status, reason)
 * Approves or rejects an order, records audit log, and updates store.
 */
export async function reviewOrder(
  id: string,
  status: 'approved' | 'rejected',
  reason?: string
): Promise<AdminOrderRecord> {
  await delay(220);

  const adminUser = await authService.requireAdminSession();
  const cleanReason = sanitizeText(reason);

  if (status === 'rejected' && !cleanReason) {
    throw new Error('Vui lòng nhập lý do từ chối đơn hàng.');
  }

  const target = ordersStore.find((o) => o.id === id);
  if (!target) {
    throw new Error('Không tìm thấy đơn hàng cần xử lý.');
  }

  const now = new Date();
  const createdMs = new Date(target.createdAtIso).getTime();
  const hoursElapsed = Math.max(
    0.5,
    Number(((now.getTime() - createdMs) / (3600 * 1000)).toFixed(1))
  );

  const updatedOrder: AdminOrderRecord = {
    ...target,
    status,
    processingHours: Math.min(hoursElapsed, 12),
    reviewedBy: adminUser.email,
    reviewedAtFormatted: formatVNDateTime(now),
    reviewReason:
      status === 'approved'
        ? cleanReason || 'Đã phê duyệt kích hoạt dịch vụ và xác nhận hồ sơ doanh nghiệp.'
        : cleanReason,
  };

  ordersStore = ordersStore.map((o) => (o.id === id ? updatedOrder : o));

  const newAuditEntry: AdminAuditLog = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action: status === 'approved' ? 'approve' : 'reject',
    actionLabel: status === 'approved' ? 'Duyệt đơn hàng' : 'Từ chối đơn hàng',
    actorEmail: sanitizeText(adminUser.email),
    actorName: sanitizeText(adminUser.name),
    timestampFormatted: formatVNDateTime(now),
    timestampMs: now.getTime(),
    orderCode: updatedOrder.code,
    targetName: `${updatedOrder.companyName} — ${updatedOrder.productName}`,
    details:
      status === 'approved'
        ? `Phê duyệt đơn ${updatedOrder.code} (${formatOrderValue(updatedOrder)}).`
        : `Từ chối đơn ${updatedOrder.code}. Lý do: ${cleanReason}`,
    ipAddress: '10.151.42.18',
  };

  auditLogsStore = [newAuditEntry, ...auditLogsStore];
  notifyStoreListeners();

  return updatedOrder;
}

/**
 * 8. listAuditLogs()
 * Returns audit logs filtered by action type.
 */
export async function listAuditLogs(params?: {
  action?: 'all' | AuditActionType;
}): Promise<AdminAuditLog[]> {
  await delay(140);

  const actionFilter = params?.action || 'all';
  if (actionFilter === 'all') {
    return [...auditLogsStore];
  }
  return auditLogsStore.filter((log) => log.action === actionFilter);
}
