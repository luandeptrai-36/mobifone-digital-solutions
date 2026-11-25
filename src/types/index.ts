export type ViewMode = 'home' | 'products' | 'product-detail' | 'search' | 'pricing' | 'consultation' | 'login' | 'signup' | 'admin';

export type ProductCategory = 'all' | 'cloud' | 'office' | 'ai' | 'security';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ProductStatus = 'draft' | 'published' | 'hidden';

export type PriceType = 'official' | 'reference' | 'contact';

export type ProductIconKey =
  | 'cloud'
  | 'server'
  | 'database'
  | 'hard-drive'
  | 'file-signature'
  | 'receipt'
  | 'key-round'
  | 'phone-call'
  | 'bot'
  | 'headphones'
  | 'mic'
  | 'scan-face'
  | 'shield-check'
  | 'shield-alert'
  | 'globe-lock'
  | 'laptop-minimal-check'
  | 'cpu'
  | 'sparkles';

export interface ProductItem {
  id: string;
  slug?: string;
  name: string;
  nameVi?: string;
  nameEn?: string;
  nameVerified?: boolean;
  codeName: string;
  tagline: string;
  category: 'cloud' | 'office' | 'ai' | 'security';
  categoryName: string;
  shortDesc: string;
  fullDesc: string;
  features: string[];
  specs: {
    label: string;
    value: string;
  }[];
  startingPrice: string;
  pricingUnit: string;
  priceStatus?: PriceType;
  priceType?: PriceType;
  priceAmount?: number | null;
  priceVi?: string;
  priceEn?: string;
  priceNote?: string;
  priceSource?: string;
  priceCheckedAt?: string;
  numericStartingPrice?: number;
  sla: string;
  deploymentMode: string;
  compliance: string[];
  isPopular?: boolean;
  isNew?: boolean;
  iconKey?: ProductIconKey;
  status?: ProductStatus;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string | null;
}

export interface ManagedProduct extends ProductItem {
  slug: string;
  nameEn: string;
  description: string;
  iconKey: ProductIconKey;
  priceType: PriceType;
  priceAmount: number | null;
  priceNote: string;
  priceSource: string;
  priceCheckedAt: string;
  status: ProductStatus;
  isNew: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface ProductHistoryFieldChange {
  field: string;
  fieldLabel: string;
  oldValue: string;
  newValue: string;
}

export interface ProductHistoryEntry {
  id: string;
  productId: string;
  action: 'create' | 'update' | 'status_change' | 'hide' | 'restore';
  actionLabel: string;
  actorEmail: string;
  actorName: string;
  timestampIso: string;
  timestampFormatted: string;
  versionAfter: number;
  changes: ProductHistoryFieldChange[];
}

export interface OrderProductSnapshot {
  productId: string;
  productSlug: string;
  productCode: string;
  productName: string;
  category: 'cloud' | 'office' | 'ai' | 'security';
  categoryName: string;
  priceType: PriceType;
  unitPriceVnd: number;
  priceFormatted: string;
  pricingUnit: string;
}

export interface ProductApprovalItem extends ProductItem {
  approvalStatus: ApprovalStatus;
  submittedBy: string;
  department: string;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  priority?: 'normal' | 'high' | 'urgent';
}

export interface QuoteRequest {
  productName: string;
  companyName: string;
  taxId: string;
  contactName: string;
  phone: string;
  email: string;
  notes?: string;
}

export interface UserSession {
  isLoggedIn: boolean;
  email: string;
  companyName: string;
  taxId: string;
  tier: 'Standard' | 'Enterprise VIP';
  role?: 'customer' | 'admin';
}

