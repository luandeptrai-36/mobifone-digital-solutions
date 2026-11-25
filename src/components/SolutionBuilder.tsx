import React, { useState } from 'react';
import { 
  Building2, 
  Landmark, 
  ShoppingBag, 
  Factory, 
  Check, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Layers,
  Eye
} from 'lucide-react';
import { PRODUCTS_DATA } from '../data/productsData';
import { FACTS, isTextUnverified } from '../data/facts';
import { ProductItem } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { SpotlightCard, ShinyText, BlurText, CountUp, Magnet, UnverifiedDot } from './react-bits';

interface SolutionBuilderProps {
  onRequestBundleQuote: (bundleSummary: string) => void;
  onViewProductDetail?: (product: ProductItem) => void;
}

type IndustryProfileId = 'finance' | 'retail' | 'gov' | 'manufacturing';

interface IndustryProfile {
  id: IndustryProfileId;
  name: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  challenge: string;
  recommendedIds: string[];
  architectureNote: string;
}

const INDUSTRY_PROFILES: IndustryProfile[] = [
  {
    id: 'finance',
    name: 'Tài chính - Ngân hàng (BFSI)',
    subtitle: 'Bảo mật Cấp độ 4, Định danh eKYC & Đám mây riêng cô lập',
    icon: Landmark,
    challenge: 'Yêu cầu khắt khe về bảo mật dữ liệu giao dịch, định danh khách hàng chống giả mạo sinh trắc học và giám sát tấn công APT 24/7.',
    recommendedIds: ['mobifone-vpc', 'mobifone-ekyc-ocr', 'mobifone-cyber-soc', 'mobifone-anti-ddos'],
    architectureNote: 'Mô hình Hybrid Cloud kết nối kênh truyền riêng MPLS về Core Banking + Giám sát SIEM/SOAR 24/7.'
  },
  {
    id: 'retail',
    name: 'Bán lẻ & Thương mại điện tử',
    subtitle: 'Hóa đơn POS tốc độ cao, Tổng đài AI đa kênh & Voice Brandname',
    icon: ShoppingBag,
    challenge: 'Xử lý hàng chục nghìn đơn hàng/phút giờ cao điểm, xuất hóa đơn điện tử từ máy tính tiền tức thì và chăm sóc khách hàng tự động.',
    recommendedIds: ['mobifone-smart-cloud', 'mobifone-einvoice', 'mobifone-ai-voice', 'mobifone-voice-brandname'],
    architectureNote: 'Kiến trúc Auto-Scaling Cloud kết hợp MobiFone CDN và đồng bộ trực tiếp dữ liệu hóa đơn lên Tổng cục Thuế.'
  },
  {
    id: 'gov',
    name: 'Cơ quan Nhà nước & Dịch vụ công (B2G)',
    subtitle: `Hạ tầng chuẩn ${FACTS.dataCenterStandardShort.valueVi}, Bóc băng họp AI & An toàn thông tin NCSC`,
    icon: Building2,
    challenge: 'Đảm bảo chủ quyền dữ liệu tại Việt Nam, tuân thủ Nghị định 85/2016/NĐ-CP và tự động hóa số hóa hồ sơ, biên bản họp hành chính.',
    recommendedIds: ['mobifone-smart-cloud', 'mobifone-tts-api', 'mobifone-cyber-soc', 'mobifone-edr'],
    architectureNote: 'Triển khai trên phân vùng Cloud Chính phủ số hoặc On-Premise Air-Gapped kết nối trục giám sát quốc gia NCSC.'
  },
  {
    id: 'manufacturing',
    name: 'Sản xuất, Logistics & Tập đoàn đa chi nhánh',
    subtitle: 'Hợp đồng điện tử B2B, Chữ ký số từ xa & Sao lưu phục hồi thảm họa',
    icon: Factory,
    challenge: 'Ký kết hàng nghìn hợp đồng nhà cung cấp/đại lý mỗi ngày, bảo vệ hệ thống ERP trước mã độc tống tiền Ransomware.',
    recommendedIds: ['mobifone-econtract', 'mobifone-smart-ca', 'mobifone-cloud-backup', 'mobifone-3c'],
    architectureNote: 'Tích hợp API hai chiều với SAP/Oracle ERP kèm cơ chế Immutable Backup đa vùng Bắc - Trung - Nam.'
  }
];

export const SolutionBuilder: React.FC<SolutionBuilderProps> = ({
  onRequestBundleQuote,
  onViewProductDetail
}) => {
  const { language, t } = useLanguage();
  const [activeIndustry, setActiveIndustry] = useState<IndustryProfileId>('finance');
  const currentProfile = INDUSTRY_PROFILES.find((p) => p.id === activeIndustry) || INDUSTRY_PROFILES[0];

  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(currentProfile.recommendedIds);

  const handleSelectIndustry = (profile: IndustryProfile) => {
    setActiveIndustry(profile.id);
    setSelectedProductIds(profile.recommendedIds);
  };

  const toggleProductInBundle = (productId: string) => {
    if (selectedProductIds.includes(productId)) {
      if (selectedProductIds.length > 1) {
        setSelectedProductIds(selectedProductIds.filter((id) => id !== productId));
      }
    } else {
      setSelectedProductIds([...selectedProductIds, productId]);
    }
  };

  const selectedProducts: ProductItem[] = PRODUCTS_DATA.filter((p) =>
    selectedProductIds.includes(p.id)
  );

  // Parse startingPrice string like "2.500.000" -> number 2500000
  const parseVNDString = (str: string): number => {
    const cleaned = str.replace(/\./g, '').replace(/,/g, '').trim();
    const num = parseInt(cleaned, 10);
    return isNaN(num) ? 0 : num;
  };

  const rawBundleMonthlyCost = selectedProducts.reduce(
    (sum, item) => sum + parseVNDString(item.startingPrice),
    0
  );

  // Bundle discount: 3+ items => 15% off, 4+ items => 20% off
  const bundleDiscountRate =
    selectedProducts.length >= 4 ? 0.2 : selectedProducts.length >= 3 ? 0.15 : 0.1;

  const finalBundleMonthlyCost = Math.round(rawBundleMonthlyCost * (1 - bundleDiscountRate));

  const formatVND = (amount: number) =>
    amount.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN') + (language === 'en' ? ' VND' : ' VNĐ');

  const handleApplyBundle = () => {
    const productNames = selectedProducts.map((p) => p.name).join(' + ');
    const priceText = import.meta.env.PROD
      ? t('Liên hệ để biết thêm', 'Contact us for details')
      : formatVND(finalBundleMonthlyCost) + t('/tháng', '/month');
    const summary =
      language === 'en'
        ? `[${currentProfile.name} Bundle]: ${productNames} (Bundle Discount -${bundleDiscountRate * 100}%, Est.: ${priceText})`
        : `[Kiến trúc Tổ hợp ${currentProfile.name}]: ${productNames} (Ưu đãi gói Combo -${bundleDiscountRate * 100}%, Tạm tính: ${priceText})`;
    onRequestBundleQuote(summary);
  };

  return (
    <section className="mb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0055A5]/10 text-[#0055A5] text-xs font-semibold mb-3">
            <Layers className="w-3.5 h-3.5" />
            <ShinyText text="Kiến trúc Giải pháp Tổ hợp theo Ngành (Solution Architecture Builder)" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
            <BlurText text="Thiết kế Gói Chuyển đổi số theo Đặc thù Doanh nghiệp" />
          </h2>
          <p className="text-sm text-[#6B6B6B] mt-2 max-w-2xl leading-relaxed">
            Chọn lĩnh vực hoạt động của tổ chức để hệ thống gợi ý mô hình kiến trúc tiêu chuẩn, hoặc tự tay bật/tắt từng sản phẩm trong hệ sinh thái 16 giải pháp để nhận ưu đãi gói Combo lên tới 20%.
          </p>
        </div>
      </div>

      {/* Industry Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-8">
        {INDUSTRY_PROFILES.map((profile) => {
          const IconComponent = profile.icon;
          const isActive = profile.id === activeIndustry;
          return (
            <SpotlightCard
              key={profile.id}
              onClick={() => handleSelectIndustry(profile)}
              className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                isActive
                  ? 'bg-[#111111] text-white border-[#111111] shadow-md'
                  : 'bg-white/80 hover:bg-white text-[#111111] border-[#E7E7E4]'
              }`}
            >
              <div className="flex items-center justify-between mb-3 relative z-10">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isActive ? 'bg-[#0055A5] text-white' : 'bg-[#F3F2EF] text-[#0055A5]'
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>
                {isActive && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
                    Đang chọn
                  </span>
                )}
              </div>
              <div className="relative z-10">
                <h3 className="text-sm font-bold leading-snug">{profile.name}</h3>
                <p
                  className={`text-xs mt-1 line-clamp-2 ${
                    isActive ? 'text-white/70' : 'text-[#6B6B6B]'
                  }`}
                >
                  {profile.subtitle}
                </p>
              </div>
            </SpotlightCard>
          );
        })}
      </div>

      {/* Builder Workspace: Left Interactive Matrix (7 Cols) + Right Architecture Blueprint Summary (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: 16 Products Interactive Toggle Matrix */}
        <div className="lg:col-span-7 bg-white/85 backdrop-blur-md border border-[#E7E7E4] rounded-3xl p-6 sm:p-8 shadow-2xs">
          <div className="mb-5 pb-4 border-b border-[#E7E7E4]">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0055A5]">
              {t('Bài toán trọng tâm', 'Core Challenge')} — {currentProfile.name}
            </span>
            <p className="text-xs sm:text-sm text-[#111111] mt-1 font-medium leading-relaxed">
              "{currentProfile.challenge}"
            </p>
          </div>

          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
              {t('Tùy chỉnh các thành phần trong gói', 'Customize bundle components')} ({selectedProducts.length}/16 {t('đã chọn', 'selected')}):
            </span>
            <button
              type="button"
              onClick={() => setSelectedProductIds(currentProfile.recommendedIds)}
              className="text-xs font-semibold text-[#0055A5] hover:underline"
            >
              Khôi phục đề xuất chuẩn
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
            {PRODUCTS_DATA.map((prod) => {
              const isChecked = selectedProductIds.includes(prod.id);
              const isRecommended = currentProfile.recommendedIds.includes(prod.id);

              return (
                <div
                  key={prod.id}
                  onClick={() => toggleProductInBundle(prod.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                    isChecked
                      ? 'border-[#0055A5] bg-[#0055A5]/5 shadow-2xs'
                      : 'border-[#E7E7E4] bg-[#F7F7F5]/70 hover:bg-white'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isChecked
                        ? 'bg-[#0055A5] text-white'
                        : 'bg-white border border-[#E7E7E4] text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-[#111111] truncate">
                        {prod.name}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {isRecommended && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-semibold">
                            Đề xuất
                          </span>
                        )}
                        {onViewProductDetail && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onViewProductDetail(prod);
                            }}
                            title="Xem trang chi tiết sản phẩm"
                            className="p-1 rounded-md hover:bg-[#0055A5]/15 text-[#0055A5] transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] text-[#6B6B6B] block truncate mt-0.5">
                      {prod.categoryName} • SLA {prod.sla}
                      {isTextUnverified(prod.sla) && <UnverifiedDot />}
                    </span>
                    <span className="text-xs font-mono font-semibold text-[#0055A5] block mt-1">
                      {t('Từ', 'From')} {prod.startingPrice}{t('đ', ' VND')}
                      {isTextUnverified(prod.startingPrice) && <UnverifiedDot />}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Architecture Blueprint & Bundle Quote Box */}
        <div className="lg:col-span-5 bg-[#111111] text-white rounded-3xl p-7 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#0055A5]/30 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-sky-400">
              Sơ đồ Tổ hợp Giải pháp
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>{t('Ưu đãi Combo', 'Bundle Discount')} -{Math.round(bundleDiscountRate * 100)}%</span>
            </span>
          </div>

          <h3 className="text-xl font-bold mt-2">{currentProfile.name}</h3>
          <p className="text-xs text-white/70 mt-1 leading-relaxed">
            {currentProfile.architectureNote}
          </p>

          {/* Selected Products Stack */}
          <div className="mt-5 space-y-2.5 border-y border-white/15 py-4 max-h-60 overflow-y-auto">
            {selectedProducts.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between bg-white/5 rounded-xl px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-[#0055A5] text-white font-mono text-[10px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="truncate">
                    <div className="font-semibold text-white truncate">{item.name}</div>
                    <div className="text-[10px] text-white/60 font-mono">{item.codeName}</div>
                  </div>
                </div>
                <span className="font-mono font-semibold text-sky-300 shrink-0 ml-2">
                  {item.startingPrice}{t('đ', ' VND')}
                  {isTextUnverified(item.startingPrice) && <UnverifiedDot />}
                </span>
              </div>
            ))}
          </div>

          {/* Bundle Pricing Calculation */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs text-white/60">
              <span>{t('Tổng đơn giá niêm yết', 'List Price Total')} ({selectedProducts.length} {t('giải pháp', 'solutions')}):</span>
              <span className="line-through font-mono">
                {import.meta.env.PROD ? t('Liên hệ', 'Contact us') : formatVND(rawBundleMonthlyCost)}
              </span>
            </div>

            <div className="flex items-baseline justify-between mt-2">
              <span className="text-xs uppercase tracking-wider text-white/80 font-semibold">
                Giá ưu đãi Tổ hợp / tháng:
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-emerald-400 font-mono">
                {import.meta.env.PROD ? (
                  t('Liên hệ để biết thêm', 'Contact us for details')
                ) : (
                  <>
                    <CountUp to={finalBundleMonthlyCost} separator="." suffix={t(' VNĐ', ' VND')} duration={0.7} />
                    <UnverifiedDot />
                  </>
                )}
              </span>
            </div>
            <p className="text-[11px] text-white/50 mt-1">
              * Đã áp dụng chiết khấu triển khai đồng bộ trên cùng hạ tầng MobiFone Data Center.
            </p>
          </div>

          <div className="mt-5 p-3.5 rounded-2xl bg-white/5 flex items-center gap-2.5 text-xs text-white/80">
            <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Hỗ trợ triển khai POC miễn phí 7 ngày và nghiệm thu trọn gói hợp đồng.</span>
          </div>

          <Magnet strength={0.25} className="w-full mt-6">
            <button
              type="button"
              onClick={handleApplyBundle}
              className="w-full py-3.5 px-6 bg-[#0055A5] hover:bg-[#0066CC] text-white rounded-full font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
            >
              <span>Đăng ký Tư vấn & Nhận Báo giá Tổ hợp này</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </Magnet>
        </div>

      </div>
    </section>
  );
};
