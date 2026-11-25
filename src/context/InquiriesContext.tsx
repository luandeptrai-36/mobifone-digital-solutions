import React, { createContext, useContext, useState, useEffect } from 'react';
import { ProductApprovalItem, ProductCategory } from '../types';
import { PRODUCTS_DATA } from '../data/productsData';
import { ToastNotification, ToastData } from '../components/ToastNotification';
import { createCustomerOrder } from '../services/api';
import { queueIncomingRealtimeOrder } from '../hooks/useOrderStream';

export interface TrialRegistrationLead {
  id: string;
  companyName: string;
  taxId: string;
  contactName: string;
  email: string;
  phone: string;
  productName: string;
  productCategory: string;
  trialStartDate: string;
  billStartDate: string;
  monthlyPriceAfterTrial: string;
  status: 'pending_activation' | 'trial_active' | 'converted' | 'cancelled';
  notes?: string;
  linkedApprovalId?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  isoTimestamp: number;
  adminEmail: string;
  action: 'approved' | 'rejected' | 'created';
  productId: string;
  productName: string;
  productCodeName: string;
  category: ProductCategory;
  categoryName: string;
  reasonOrNotes: string;
  ipAddress: string;
  auditHash: string;
}

export interface CustomerPurchaseInquiryInput {
  ticketId: string;
  companyName: string;
  taxId?: string;
  contactName: string;
  position?: string;
  phone: string;
  email: string;
  province?: string;
  selectedProducts: string[];
  userScale?: string;
  trialDuration?: string;
  totalPostTrialPriceFormatted: string;
  notes?: string;
}

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-2026-105',
    timestamp: '18/11/2026 09:32:10',
    isoTimestamp: Date.now() - 600000,
    adminEmail: 'khachhang@abc.vn',
    action: 'created',
    productId: 'inquiry-abc',
    productName: 'Yêu cầu dùng thử: abc (MobiFone Smart Cloud)',
    productCodeName: 'ORDER-ABC-01',
    category: 'cloud',
    categoryName: 'Điện toán đám mây',
    reasonOrNotes: 'Khách hàng tạo đơn đăng ký dùng thử 7 ngày từ cổng tư vấn trực tuyến.',
    ipAddress: '10.14.88.25 (Cổng Đăng Ký Trực Tuyến)',
    auditHash: 'SHA256:8e4c1a9f2d7b3e6c'
  },
  {
    id: 'AUD-2026-104',
    timestamp: '17/11/2026 14:15:20',
    isoTimestamp: Date.now() - 14400000,
    adminEmail: 'admin@mobifone.vn',
    action: 'approved',
    productId: 'mobifone-smart-cloud',
    productName: 'MobiFone Smart Cloud',
    productCodeName: 'CLOUD-IAAS-RATED3',
    category: 'cloud',
    categoryName: 'Điện toán đám mây',
    reasonOrNotes: 'Phê duyệt chính thức đạt chuẩn thương mại hóa Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3 (MobiFone Node 3).',
    ipAddress: '10.14.88.25 (MobiFone Secure IDC VPN)',
    auditHash: 'SHA256:7f9b8c4d1e2a87c5'
  },
  {
    id: 'AUD-2026-103',
    timestamp: '16/11/2026 16:42:10',
    isoTimestamp: Date.now() - 86400000,
    adminEmail: 'admin@mobifone.vn',
    action: 'approved',
    productId: 'mobifone-ai-voice',
    productName: 'MobiFone AI Voicebot',
    productCodeName: 'AI-VOICEBOT-NLP',
    category: 'ai',
    categoryName: 'AI Voice & Tổng đài',
    reasonOrNotes: 'Nghiệm thu giải pháp MobiFone AI Voicebot phục vụ doanh nghiệp.',
    ipAddress: '10.14.88.25 (MobiFone Secure IDC VPN)',
    auditHash: 'SHA256:4a8e2b9c3f1d5e6a'
  },
  {
    id: 'AUD-2026-101',
    timestamp: '15/11/2026 09:30:45',
    isoTimestamp: Date.now() - 259200000,
    adminEmail: 'admin@mobifone.vn',
    action: 'approved',
    productId: 'mobifone-econtract',
    productName: 'MobiFone e-Contract',
    productCodeName: 'OFFICE-ECONTRACT-CECA',
    category: 'office',
    categoryName: 'Văn phòng số & Ký số',
    reasonOrNotes: 'Đạt chứng nhận hợp đồng điện tử có tích xanh, tích hợp dấu thời gian TSA quốc gia.',
    ipAddress: '10.14.88.25 (MobiFone Secure IDC VPN)',
    auditHash: 'SHA256:2f7a9c3e1b8d4f0a'
  }
];

const INITIAL_APPROVAL_ITEMS: ProductApprovalItem[] = [
  ...PRODUCTS_DATA.map((product, index) => ({
    ...product,
    approvalStatus: 'approved' as const,
    submittedBy:
      product.category === 'cloud'
        ? 'Hội đồng Kiến trúc Đám mây'
        : product.category === 'ai'
        ? 'Đội ngũ Kỹ sư AI MobiFone'
        : product.category === 'office'
        ? 'Ban Pháp chế & Dịch vụ Số'
        : 'Trung tâm An toàn Thông tin MobiFone',
    department:
      product.category === 'cloud'
        ? 'MobiFone Cloud IDC'
        : product.category === 'ai'
        ? 'Trung tâm AI MobiFone'
        : product.category === 'office'
        ? 'Trung tâm Chuyển đổi số Doanh nghiệp'
        : 'Ban An ninh Mạng SOC',
    submittedAt: `${String(10 + (index % 15)).padStart(2, '0')}/10/2026`,
    reviewedBy: 'Admin Hội đồng Thẩm định',
    reviewedAt: `${String(12 + (index % 15)).padStart(2, '0')}/10/2026`,
    reviewNotes: `Đạt đầy đủ tiêu chuẩn kỹ thuật (${product.compliance.join(', ')}). Cho phép phát hành thương mại toàn quốc.`,
    priority: 'normal' as const
  }))
];

const INITIAL_TRIAL_LEADS: TrialRegistrationLead[] = [
  {
    id: 'LEAD-2026-089',
    companyName: 'Công ty Cổ phần Vận tải & Logistics Sao Biển',
    taxId: '0108924821',
    contactName: 'Đặng Quốc Huy',
    email: 'huy.dq@saobienlogistics.vn',
    phone: '0903 456 789',
    productName: 'MobiFone Smart Cloud',
    productCategory: 'Điện toán đám mây',
    trialStartDate: '15/11/2026',
    billStartDate: '22/11/2026',
    monthlyPriceAfterTrial: '280.000 VNĐ / vCPU-RAM / tháng',
    status: 'trial_active',
    notes: 'Doanh nghiệp đang dùng thử cụm Cloud Server 8 vCPU.'
  },
  {
    id: 'LEAD-2026-090',
    companyName: 'Tập đoàn Dược phẩm Thiên Nam',
    taxId: '0314789520',
    contactName: 'Nguyễn Thị Bích Phương',
    email: 'phuong.ntb@thiennampharma.com',
    phone: '0936 221 445',
    productName: 'MobiFone e-Contract',
    productCategory: 'Văn phòng số & Ký số',
    trialStartDate: '16/11/2026',
    billStartDate: '23/11/2026',
    monthlyPriceAfterTrial: '350.000 VNĐ / gói 100 hợp đồng',
    status: 'pending_activation',
    notes: 'Khách yêu cầu tích hợp ký hợp đồng điện tử tích xanh CeCA.'
  },
  {
    id: 'LEAD-2026-091',
    companyName: 'Ngân hàng Thương mại Cổ phần Á Châu (Chi nhánh HN)',
    taxId: '0100112345',
    contactName: 'Trịnh Đình Trọng',
    email: 'trong.td@bankpartner.vn',
    phone: '0988 776 554',
    productName: 'MobiFone SOC 24/7',
    productCategory: 'An toàn thông tin',
    trialStartDate: '12/11/2026',
    billStartDate: '19/11/2026',
    monthlyPriceAfterTrial: '8.500.000 VNĐ / hệ thống / tháng',
    status: 'trial_active',
    notes: 'Đang đánh giá POC dịch vụ giám sát an toàn thông tin tập trung.'
  },
  {
    id: 'LEAD-2026-085',
    companyName: 'Công ty Cổ phần Công nghệ Bất động sản RealPro',
    taxId: '0107765432',
    contactName: 'Vũ Đức Mạnh',
    email: 'manh.vd@realpro.com.vn',
    phone: '0912 334 556',
    productName: 'MobiFone e-Invoice',
    productCategory: 'Văn phòng số & Ký số',
    trialStartDate: '10/11/2026',
    billStartDate: '17/11/2026',
    monthlyPriceAfterTrial: '270.000 VNĐ / gói 300 hóa đơn',
    status: 'converted',
    notes: 'Đã ký hợp đồng triển khai chính thức sau 7 ngày POC.'
  }
];

const STORAGE_KEYS = {
  APPROVAL_ITEMS: 'mobifone_admin_approval_items_v3',
  TRIAL_LEADS: 'mobifone_admin_trial_leads_v3',
  AUDIT_LOGS: 'mobifone_admin_audit_logs_v3'
};

interface InquiriesContextType {
  items: ProductApprovalItem[];
  setItems: React.Dispatch<React.SetStateAction<ProductApprovalItem[]>>;
  trialLeads: TrialRegistrationLead[];
  setTrialLeads: React.Dispatch<React.SetStateAction<TrialRegistrationLead[]>>;
  auditLogs: AuditLogEntry[];
  setAuditLogs: React.Dispatch<React.SetStateAction<AuditLogEntry[]>>;
  addCustomerInquiry: (input: CustomerPurchaseInquiryInput) => void;
  showToast: (toast: ToastData | null) => void;
}

const InquiriesContext = createContext<InquiriesContextType | undefined>(undefined);

export const InquiriesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastData | null>(null);
  const [items, setItems] = useState<ProductApprovalItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.APPROVAL_ITEMS);
      if (saved) {
        const parsed: ProductApprovalItem[] = JSON.parse(saved);
        const existingIds = new Set(parsed.map((i) => i.id));
        const missingDefaults = INITIAL_APPROVAL_ITEMS.filter((i) => !existingIds.has(i.id));
        return [...parsed, ...missingDefaults];
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_APPROVAL_ITEMS;
  });

  const [trialLeads, setTrialLeads] = useState<TrialRegistrationLead[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRIAL_LEADS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_TRIAL_LEADS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_AUDIT_LOGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.APPROVAL_ITEMS, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TRIAL_LEADS, JSON.stringify(trialLeads));
    } catch {
      // ignore
    }
  }, [trialLeads]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs));
    } catch {
      // ignore
    }
  }, [auditLogs]);

  const addCustomerInquiry = (input: CustomerPurchaseInquiryInput) => {
    const now = new Date();
    const formatDate = (d: Date) => {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    const todayStr = formatDate(now);
    const timeFormatted = now.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    const firstMatchedProduct =
      PRODUCTS_DATA.find((p) => input.selectedProducts.includes(p.name)) ||
      PRODUCTS_DATA[0];

    const productsLabel = input.selectedProducts.join(', ');
    const approvalId = `inquiry-${Date.now()}`;
    const displayPrice = input.totalPostTrialPriceFormatted || firstMatchedProduct.startingPrice;

    const newApprovalItem: ProductApprovalItem = {
      id: approvalId,
      name: `Yêu cầu tư vấn & báo giá: ${input.companyName} (${productsLabel})`,
      codeName: input.ticketId || `ORDER-${Math.floor(1000 + Math.random() * 9000)}`,
      tagline: `Người liên hệ: ${input.contactName} (${input.phone}) · Quy mô: ${input.userScale || 'Doanh nghiệp'}`,
      category: firstMatchedProduct.category,
      categoryName: firstMatchedProduct.categoryName,
      shortDesc: input.notes
        ? `Ghi chú khách hàng: "${input.notes}" — Đăng ký gói: ${productsLabel}`
        : `Phiếu đăng ký tư vấn và báo giá từ đơn vị "${input.companyName}" cho giải pháp: ${productsLabel}.`,
      fullDesc: `Hồ sơ đăng ký tư vấn & báo giá trực tuyến từ doanh nghiệp "${input.companyName}" (MST: ${input.taxId || 'Đang cập nhật'}, Tỉnh/TP: ${input.province || 'Việt Nam'}).\nNgười đại diện liên hệ: ${input.contactName} (${input.position || 'Đại diện doanh nghiệp'}) — SĐT: ${input.phone} — Email: ${input.email}.\nGiải pháp đăng ký: ${productsLabel}.\nHình thức: ${input.trialDuration || 'Nhận tư vấn chuyên sâu & Báo giá chính thức'}.\nGhi chú thêm: ${input.notes || 'Không có ghi chú thêm.'}`,
      features: [
        `Đơn vị đăng ký: ${input.companyName} (MST: ${input.taxId || 'N/A'})`,
        `Người liên hệ: ${input.contactName} · SĐT: ${input.phone} · Email: ${input.email}`,
        `Giải pháp đăng ký (${input.selectedProducts.length}): ${productsLabel}`
      ],
      specs: [
        { label: 'Mã phiếu yêu cầu', value: input.ticketId },
        { label: 'Doanh nghiệp', value: input.companyName },
        { label: 'Liên hệ', value: `${input.contactName} (${input.phone})` },
        { label: 'Quy mô nhân sự', value: input.userScale || '20 - 50 người' }
      ],
      startingPrice: displayPrice,
      pricingUnit: firstMatchedProduct.pricingUnit || '',
      sla: firstMatchedProduct.sla || '99.99%',
      deploymentMode: firstMatchedProduct.deploymentMode || 'Cloud SaaS',
      compliance: firstMatchedProduct.compliance || ['ISO 27001'],
      approvalStatus: 'pending',
      submittedBy: `${input.contactName} (${input.phone} · ${input.email})`,
      department: `Khách hàng Doanh nghiệp: ${input.companyName}`,
      submittedAt: `Hôm nay (${todayStr})`,
      priority: 'urgent'
    };

    const newLead: TrialRegistrationLead = {
      id: input.ticketId,
      companyName: input.companyName,
      taxId: input.taxId || 'Chưa cập nhật',
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      productName: productsLabel,
      productCategory: firstMatchedProduct.categoryName,
      trialStartDate: todayStr,
      billStartDate: todayStr,
      monthlyPriceAfterTrial: displayPrice,
      status: 'pending_activation',
      notes: input.notes || `Quy mô: ${input.userScale || 'Tiêu chuẩn'} · ${input.trialDuration || 'Tư vấn & Báo giá'}`,
      linkedApprovalId: approvalId
    };

    const newAudit: AuditLogEntry = {
      id: 'AUD-' + Math.floor(100000 + Math.random() * 900000),
      timestamp: timeFormatted,
      isoTimestamp: Date.now(),
      adminEmail: input.email || 'khachhang@doanhnghiep.vn',
      action: 'created',
      productId: approvalId,
      productName: `Yêu cầu tư vấn & báo giá: ${input.companyName} (${productsLabel})`,
      productCodeName: input.ticketId,
      category: firstMatchedProduct.category,
      categoryName: firstMatchedProduct.categoryName,
      reasonOrNotes: `Khách hàng "${input.companyName}" (${input.contactName} - ${input.phone}) gửi yêu cầu tư vấn & báo giá.`,
      ipAddress: 'Cổng Đăng Ký Khách Hàng B2B',
      auditHash: 'SHA256:' + Math.random().toString(16).slice(2, 14)
    };

    setItems((prev) => [newApprovalItem, ...prev]);
    setTrialLeads((prev) => [newLead, ...prev]);
    setAuditLogs((prev) => [newAudit, ...prev]);

    setToast({
      id: `toast-${Date.now()}`,
      title: 'Gửi yêu cầu tư vấn thành công!',
      message: `Hồ sơ của ${input.companyName} (${input.selectedProducts.length} giải pháp) đã được tiếp nhận. Chuyên viên MobiFone sẽ liên hệ qua số ${input.phone} trong vòng 30 phút.`,
      ticketId: input.ticketId,
      companyName: input.companyName,
      duration: 6000
    });

    // Real user order: save to central API ordersStore and queue for admin toast/notification
    createCustomerOrder({
      ticketId: input.ticketId,
      companyName: input.companyName,
      taxId: input.taxId || '',
      contactName: input.contactName,
      position: input.position || '',
      phone: input.phone,
      email: input.email,
      selectedProductIdentifiers: input.selectedProducts,
      userScale: input.userScale,
      trialDuration: input.trialDuration,
      notes: input.notes,
    })
      .then((record) => {
        queueIncomingRealtimeOrder(record);
      })
      .catch(() => {
        // Handled silently
      });
  };

  return (
    <InquiriesContext.Provider
      value={{
        items,
        setItems,
        trialLeads,
        setTrialLeads,
        auditLogs,
        setAuditLogs,
        addCustomerInquiry,
        showToast: setToast
      }}
    >
      {children}
      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </InquiriesContext.Provider>
  );
};

export const useInquiries = (): InquiriesContextType => {
  const ctx = useContext(InquiriesContext);
  if (!ctx) {
    throw new Error('useInquiries must be used within an InquiriesProvider');
  }
  return ctx;
};
