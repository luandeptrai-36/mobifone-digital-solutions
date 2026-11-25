import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  Building2,
  Target,
  ShieldCheck,
  Wallet,
  ChevronRight,
  Layers,
  Eye,
  Cpu
} from 'lucide-react';
import gsap from 'gsap';
import { ProductItem } from '../types';
import { PRODUCTS_DATA } from '../data/productsData';
import { FACTS, isTextUnverified } from '../data/facts';
import { UnverifiedDot } from './react-bits';
import { useLanguage, translateTextValue } from '../context/LanguageContext';

interface IntelligentSolutionFinderSidebarProps {
  onSelectProduct: (product: ProductItem) => void;
  onRequestConsultation: (productName?: string) => void;
}

interface WizardStep {
  id: 'scale' | 'goal' | 'deployment' | 'budget';
  question: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  options: {
    id: string;
    label: string;
    desc: string;
    badge?: string;
  }[];
}

const getWizardSteps = (language: 'vi' | 'en'): WizardStep[] => [
  {
    id: 'scale',
    question: '1. Quy mô & Mô hình Tổ chức của Quý vị?',
    subtitle: 'Giúp định hình năng lực chịu tải và cấp độ kiến trúc hạ tầng phù hợp nhất.',
    icon: Building2,
    options: [
      {
        id: 'sme',
        label: 'Doanh nghiệp Vừa & Nhỏ (SME / Startup)',
        desc: '10 – 100 nhân sự · Ưu tiên triển khai nhanh, tối ưu chi phí khởi tạo',
        badge: 'Fast-Track'
      },
      {
        id: 'corp',
        label: 'Tập đoàn & Doanh nghiệp Lớn (Enterprise)',
        desc: '100 – 2.000+ nhân sự · Cần tích hợp ERP/CRM, SLA 99.99% & mở rộng linh hoạt',
        badge: 'High-Scale'
      },
      {
        id: 'gov',
        label: 'Cơ quan Nhà nước & Tài chính Ngân hàng (B2G / BFSI)',
        desc: 'Yêu cầu tuân thủ Nghị định 85 Cấp độ 4, ISO 27001 và cô lập mạng riêng',
        badge: 'Strict Compliance'
      }
    ]
  },
  {
    id: 'goal',
    question: '2. Trọng tâm Chuyển đổi số ưu tiên nhất hiện nay?',
    subtitle: 'Chọn bài toán cốt lõi bạn muốn giải quyết ngay trong Quý này.',
    icon: Target,
    options: [
      {
        id: 'cloud',
        label: 'Hạ tầng Máy chủ Cloud, Lưu trữ S3 & Sao lưu DR',
        desc:
          language === 'en'
            ? `Replace physical servers and scale vCPU/NVMe instantly on ${FACTS.dataCenterStandard.valueEn}`
            : `Thay thế máy chủ vật lý, mở rộng vCPU/NVMe tức thì trên ${FACTS.dataCenterStandard.valueVi}`
      },
      {
        id: 'office',
        label: 'Số hóa Hợp đồng, Hóa đơn Thuế & Chữ ký số từ xa',
        desc: 'Ký kết không giấy tờ chuẩn CeCA Bộ Công Thương & kết nối trực tiếp Tổng cục Thuế'
      },
      {
        id: 'ai',
        label: 'Tự động hóa Tổng đài CSKH bằng AI Voicebot & eKYC',
        desc:
          language === 'en'
            ? `Virtual assistant executes 10,000 concurrent calls, cutting agent workload by ${FACTS.callCenterStaffSaving.valueEn}`
            : `Trợ lý ảo gọi tự động 10.000 cuộc/lúc, giảm ${FACTS.callCenterStaffSaving.valueVi} tải nhân sự trực tổng đài`
      },
      {
        id: 'security',
        label: 'Giám sát An ninh mạng SOC 24/7, Chống DDoS & Ransomware',
        desc: 'Bảo vệ cổng thông tin, máy trạm EDR và lọc sạch lưu lượng tấn công từ mạng lõi'
      }
    ]
  },
  {
    id: 'deployment',
    question: '3. Yêu cầu về Mô hình Triển khai & Bảo mật?',
    subtitle: 'Lựa chọn phương thức vận hành phù hợp với chính sách CNTT của đơn vị.',
    icon: ShieldCheck,
    options: [
      {
        id: 'saas',
        label: 'Cloud SaaS (Kích hoạt ngay trong 2 giờ)',
        desc: 'Vận hành hoàn toàn trên đám mây MobiFone, không cần đội ngũ IT bảo trì phần cứng'
      },
      {
        id: 'hybrid',
        label: 'Đám mây Lai (Hybrid Cloud / Kết nối MPLS riêng)',
        desc: 'Kết nối trực tiếp hạ tầng tại trụ sở doanh nghiệp với cụm VPC cô lập trên MobiFone'
      },
      {
        id: 'onprem',
        label: 'Đóng gói Riêng biệt & Bảo mật Cấp độ 4 (On-Premise / SOC)',
        desc: 'Đáp ứng tiêu chuẩn khắt khe nhất của Khối Cơ quan Nhà nước & Ngân hàng'
      }
    ]
  },
  {
    id: 'budget',
    question: '4. Ngân sách Dự kiến & Lộ trình Triển khai?',
    subtitle: 'Mọi gói đề xuất đều đi kèm 7 ngày dùng thử POC hoàn toàn miễn phí.',
    icon: Wallet,
    options: [
      {
        id: 'starter',
        label: 'Gói Tinh gọn (< 3.000.000 VNĐ / tháng)',
        desc: 'Tập trung vào 1–2 giải pháp mũi nhọn mang lại hiệu quả tức thì'
      },
      {
        id: 'growth',
        label: 'Gói Tăng trưởng (3.000.000 – 15.000.000 VNĐ / tháng)',
        desc: 'Tổ hợp đa giải pháp liên thông dữ liệu kèm cam kết SLA cao cấp'
      },
      {
        id: 'enterprise_vip',
        label: 'Gói Dự án Toàn diện / Đấu thầu B2B & B2G',
        desc: 'Thiết kế kiến trúc may đo riêng và đội ngũ kỹ sư MobiFone trực chiến 1:1'
      }
    ]
  }
];

export const IntelligentSolutionFinderSidebar: React.FC<IntelligentSolutionFinderSidebarProps> = ({
  onSelectProduct,
  onRequestConsultation
}) => {
  const { language, t } = useLanguage();
  const WIZARD_STEPS = getWizardSteps(language);
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);

  const drawerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const stepContentRef = useRef<HTMLDivElement>(null);

  // GSAP Drawer Open/Close Animation
  useEffect(() => {
    if (!drawerRef.current || !backdropRef.current) return;

    if (isOpen) {
      gsap.to(backdropRef.current, {
        autoAlpha: 1,
        duration: 0.3,
        ease: 'power2.out'
      });
      gsap.to(drawerRef.current, {
        x: '0%',
        duration: 0.45,
        ease: 'power3.out'
      });
    } else {
      gsap.to(backdropRef.current, {
        autoAlpha: 0,
        duration: 0.25,
        ease: 'power2.in'
      });
      gsap.to(drawerRef.current, {
        x: '100%',
        duration: 0.35,
        ease: 'power3.in'
      });
    }
  }, [isOpen]);

  // GSAP Step Transition Animation
  useEffect(() => {
    if (!isOpen || !stepContentRef.current) return;
    gsap.fromTo(
      stepContentRef.current,
      { opacity: 0, x: 18 },
      { opacity: 1, x: 0, duration: 0.32, ease: 'power2.out' }
    );
  }, [currentStep, showResults, isOpen]);

  const handleSelectOption = (stepId: string, optionId: string) => {
    const updated = { ...answers, [stepId]: optionId };
    setAnswers(updated);

    if (currentStep < WIZARD_STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentStep(0);
    setShowResults(false);
  };

  // Intelligent Recommendation Scoring Engine
  const getRecommendedProducts = (): { product: ProductItem; matchScore: number; reason: string }[] => {
    const goal = answers['goal'] || 'cloud';
    const scale = answers['scale'] || 'corp';
    const deployment = answers['deployment'] || 'saas';

    const scored = PRODUCTS_DATA.map((product) => {
      let score = 72;
      let reason =
        language === 'en'
          ? `Compliant with ${product.sla} SLA operational standard on MobiFone infrastructure.`
          : `Phù hợp với tiêu chuẩn vận hành SLA ${product.sla} trên hạ tầng MobiFone.`;

      // Primary Goal Match (+22 pts)
      if (product.category === goal) {
        score += 22;
        if (goal === 'cloud') {
          reason =
            language === 'en'
              ? `Directly meets server & storage modernization needs on ${FACTS.dataCenterStandardShort.valueEn}.`
              : `Đáp ứng trực tiếp nhu cầu hiện đại hóa hạ tầng máy chủ & lưu trữ ${FACTS.dataCenterStandardShort.valueVi}.`;
        } else if (goal === 'office') {
          reason = t(
            'Số hóa 100% quy trình ký kết hợp đồng, hóa đơn và chứng từ pháp lý.',
            '100% digitalization of contracts, e-invoices, and legal signing workflows.'
          );
        } else if (goal === 'ai') {
          reason = t(
            'Tự động hóa tương tác khách hàng đa kênh bằng AI tiếng Việt tự nhiên.',
            'Automate omnichannel customer interactions with natural conversational AI.'
          );
        } else if (goal === 'security') {
          reason = t(
            'Thiết lập lá chắn phòng vệ an toàn thông tin 24/7 từ mạng lõi MobiFone.',
            'Establish 24/7 cybersecurity defense shields right from MobiFone core backbone.'
          );
        }
      }

      // Scale & Compliance Match
      if (scale === 'gov' && (product.id === 'mobifone-vpc' || product.id === 'mobifone-cyber-soc' || product.id === 'mobifone-tts-api')) {
        score += 6;
        reason = t(
          'Đạt chuẩn bảo mật Cấp độ 4 & hỗ trợ mô hình cô lập dữ liệu cho Khối B2G / BFSI.',
          'Level-4 security certified & supports strict data isolation for B2G / BFSI sectors.'
        );
      }
      if (scale === 'sme' && product.isPopular) {
        score += 5;
      }
      if (scale === 'corp' && (product.isPopular || product.deploymentMode === 'Hybrid')) {
        score += 5;
      }

      // Deployment Match
      if (
        (deployment === 'saas' && product.deploymentMode === 'Cloud SaaS') ||
        (deployment === 'hybrid' && product.deploymentMode === 'Hybrid') ||
        (deployment === 'onprem' && (product.deploymentMode === 'On-Premise' || product.category === 'security'))
      ) {
        score += 4;
      }

      return {
        product,
        matchScore: Math.min(99, score),
        reason
      };
    });

    return scored.sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
  };

  const recommendations = showResults ? getRecommendedProducts() : [];
  const progressPercentage = showResults
    ? 100
    : Math.round(((currentStep + 1) / WIZARD_STEPS.length) * 100);

  return (
    <>
      {/* Floating Vertical Trigger Tab on Right Viewport Edge */}
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex items-center">
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Mở Trợ lý Chọn Giải pháp Thông minh"
          className="group bg-[#111111] hover:bg-[#0055A5] text-white pl-3.5 pr-3 py-4 rounded-l-2xl shadow-xl border border-r-0 border-white/15 flex flex-col items-center gap-2.5 transition-all duration-300 cursor-pointer hover:pr-4"
        >
          <div className="w-8 h-8 rounded-xl bg-[#0055A5] group-hover:bg-white text-white group-hover:text-[#0055A5] flex items-center justify-center transition-colors shadow-xs">
            <Cpu className="w-4 h-4" />
          </div>
          <span
            className="text-[11px] font-bold tracking-wider uppercase whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
          >
            Tư vấn Giải pháp AI
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </button>
      </div>

      {/* Backdrop Overlay */}
      <div
        ref={backdropRef}
        onClick={() => setIsOpen(false)}
        className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs invisible opacity-0"
      />

      {/* Slide-out Intelligent Finder Sidebar Drawer */}
      <aside
        ref={drawerRef}
        style={{ transform: 'translateX(100%)' }}
        className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md sm:max-w-lg bg-white shadow-2xl border-l border-[#E7E7E4] flex flex-col justify-between overflow-hidden"
      >
        {/* Top Drawer Header */}
        <div className="p-6 bg-gradient-to-r from-[#0B192C] via-[#0F294A] to-[#0055A5] text-white relative">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
                <Sparkles className="w-4 h-4 text-sky-300" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-sky-200 block">
                  MobiFone Solution Advisor
                </span>
                <h3 className="text-base sm:text-lg font-bold leading-snug">
                  Trợ lý Cấu hình Giải pháp Thông minh
                </h3>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="Đóng thanh trợ lý"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] text-sky-100/90 mb-1.5 font-medium">
              <span>
                {showResults
                  ? t('Hoàn tất phân tích kiến trúc đề xuất', 'Architecture recommendation completed')
                  : `${t('Bước', 'Step')} ${currentStep + 1} / ${WIZARD_STEPS.length}`}
              </span>
              <span className="font-mono font-bold text-emerald-300">{progressPercentage}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Interactive Wizard Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#F7F7F5]" ref={stepContentRef}>
          {!showResults ? (
            <div>
              {(() => {
                const step = WIZARD_STEPS[currentStep];
                const StepIcon = step.icon;
                const currentAnswer = answers[step.id];

                return (
                  <div className="space-y-5">
                    <div className="bg-white p-5 rounded-2xl border border-[#E7E7E4] shadow-2xs">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0055A5]/10 text-[#0055A5] text-xs font-bold mb-2">
                        <StepIcon className="w-3.5 h-3.5" />
                        <span>Khảo sát nhanh nhu cầu</span>
                      </div>
                      <h4 className="text-lg font-bold text-[#111111] leading-snug">
                        {step.question}
                      </h4>
                      <p className="text-xs text-[#6B6B6B] mt-1 leading-relaxed">
                        {step.subtitle}
                      </p>
                    </div>

                    <div className="space-y-3">
                      {step.options.map((opt) => {
                        const isSelected = currentAnswer === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(step.id, opt.id)}
                            className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 group ${
                              isSelected
                                ? 'bg-blue-50/90 border-[#0055A5] ring-2 ring-[#0055A5]/20 shadow-xs'
                                : 'bg-white border-[#E7E7E4] hover:border-[#0055A5]/50 hover:shadow-xs'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-bold text-[#111111] group-hover:text-[#0055A5] transition-colors">
                                  {opt.label}
                                </span>
                                {opt.badge && (
                                  <span className="px-2 py-0.5 rounded-md bg-[#F3F2EF] text-[10px] font-mono font-semibold text-[#0055A5]">
                                    {opt.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#6B6B6B] leading-relaxed">
                                {opt.desc}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#6B6B6B] group-hover:text-[#0055A5] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                          </button>
                        );
                      })}
                    </div>

                    {/* Step Back Control */}
                    {currentStep > 0 && (
                      <button
                        type="button"
                        onClick={() => setCurrentStep((prev) => prev - 1)}
                        className="text-xs font-semibold text-[#6B6B6B] hover:text-[#111111] transition-colors cursor-pointer"
                      >
                        ← Quay lại câu hỏi trước
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Personalized Architecture Banner */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-[#111111]">
                    Tổ hợp 3 Giải pháp MobiFone tối ưu nhất cho đơn vị
                  </h4>
                  <p className="text-xs text-[#6B6B6B] mt-0.5 leading-relaxed">
                    Được hệ thống chấm điểm tương thích dựa trên quy mô, mô hình bảo mật và mục tiêu chuyển đổi số bạn đã chọn.
                  </p>
                </div>
              </div>

              {/* Recommended Product Cards */}
              <div className="space-y-3.5">
                {recommendations.map(({ product, matchScore, reason }, index) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl p-4 border border-[#E7E7E4] hover:border-[#0055A5] shadow-2xs transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0055A5]/10 text-[#0055A5]">
                        {t('Đề xuất', 'Match')} #{index + 1} · {language === 'en' ? translateTextValue(product.categoryName) : product.categoryName}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-100 text-emerald-800">
                        {t('Độ phù hợp:', 'Match score:')} {matchScore}%
                      </span>
                    </div>

                    <h5 className="text-base font-bold text-[#111111]">{product.name}</h5>
                    <p className="text-xs font-medium text-[#0055A5] mt-0.5">{product.tagline}</p>

                    <div className="mt-2.5 p-2.5 rounded-xl bg-[#F7F7F5] text-xs text-[#4B5563] leading-relaxed">
                      <strong className="text-[#111111]">Lý do đề xuất: </strong>
                      {reason}
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#E7E7E4] flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-[#6B6B6B] block">Chi phí tham chiếu</span>
                        <span className="text-xs font-bold text-[#111111]">
                          {t('Từ', 'From')} {product.startingPrice} {language === 'en' ? translateTextValue(product.pricingUnit) : product.pricingUnit}
                          {isTextUnverified(product.startingPrice) && <UnverifiedDot />}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setIsOpen(false);
                            onSelectProduct(product);
                          }}
                          className="px-3 py-1.5 rounded-full bg-[#F3F2EF] hover:bg-[#E7E7E4] text-[#111111] text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3 text-[#0055A5]" />
                          <span>Chi tiết</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsOpen(false);
                            onRequestConsultation(product.name);
                          }}
                          className="px-3 py-1.5 rounded-full bg-[#0055A5] hover:bg-[#004182] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Dùng thử 7 ngày
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Drawer Footer */}
        <div className="p-4 bg-white border-t border-[#E7E7E4] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-full text-xs font-semibold text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F3F2EF] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại khảo sát</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const bundleNames = recommendations.map((r) => r.product.name).join(', ');
              setIsOpen(false);
              onRequestConsultation(bundleNames || undefined);
            }}
            className="px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#222222] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>Đăng ký Tư vấn Tổ hợp này</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>
    </>
  );
};
