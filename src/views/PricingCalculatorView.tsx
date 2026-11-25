import React, { useState } from 'react';
import { Server, FileSignature, Bot, Shield, ArrowRight, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import { ScrollReveal } from '../components/ScrollReveal';
import { BlurText, ShinyText, CountUp, Magnet, FactValue, UnverifiedDot } from '../components/react-bits';
import { FACTS } from '../data/facts';
import { useLanguage, translateTextValue } from '../context/LanguageContext';
import { usePublishedProducts } from '../hooks/usePublishedProducts';
import { PRICE_TYPE_LABELS, sanitizeText } from '../services/api';

interface PricingCalculatorViewProps {
  onRequestQuoteWithSummary: (summaryNote: string) => void;
}

export const PricingCalculatorView: React.FC<PricingCalculatorViewProps> = ({
  onRequestQuoteWithSummary
}) => {
  const { language, t } = useLanguage();
  const { products: publishedProducts } = usePublishedProducts();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');

  // 1. Cloud Infrastructure parameters
  const [cloudVcpu, setCloudVcpu] = useState<number>(8);
  const [cloudStorageTB, setCloudStorageTB] = useState<number>(2);

  // 2. Digital Office & e-Contract parameters
  const [eContractDocsPerYear, setEContractDocsPerYear] = useState<number>(500);

  // 3. AI Voicebot & Contact Center parameters
  const [aiMinutesPerMonth, setAiMinutesPerMonth] = useState<number>(3000);

  // 4. Cybersecurity SOC Tier
  const [socPackage, setSocPackage] = useState<'none' | 'standard' | 'enterprise'>('standard');

  // Resolve unit rates dynamically from published catalog products in api.ts
  const smartCloudProd = publishedProducts.find((p) => p.id === 'mobifone-smart-cloud');
  const backupProd = publishedProducts.find((p) => p.id === 'mobifone-cloud-backup');
  const econtractProd = publishedProducts.find((p) => p.id === 'mobifone-econtract');
  const socProd = publishedProducts.find((p) => p.id === 'mobifone-cyber-soc');

  const vcpuUnitPrice = smartCloudProd?.priceType !== 'contact' && typeof smartCloudProd?.priceAmount === 'number'
    ? smartCloudProd.priceAmount
    : 260000;
  const storageUnitPrice = backupProd?.priceType !== 'contact' && typeof backupProd?.priceAmount === 'number'
    ? backupProd.priceAmount
    : 450000;
  const socStandardPrice = socProd?.priceType !== 'contact' && typeof socProd?.priceAmount === 'number'
    ? socProd.priceAmount
    : 8500000;
  const eContractPackUnit = econtractProd?.priceType !== 'contact' && typeof econtractProd?.priceAmount === 'number'
    ? Math.round(econtractProd.priceAmount / 100)
    : 3200;

  // Pricing formula calculations (in VND per month)
  const cloudMonthlyCost = (cloudVcpu * vcpuUnitPrice) + (cloudStorageTB * storageUnitPrice);
  const officeMonthlyCost = Math.round((eContractDocsPerYear * eContractPackUnit) / 12);
  const aiMonthlyCost = aiMinutesPerMonth * 850;
  const socMonthlyCost = socPackage === 'none' ? 0 : socPackage === 'standard' ? socStandardPrice : Math.round(socStandardPrice * 2.15);

  const rawMonthlyTotal = cloudMonthlyCost + officeMonthlyCost + aiMonthlyCost + socMonthlyCost;
  const discountFactor = billingCycle === 'annual' ? 0.85 : 1; // 15% discount for annual commitment
  const finalMonthlyTotal = Math.round(rawMonthlyTotal * discountFactor);
  const annualSavings = billingCycle === 'annual' ? Math.round(rawMonthlyTotal * 0.15 * 12) : 0;

  const formatVND = (amount: number) => {
    return amount.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN') + t(' VNĐ', ' VND');
  };

  const renderComputedPrice = (amount: number) => {
    if (import.meta.env.PROD) {
      return t('Liên hệ để biết thêm', 'Contact us for details');
    }
    return (
      <>
        {formatVND(amount)}
        <UnverifiedDot />
      </>
    );
  };

  const handleExportQuote = () => {
    const summary =
      language === 'en'
        ? `Estimated Configuration: Cloud (${cloudVcpu} vCPU, ${cloudStorageTB}TB NVMe) + e-Contract (${eContractDocsPerYear} docs/yr) + AI Voice (${aiMinutesPerMonth} mins/mo) + SOC (${socPackage.toUpperCase()}). Billing Cycle: ${billingCycle === 'annual' ? 'Annual (-15%)' : 'Monthly'}. Est. Total: ${import.meta.env.PROD ? 'Contact us for details' : formatVND(finalMonthlyTotal) + '/month'}.`
        : `Dự toán cấu hình: Cloud (${cloudVcpu} vCPU, ${cloudStorageTB}TB NVMe) + e-Contract (${eContractDocsPerYear} HĐ/năm) + AI Voice (${aiMinutesPerMonth} phút/tháng) + SOC (${socPackage.toUpperCase()}). Chu kỳ: ${billingCycle === 'annual' ? 'Hàng năm (-15%)' : 'Hàng tháng'}. Tổng dự kiến: ${import.meta.env.PROD ? 'Liên hệ để biết thêm' : formatVND(finalMonthlyTotal) + '/tháng'}.`;
    onRequestQuoteWithSummary(summary);
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 md:px-8 pt-32 pb-28">
      
      {/* Header */}
      <ScrollReveal delay={0.05} distance={15}>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0055A5]">
              <ShinyText text="Công cụ ước tính ngân sách chuyển đổi số" />
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111111] mt-2">
              <BlurText text="Bảng giá & Dự toán cấu hình" />
            </h1>
            <p className="text-sm sm:text-base text-[#6B6B6B] mt-3 max-w-2xl leading-relaxed">
              Tùy chỉnh tài nguyên máy chủ đám mây, sản lượng hợp đồng điện tử, lưu lượng AI Voice và gói giám sát SOC 24/7 theo đúng quy mô thực tế của tổ chức.
            </p>
          </div>

          {/* Billing Cycle Toggle */}
          <div className="inline-flex items-center p-1.5 bg-white border border-[#E7E7E4] rounded-full shadow-2xs self-start">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#6B6B6B] hover:text-[#111111]'
              }`}
            >
              Thanh toán Hàng tháng
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                billingCycle === 'annual'
                  ? 'bg-[#0055A5] text-white'
                  : 'text-[#6B6B6B] hover:text-[#111111]'
              }`}
            >
              <span>Hợp đồng Năm</span>
              <span className="px-2 py-0.5 bg-emerald-400/20 text-emerald-200 rounded-full text-[10px]">
                Tiết kiệm 15%
              </span>
            </button>
          </div>
        </div>
      </ScrollReveal>

      {/* Main Layout: Config Sliders (7 Cols) + Sticky Quote Summary (5 Cols) */}
      <ScrollReveal delay={0.14} distance={20}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Sliders & Selectors */}
          <div className="lg:col-span-7 flex flex-col gap-6">
          
            {/* Module 1: Cloud Infrastructure */}
            <div className="bg-white/85 backdrop-blur-md border border-[#E7E7E4] rounded-3xl p-6 sm:p-8 shadow-2xs">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#0055A5]/10 text-[#0055A5] flex items-center justify-center">
                    <Server className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111111]">1. Hạ tầng MobiFone Smart Cloud</h3>
                    <p className="text-xs text-[#6B6B6B]">
                      {language === 'en' ? FACTS.dataCenterStandard.valueEn : FACTS.dataCenterStandard.valueVi} & {t('Lưu trữ Sao lưu tự động', 'Automated Backup Storage')}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-mono font-bold text-[#0055A5]">
                  {renderComputedPrice(cloudMonthlyCost)}/{t('tháng', 'month')}
                </span>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-xs sm:text-sm mb-2">
                    <span className="font-medium text-[#111111]">Năng lực tính toán (vCPU & RAM tương ứng)</span>
                    <span className="font-mono font-bold text-[#0055A5]">{cloudVcpu} vCPU / {cloudVcpu * 2} GB RAM</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={64}
                    step={2}
                    value={cloudVcpu}
                    onChange={(e) => setCloudVcpu(Number(e.target.value))}
                    className="w-full accent-[#0055A5] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#6B6B6B] mt-1">
                    <span>0 vCPU</span>
                    <span>16 vCPU (Doanh nghiệp vừa)</span>
                    <span>64 vCPU (Tập đoàn)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs sm:text-sm mb-2">
                    <span className="font-medium text-[#111111]">Dung lượng lưu trữ SSD NVMe & Cloud Backup</span>
                    <span className="font-mono font-bold text-[#0055A5]">{cloudStorageTB} TB Enterprise SSD</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={cloudStorageTB}
                    onChange={(e) => setCloudStorageTB(Number(e.target.value))}
                    className="w-full accent-[#0055A5] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#6B6B6B] mt-1">
                    <span>0 TB</span>
                    <span>5 TB</span>
                    <span>20 TB</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Module 2: Digital Office & e-Contract */}
            <div className="bg-white/85 backdrop-blur-md border border-[#E7E7E4] rounded-3xl p-6 sm:p-8 shadow-2xs">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center">
                    <FileSignature className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111111]">2. Hợp đồng điện tử e-Contract & Smart CA</h3>
                    <p className="text-xs text-[#6B6B6B]">Đã bao gồm chứng thực dấu thời gian CeCA Bộ Công Thương</p>
                  </div>
                </div>
                <span className="text-sm font-mono font-bold text-emerald-700">
                  {renderComputedPrice(officeMonthlyCost)}/{t('tháng', 'month')}
                </span>
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-2">
                  <span className="font-medium text-[#111111]">Số lượng hợp đồng & văn bản ký số / năm</span>
                  <span className="font-mono font-bold text-emerald-700">{eContractDocsPerYear.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN')} {t('văn bản / năm', 'docs / year')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10000}
                  step={250}
                  value={eContractDocsPerYear}
                  onChange={(e) => setEContractDocsPerYear(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#6B6B6B] mt-1">
                  <span>0 văn bản</span>
                  <span>2.500 văn bản/năm</span>
                  <span>10.000 văn bản/năm</span>
                </div>
              </div>
            </div>

            {/* Module 3: AI Voicebot & Contact Center */}
            <div className="bg-white/85 backdrop-blur-md border border-[#E7E7E4] rounded-3xl p-6 sm:p-8 shadow-2xs">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111111]">3. Trợ lý ảo AI Voicebot & Tổng đài 3C</h3>
                    <p className="text-xs text-[#6B6B6B]">Tự động hóa CSKH, nhắc lịch, khảo sát bằng giọng nói AI 3 miền</p>
                  </div>
                </div>
                <span className="text-sm font-mono font-bold text-amber-700">
                  {renderComputedPrice(aiMonthlyCost)}/{t('tháng', 'month')}
                </span>
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-2">
                  <span className="font-medium text-[#111111]">Lưu lượng phút gọi AI tự động / tháng</span>
                  <span className="font-mono font-bold text-amber-700">{aiMinutesPerMonth.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN')} {t('phút / tháng', 'mins / month')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20000}
                  step={500}
                  value={aiMinutesPerMonth}
                  onChange={(e) => setAiMinutesPerMonth(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#6B6B6B] mt-1">
                  <span>0 phút</span>
                  <span>5.000 phút/tháng</span>
                  <span>20.000 phút/tháng</span>
                </div>
              </div>
            </div>

            {/* Module 4: Cybersecurity SOC */}
            <div className="bg-white/85 backdrop-blur-md border border-[#E7E7E4] rounded-3xl p-6 sm:p-8 shadow-2xs">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#ED1B24]/10 text-[#ED1B24] flex items-center justify-center">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111111]">4. Giám sát An toàn thông tin SOC 24/7 & Anti-DDoS</h3>
                    <p className="text-xs text-[#6B6B6B]">
                      {t('Bảo vệ toàn diện theo chuẩn', 'Comprehensive protection under')} <FactValue factKey="securityCert" /> {t('& Nghị định 85/2016/NĐ-CP', '& Decree 85/2016/ND-CP')}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-mono font-bold text-[#ED1B24]">
                  {renderComputedPrice(socMonthlyCost)}/{t('tháng', 'month')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'none', title: 'Chưa kích hoạt', desc: 'Bảo mật tường lửa cơ bản mặc định', price: t('0 VNĐ', '0 VND'), verified: true },
                  { id: 'standard', title: 'SOC Standard 24/7', desc: 'Giám sát SIEM, WAF & Cảnh báo sự cố 24/7', price: language === 'en' ? `${FACTS.pricingSoc.valueEn} VND` : `${FACTS.pricingSoc.valueVi}đ`, verified: false },
                  { id: 'enterprise', title: 'SOC Enterprise + CleanPipe', desc: 'Bao gồm Anti-DDoS 500Gbps & Pentest định kỳ', price: language === 'en' ? `${FACTS.pricingSocEnterprise.valueEn} VND` : `${FACTS.pricingSocEnterprise.valueVi}đ`, verified: false }
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSocPackage(tier.id as 'none' | 'standard' | 'enterprise')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      socPackage === tier.id
                        ? 'border-[#0055A5] bg-[#0055A5]/5 shadow-xs'
                        : 'border-[#E7E7E4] bg-[#F7F7F5] hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-[#111111]">{tier.title}</div>
                      <p className="text-[11px] text-[#6B6B6B] mt-1 leading-relaxed">{tier.desc}</p>
                    </div>
                    <div className="text-xs font-mono font-bold text-[#0055A5] mt-3">
                      {!tier.verified && import.meta.env.PROD ? (
                        t('Liên hệ để biết thêm', 'Contact us for details')
                      ) : (
                        <>
                          {tier.price}
                          {!tier.verified && <UnverifiedDot />}
                        </>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Sticky Cost Summary Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-[#111111] text-white rounded-3xl p-8 shadow-xl relative overflow-hidden">
              <div className="absolute -top-20 -right-20 w-56 h-56 bg-[#0055A5]/30 rounded-full blur-3xl pointer-events-none" />

              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Bảng tổng hợp dự toán chi phí
              </span>
              <h3 className="text-2xl font-bold tracking-tight mt-1">
                Gói Giải pháp Doanh nghiệp
              </h3>

              {/* Free Trial Highlight Banner */}
              <div className="mt-4 p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span className="text-xs font-semibold text-emerald-200">
                    7 Ngày Đầu Trải Nghiệm POC:
                  </span>
                </div>
                <span className="text-xs font-extrabold text-emerald-300 uppercase tracking-wider">
                  0 VNĐ (Miễn phí)
                </span>
              </div>

              <div className="mt-6 space-y-3.5 border-y border-white/15 py-5 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-white/70">
                    {language === 'en'
                      ? `1. MobiFone Smart Cloud (${cloudVcpu} vCPU, ${cloudStorageTB}TB)`
                      : `1. MobiFone Smart Cloud (${cloudVcpu} vCPU, ${cloudStorageTB}TB)`}
                  </span>
                  <span className="font-mono font-semibold">{renderComputedPrice(cloudMonthlyCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">
                    {language === 'en'
                      ? `2. e-Contract Signing (${eContractDocsPerYear} docs/year)`
                      : `2. Hợp đồng số e-Contract (${eContractDocsPerYear} văn bản/năm)`}
                  </span>
                  <span className="font-mono font-semibold">{renderComputedPrice(officeMonthlyCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">
                    {language === 'en'
                      ? `3. AI Voicebot Assistant (${aiMinutesPerMonth} mins/month)`
                      : `3. Trợ lý AI Voicebot (${aiMinutesPerMonth} phút/tháng)`}
                  </span>
                  <span className="font-mono font-semibold">{renderComputedPrice(aiMonthlyCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">
                    {language === 'en'
                      ? `4. 24/7 SOC Monitoring (${socPackage.toUpperCase()})`
                      : `4. Giám sát ATTT SOC 24/7 (${socPackage.toUpperCase()})`}
                  </span>
                  <span className="font-mono font-semibold">{renderComputedPrice(socMonthlyCost)}</span>
                </div>
              </div>

              {/* Total Block */}
              <div className="mt-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-wider text-white/70">
                    Chi phí ước tính sau thời gian dùng thử:
                  </span>
                  <span className="text-3xl font-bold text-white font-mono">
                    {import.meta.env.PROD ? (
                      t('Liên hệ để biết thêm', 'Contact us for details')
                    ) : (
                      <>
                        <CountUp to={finalMonthlyTotal} separator="." suffix={t(' VNĐ', ' VND')} duration={0.8} />
                        <UnverifiedDot />
                      </>
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-white/60">Chưa bao gồm thuế GTGT (VAT)</span>
                  {billingCycle === 'annual' && (
                    <span className="text-emerald-400 font-semibold">
                      {t('Tiết kiệm', 'Save')} {renderComputedPrice(annualSavings)} / {t('năm', 'year')}
                    </span>
                  )}
                </div>
              </div>

              {/* Benefits checklist */}
              <div className="mt-6 bg-white/5 rounded-2xl p-4 space-y-2 text-xs text-white/85">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Miễn phí khởi tạo và chuyển đổi dữ liệu lên MobiFone Cloud</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    {t('Cam kết SLA', 'SLA Commitment')} <FactValue factKey="uptimeSla" /> {t('kèm hợp đồng pháp lý', 'with legal contract')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Kỹ sư giải pháp MobiFone hỗ trợ trực tiếp 24/7/365</span>
                </div>
              </div>

              <Magnet strength={0.25} className="w-full mt-6">
                <button
                  onClick={handleExportQuote}
                  className="w-full py-3.5 px-6 bg-[#0055A5] hover:bg-[#0066CC] text-white rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg animate-pulse-subtle cursor-pointer"
                >
                  <span>Nhận Báo giá Chính thức & Dùng thử POC</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Magnet>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-white/60">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Cần báo giá đấu thầu dự án riêng? Liên hệ Hotline 0936 110 116</span>
              </div>
            </div>
          </div>

        </div>
      </ScrollReveal>

      {/* Live Published Product Catalog Pricing Reference */}
      {publishedProducts.length > 0 && (
        <ScrollReveal delay={0.18} distance={20}>
          <section className="mt-14 bg-white/85 backdrop-blur-md border border-[#E7E7E4] rounded-3xl p-6 sm:p-8 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b border-[#E7E7E4]">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0055A5]">
                  {t('Bảng giá công bố chính thức', 'Published Catalog Pricing')}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                  {t('Đơn giá theo danh mục sản phẩm đang hiển thị', 'Reference Prices from Published Products')}
                </h2>
              </div>
              <span className="text-xs font-mono font-semibold text-[#0B5CD5] bg-[#0B5CD5]/10 px-3 py-1 rounded-full self-start sm:self-auto">
                {publishedProducts.length} {t('sản phẩm', 'products')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {publishedProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="p-4 rounded-2xl bg-[#F7F7F5] border border-[#E7E7E4]/80 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#0055A5]/10 text-[#0055A5]">
                        {sanitizeText(language === 'en' ? translateTextValue(prod.categoryName) : prod.categoryName)}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white border border-[#E7E7E4] text-[#0A1F44]">
                        {PRICE_TYPE_LABELS[prod.priceType]}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#111111]">
                      {sanitizeText(language === 'en' && prod.nameEn ? prod.nameEn : prod.name)}
                    </h3>
                    {prod.priceNote && (
                      <p className="text-[11px] text-[#6B6B6B] mt-0.5">
                        {sanitizeText(prod.priceNote)}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#E7E7E4] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-[#0055A5] font-mono tabular-nums">
                        {prod.priceType === 'contact'
                          ? t('Liên hệ báo giá', 'Contact for Quote')
                          : `${sanitizeText(prod.startingPrice)} ${sanitizeText(
                              language === 'en' ? translateTextValue(prod.pricingUnit) : prod.pricingUnit
                            )}`}
                      </span>
                      {prod.priceSource && prod.priceType !== 'contact' && (
                        <p className="text-[10px] text-[#6B6B6B]">
                          {t('Nguồn:', 'Source:')} {sanitizeText(prod.priceSource)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRequestQuoteWithSummary(prod.name)}
                      className="px-3 py-1.5 rounded-full bg-[#111111] hover:bg-[#0055A5] text-white text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      {t('Đăng ký', 'Select')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>
      )}
    </div>
  );
};
