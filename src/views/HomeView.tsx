import React, { useState, useRef } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Check,
  CheckCircle2,
  ShieldCheck,
  Volume2,
  Cpu,
  FileCheck2,
  ShieldAlert,
  Server,
  Calculator,
  Sparkles,
  Play,
  Pause
} from 'lucide-react';
import { ViewMode, ProductCategory, ProductItem } from '../types';
import { FACTS, isTextUnverified } from '../data/facts';
import { useLanguage } from '../context/LanguageContext';
import { usePublishedProducts } from '../hooks/usePublishedProducts';
import { ProductCard } from '../components/ProductCard';
import { ScrollReveal } from '../components/ScrollReveal';
import { SolutionBuilder } from '../components/SolutionBuilder';
import {
  SplitText,
  BlurText,
  ShinyText,
  SpotlightCard,
  TiltedCard,
  Magnet,
  FactValue,
  UnverifiedDot,
  useBatchScrollReveal
} from '../components/react-bits';
import {
  CloudVectorIcon,
  AIVectorIcon,
  OfficeVectorIcon,
  SecurityVectorIcon
} from '../components/home/CategoryIcons';
import {
  SolutionViewportCanvas,
  CategoryFloatingIconsBackdrop,
  SolutionSceneType
} from '../components/home/SolutionScenes3D';

interface HomeViewProps {
  onNavigate: (view: ViewMode) => void;
  onSelectCategory: (cat: ProductCategory) => void;
  onOpenConsultation: (productName?: string) => void;
  onViewProductDetail?: (product: ProductItem) => void;
}

const PARTNER_LOGOS = [
  'EVN Quốc Gia',
  'BIDV',
  'Vietcombank',
  'Petrolimex',
  'Bộ Y Tế',
  'Tập đoàn Hòa Phát',
  'Vinamilk',
  'Vietnam Airlines',
  'Viettel IDC',
  'VNPT'
];

const AI_VOICES = [
  {
    id: 'female',
    labelVi: 'Nữ',
    labelEn: 'Female',
    sampleVi: 'Xin chào Quý khách, hệ thống MobiFone AI Voicebot đã sẵn sàng hỗ trợ.',
    sampleEn: 'Hello, MobiFone AI Voicebot is ready to assist you today.'
  },
  {
    id: 'male',
    labelVi: 'Nam',
    labelEn: 'Male',
    sampleVi: 'Cảm ơn Quý doanh nghiệp đã liên hệ tổng đài giải pháp số MobiFone.',
    sampleEn: 'Thank you for contacting the MobiFone Digital Solutions support center.'
  }
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onSelectCategory,
  onOpenConsultation,
  onViewProductDetail
}) => {
  const { language, t } = useLanguage();
  const { products, newProducts } = usePublishedProducts();
  const categoriesGridRef = useRef<HTMLDivElement>(null);

  const [activeStageTab, setActiveStageTab] = useState<'cloud' | 'ai' | 'office' | 'security'>('cloud');
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('female');
  const [isPlayingVoice, setIsPlayingVoice] = useState<boolean>(true);

  useBatchScrollReveal(categoriesGridRef, '.rb-batch-card', []);

  const findProduct = (id: string): ProductItem | undefined =>
    products.find((p) => p.id === id);

  const openProductOrCategory = (productId: string, fallbackCategory: ProductCategory) => {
    const prod = findProduct(productId);
    if (prod && onViewProductDetail) {
      onViewProductDetail(prod);
    } else {
      onSelectCategory(fallbackCategory);
    }
  };

  const featuredNewProducts = newProducts.slice(0, 3);
  const totalPublishedCount = products.length;
  const getCategoryCount = (cat: ProductCategory) =>
    products.filter((p) => p.category === cat).length;

  const activeVoice = AI_VOICES.find((v) => v.id === selectedVoiceId) || AI_VOICES[0];

  const categories: {
    id: 'cloud' | 'ai' | 'office' | 'security';
    code: string;
    name: string;
    desc: string;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'cloud',
      code: t('01 / HẠ TẦNG ĐÁM MÂY', '01 / CLOUD INFRASTRUCTURE'),
      name: t('Điện toán Đám mây', 'Cloud Computing'),
      desc: t(
        'MobiFone Smart Cloud, MobiFone Virtual Private Cloud, MobiFone Backup & DR và MobiFone Object Storage S3.',
        'MobiFone Smart Cloud, MobiFone Virtual Private Cloud, MobiFone Backup & DR, and MobiFone Object Storage S3.'
      ),
      Icon: CloudVectorIcon
    },
    {
      id: 'ai',
      code: t('02 / TRÍ TUỆ NHÂN TẠO', '02 / ARTIFICIAL INTELLIGENCE'),
      name: t('AI & Trợ lý thông minh', 'AI & Smart Assistants'),
      desc: t(
        'MobiFone AI Voicebot, MobiFone 3C Contact Center, MobiFone Speech Platform và MobiFone eKYC & AI OCR.',
        'MobiFone AI Voicebot, MobiFone 3C Contact Center, MobiFone Speech Platform, and MobiFone eKYC & AI OCR.'
      ),
      Icon: AIVectorIcon
    },
    {
      id: 'office',
      code: t('03 / VĂN PHÒNG SỐ', '03 / DIGITAL WORKSPACE'),
      name: t('Văn phòng số & Ký số', 'Digital Office & e-Signing'),
      desc: t(
        'MobiFone e-Contract, MobiFone e-Invoice, MobiFone Smart CA và MobiFone Voice Brandname.',
        'MobiFone e-Contract, MobiFone e-Invoice, MobiFone Smart CA, and MobiFone Voice Brandname.'
      ),
      Icon: OfficeVectorIcon
    },
    {
      id: 'security',
      code: t('04 / AN TOÀN THÔNG TIN', '04 / CYBERSECURITY'),
      name: t('An ninh mạng & SOC', 'Cybersecurity & SOC'),
      desc: t(
        'MobiFone SOC 24/7, MobiFone Anti-DDoS CleanPipe, MobiFone Cloud WAF và MobiFone Endpoint Security (EDR).',
        'MobiFone SOC 24/7, MobiFone Anti-DDoS CleanPipe, MobiFone Cloud WAF, and MobiFone Endpoint Security (EDR).'
      ),
      Icon: SecurityVectorIcon
    }
  ];

  const pillars: {
    tag: string;
    title: string;
    subtitle: string;
    desc: string;
    sceneType: SolutionSceneType;
    productId: string;
    category: ProductCategory;
    ctaLabel: string;
    reversed: boolean;
    highlights: React.ReactNode[];
  }[] = [
    {
      tag: t('Trụ cột 01', 'Pillar 01'),
      title: 'MobiFone Smart Cloud',
      subtitle: t('Hạ tầng máy chủ ảo trên nền OpenStack', 'OpenStack Virtual Server Infrastructure'),
      desc: t(
        `Khởi tạo máy chủ ảo trong 30 giây trên ${FACTS.dataCenterStandard.valueVi}, kết nối trực tiếp mạng lõi cáp quang nội địa và lưu trữ NVMe tốc độ cao.`,
        `Provision virtual servers in 30 seconds on ${FACTS.dataCenterStandard.valueEn}, backed by direct domestic fiber backbone and high-speed NVMe storage.`
      ),
      sceneType: 'cloud',
      productId: 'mobifone-smart-cloud',
      category: 'cloud',
      ctaLabel: t('Xem chi tiết kỹ thuật', 'View Technical Details'),
      reversed: false,
      highlights: [
        <span key="c1" className="flex items-center justify-between w-full">
          <span className="font-mono text-xs font-semibold text-[#0A1F44]">BLADE-NVME-01</span>
          <span className="text-xs font-mono font-bold text-[#0B5CD5]"><FactValue factKey="storageIops" /></span>
        </span>,
        <span key="c2" className="flex items-center justify-between w-full">
          <span className="font-mono text-xs font-semibold text-[#0A1F44]">BACKBONE-CORE</span>
          <span className="text-xs font-mono font-bold text-[#0B5CD5]"><FactValue factKey="backboneBandwidth" /></span>
        </span>,
        <span key="c3" className="flex items-center justify-between w-full">
          <span className="font-mono text-xs font-semibold text-[#0A1F44]">SLA UPTIME</span>
          <span className="text-xs font-mono font-bold text-emerald-700"><FactValue factKey="uptimeSla" /></span>
        </span>
      ]
    },
    {
      tag: t('Trụ cột 02', 'Pillar 02'),
      title: 'MobiFone AI Voicebot',
      subtitle: t('Giọng đọc AI Tiếng Việt tự nhiên & Trợ lý ảo', 'Natural Vietnamese AI Voice & Virtual Assistant'),
      desc: t(
        'Tự động hóa cuộc gọi CSKH, nhắc lịch thanh toán và xác nhận đơn hàng với mô hình xử lý ngôn ngữ tự nhiên thuần Việt 3 miền Bắc - Trung - Nam.',
        'Automate customer care calls, payment reminders, and order confirmations with proprietary Northern, Central, and Southern Vietnamese NLP models.'
      ),
      sceneType: 'ai',
      productId: 'mobifone-ai-voice',
      category: 'ai',
      ctaLabel: t('Xem chi tiết', 'View Details'),
      reversed: true,
      highlights: [
        <span key="a1" className="flex items-center justify-between w-full">
          <span className="text-xs font-semibold text-[#0A1F44]">{t('Độ chính xác nhận dạng (STT)', 'Vietnamese STT Accuracy')}</span>
          <span className="text-xs font-mono font-bold text-[#0B5CD5]"><FactValue factKey="sttAccuracy" /></span>
        </span>,
        <span key="a2" className="flex items-center justify-between w-full">
          <span className="text-xs font-semibold text-[#0A1F44]">{t('Độ trễ phản hồi hội thoại', 'Conversational Latency')}</span>
          <span className="text-xs font-mono font-bold text-[#0B5CD5]"><FactValue factKey="voicebotLatency" /></span>
        </span>,
        <span key="a3" className="flex items-center justify-between w-full">
          <span className="text-xs font-semibold text-[#0A1F44]">{t('Tối ưu nhân sự tổng đài', 'Staffing Cost Savings')}</span>
          <span className="text-xs font-mono font-bold text-emerald-700"><FactValue factKey="callCenterStaffSaving" /></span>
        </span>
      ]
    },
    {
      tag: t('Trụ cột 03', 'Pillar 03'),
      title: t('Văn phòng số & Ký số MobiFone', 'MobiFone Digital Office & e-Signing'),
      subtitle: t('Ký kết hợp đồng điện tử có tích xanh', 'Verified Blue-Tick Digital Contract Signing'),
      desc: t(
        'Ký kết hợp đồng điện tử trực tuyến giữa các doanh nghiệp và đối tác trên máy tính và thiết bị di động, đồng bộ hóa đơn Thuế và chữ ký số từ xa Smart CA.',
        'Sign digital contracts online between enterprises and partners across desktop and mobile devices, synchronized with tax-compliant e-Invoice and Smart CA.'
      ),
      sceneType: 'office',
      productId: 'mobifone-econtract',
      category: 'office',
      ctaLabel: t('Khám phá', 'Explore'),
      reversed: false,
      highlights: [
        <span key="o1" className="flex items-center justify-between w-full">
          <span className="text-xs font-semibold text-[#0A1F44]">{t('Hợp đồng Mua bán Quốc tế', 'International Commercial Contract')}</span>
          <span className="text-xs font-mono font-bold text-emerald-700">{t('PHÁP LÝ ĐẦY ĐỦ', 'LEGALLY CERTIFIED')}</span>
        </span>,
        <span key="o2" className="flex items-center justify-between w-full">
          <span className="text-xs font-semibold text-[#0A1F44]">{t('Dấu TSA Quốc Gia', 'National TSA Timestamp')}</span>
          <span className="text-xs font-mono font-bold text-[#0B5CD5]">{t('Bộ Công Thương cấp phép', 'Licensed by MOIT')}</span>
        </span>,
        <span key="o3" className="flex items-center justify-between w-full">
          <span className="text-xs font-semibold text-[#0A1F44]">Smart CA & e-Invoice</span>
          <span className="text-xs font-mono font-bold text-[#0B5CD5]">{t('eIDAS · Tổng cục Thuế', 'eIDAS · Tax Authority')}</span>
        </span>
      ]
    },
    {
      tag: t('Trụ cột 04', 'Pillar 04'),
      title: 'MobiFone SOC 24/7',
      subtitle: t('Giám sát và bảo vệ an toàn thông tin', 'Information Security Monitoring & Protection'),
      desc: t(
        'Trung tâm Giám sát và Phản ứng sự cố An ninh mạng 24/7 kết hợp CleanPipe Anti-DDoS, Cloud WAF và bảo vệ điểm cuối EDR theo chuẩn Cấp độ 4.',
        '24/7 Security Operations Center combining CleanPipe Anti-DDoS, Cloud WAF, and AI Endpoint EDR aligned with Level-4 security compliance.'
      ),
      sceneType: 'security',
      productId: 'mobifone-cyber-soc',
      category: 'security',
      ctaLabel: t('Xem phương án bảo vệ', 'View Protection Plan'),
      reversed: true,
      highlights: [
        <span key="s1" className="flex items-center justify-between w-full">
          <span className="text-xs font-semibold text-[#0A1F44]">{t('Tiêu chuẩn quốc tế', 'Global Standard')}</span>
          <span className="text-xs font-mono font-bold text-[#0B5CD5]"><FactValue factKey="securityCert" /></span>
        </span>,
        <span key="s2" className="flex items-center justify-between w-full">
          <span className="text-xs font-semibold text-[#0A1F44]">{t('Đội ngũ chuyên gia ATTT trực 24/7', '24/7 Security Operations Specialists')}</span>
          <span className="text-xs font-mono font-bold text-emerald-700">{t('LÁ CHẮN BẬT', 'SHIELD ACTIVE')}</span>
        </span>,
        <span key="s3" className="flex items-center justify-between w-full">
          <span className="text-xs font-semibold text-[#0A1F44]">CleanPipe Anti-DDoS & WAF</span>
          <span className="text-xs font-mono font-bold text-[#0B5CD5]">{t('NCSC Sync · Cấp độ 4', 'NCSC Sync · Level 4')}</span>
        </span>
      ]
    }
  ];

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 md:px-8 pt-28 pb-24 relative">
      {/* =====================================================================
          1. HERO SECTION (TRANSPARENT GLASS LAYOUT OVER 3D TELECOM GLOBE)
      ====================================================================== */}
      <section className="min-h-[560px] py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Hero Column */}
        <div className="lg:col-span-7 space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-subcard">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0055A5]">
              <ShinyText
                text={t(
                  'Phòng Kinh doanh Giải pháp số · Tổng công ty Viễn thông MobiFone',
                  'Digital Solutions Business Division · MobiFone Telecommunications Corporation'
                )}
              />
            </span>
          </div>

          <h1 className="text-[39px] sm:text-[51px] lg:text-[64px] max-w-[620px] font-bold tracking-tight leading-[1.12] text-[#111111]">
            <SplitText
              text={t(
                'Hạ tầng số đáng tin cậy cho sự bứt phá của doanh nghiệp',
                'Trusted Digital Infrastructure for Enterprise Breakthrough'
              )}
            />
          </h1>

          <p className="text-sm sm:text-base text-[#6B6B6B] leading-relaxed max-w-2xl">
            <BlurText
              text={t(
                'Cung cấp hệ sinh thái giải pháp công nghệ thông tin toàn diện từ Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3, trí tuệ nhân tạo AI Voice, ký kết hợp đồng số đến an toàn thông tin chuẩn quốc tế.',
                'Delivering a comprehensive enterprise ICT ecosystem spanning Data center certified ANSI/TIA-942 Rated 3, AI Voice intelligence, legally certified eContract signing, and 24/7 cybersecurity.'
              )}
            />
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Magnet strength={0.22}>
              <button
                onClick={() => onNavigate('products')}
                className="px-7 py-3.5 rounded-full bg-[#0B5CD5] hover:bg-[#094BB3] text-white font-semibold text-sm flex items-center gap-2.5 transition-all cursor-pointer animate-pulse-subtle"
              >
                <span>{t('Khám phá các sản phẩm', 'Explore Solutions')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Magnet>

            <Magnet strength={0.22}>
              <button
                onClick={() => onOpenConsultation()}
                className="px-7 py-3.5 rounded-full glass-subcard hover:bg-white/75 text-[#111111] font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>{t('Đăng ký tư vấn & báo giá', 'Request Consultation & Quote')}</span>
              </button>
            </Magnet>
          </div>

          {/* Key Infrastructure Strip */}
          <div className="pt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="glass-subcard rounded-2xl p-3.5">
              <div className="text-lg sm:text-xl font-bold text-[#0055A5]">
                <FactValue factKey="dataCenterCountShort" />
              </div>
              <div className="text-[11px] font-medium text-[#6B6B6B] mt-0.5">
                {t('Trung tâm dữ liệu', 'Data Centers')}
              </div>
            </div>

            <div className="glass-subcard rounded-2xl p-3.5">
              <div className="text-lg sm:text-xl font-bold text-[#0055A5]">
                <FactValue factKey="uptimeSla" />
              </div>
              <div className="text-[11px] font-medium text-[#6B6B6B] mt-0.5">
                {t('Uptime MobiFone Cloud', 'MobiFone Cloud Uptime SLA')}
              </div>
            </div>

            <div className="glass-subcard rounded-2xl p-3.5">
              <div className="text-lg sm:text-xl font-bold text-[#0055A5]">
                <FactValue factKey="provinceCoverageShort" />
              </div>
              <div className="text-[11px] font-medium text-[#6B6B6B] mt-0.5">
                {t('Tỉnh thành phủ sóng', 'Provinces Covered')}
              </div>
            </div>

            <div className="glass-subcard rounded-2xl p-3.5">
              <div className="text-sm sm:text-base font-bold text-[#111111] leading-tight">
                <FactValue factKey="dataCenterStandardShort" />
              </div>
              <div className="text-[11px] font-medium text-[#6B6B6B] mt-1">
                {t('MobiFone Node 3', 'MobiFone Node 3')}
              </div>
            </div>
          </div>
        </div>

        {/* Right Hero Space: Open Viewport Window for BackgroundScene3D Telecom Globe */}
        <div className="hidden lg:block lg:col-span-5 min-h-[440px]" aria-hidden="true" />
      </section>

      {/* =====================================================================
          2. INTERACTIVE 4-PILLAR ECOSYSTEM STAGE (.glass-card)
      ====================================================================== */}
      <ScrollReveal delay={0.08} distance={20}>
        <section className="mt-6 mb-20 glass-card rounded-3xl p-6 sm:p-8 lg:p-10 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-[#0B5CD5]/12">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CD5]">
                {t('Kiến trúc Hợp nhất Hệ sinh thái Số', 'Unified Digital Ecosystem Stage')}
              </span>
              <p className="text-xs sm:text-sm text-[#334155] mt-1 max-w-3xl leading-relaxed">
                {t(
                  'Hợp nhất Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3, trợ lý ảo AI Voice tiếng Việt, văn phòng số MobiFone eContract và trung tâm MobiFone SOC giám sát an toàn thông tin trên một nền tảng duy nhất.',
                  'Unifying Data center certified ANSI/TIA-942 Rated 3, Vietnamese AI Voice assistants, MobiFone eContract digital workflows, and MobiFone SOC security monitoring on a single platform.'
                )}
              </p>
            </div>

            {/* 4 Stage Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1.5 px-1 shrink-0">
              {[
                { id: 'cloud', label: 'Smart Cloud', icon: Server },
                { id: 'ai', label: 'AI Voice', icon: Cpu },
                { id: 'office', label: 'e-Contract', icon: FileCheck2 },
                { id: 'security', label: 'SOC 24/7', icon: ShieldAlert }
              ].map((tab) => {
                const TabIcon = tab.icon;
                const active = activeStageTab === tab.id;
                return (
                  <Magnet key={tab.id} strength={0.18}>
                    <button
                      type="button"
                      onClick={() => setActiveStageTab(tab.id as typeof activeStageTab)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0B5CD5] text-white shadow-sm'
                          : 'glass-subcard text-[#0A1F44] hover:bg-white/75'
                      }`}
                    >
                      <TabIcon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  </Magnet>
                );
              })}
            </div>
          </div>

          {/* Stage Content Area */}
          <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {activeStageTab === 'cloud' && (
              <>
                <div className="lg:col-span-6 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span><FactValue factKey="dataCenterStandardShort" /> · OPENSTACK READY</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0A1F44]">
                    {t('Hạ tầng máy chủ ảo trên nền OpenStack', 'OpenStack Virtual Server Infrastructure')}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                    {t('Cấu hình Gói Cloud 1 mẫu:', 'Sample Cloud 1 Package Spec:')}{' '}
                    <strong className="text-[#0A1F44]">
                      4 vCPU Intel Xeon Gold · 8 GB ECC RAM · 120 GB Enterprise NVMe
                    </strong>
                  </p>
                  <div className="space-y-2">
                    {[
                      { code: 'BLADE-NVME-01', metric: <FactValue factKey="storageIops" />, status: 'ONLINE' },
                      { code: 'BLADE-NVME-02', metric: <FactValue factKey="backboneBandwidth" />, status: 'ONLINE' },
                      { code: 'BLADE-NVME-03', metric: <FactValue factKey="uptimeSla" />, status: 'SLA ACTIVE' }
                    ].map((row) => (
                      <div
                        key={row.code}
                        className="glass-subcard rounded-xl px-4 py-2.5 flex items-center justify-between text-xs"
                      >
                        <span className="font-mono font-bold text-[#0A1F44]">{row.code}</span>
                        <span className="font-mono font-semibold text-[#0B5CD5]">{row.metric}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px] font-bold">
                          {row.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-6 h-[270px] sm:h-[310px] glass-subcard rounded-2xl overflow-hidden">
                  <SolutionViewportCanvas sceneType="cloud" />
                </div>
              </>
            )}

            {activeStageTab === 'ai' && (
              <>
                <div className="lg:col-span-6 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{t('SẴN SÀNG', 'READY')}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0A1F44]">
                    {t('Giọng đọc AI Tiếng Việt tự nhiên & Trợ lý ảo', 'Natural Vietnamese AI Voice & Virtual Assistant')}
                  </h3>
                  <div className="glass-subcard rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs font-semibold text-[#0B5CD5]">
                        <Volume2 className="w-4 h-4" />
                        <span>{t('Đang phát giọng đọc AI MobiFone', 'Playing MobiFone AI Voice Sample')}</span>
                      </span>
                      <Magnet strength={0.18}>
                        <button
                          type="button"
                          onClick={() => setIsPlayingVoice((prev) => !prev)}
                          className="p-1.5 rounded-full bg-[#0B5CD5] text-white cursor-pointer"
                          aria-label="Toggle voice preview"
                        >
                          {isPlayingVoice ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                      </Magnet>
                    </div>
                    <p className="text-xs italic text-[#334155]">
                      “{language === 'en' ? activeVoice.sampleEn : activeVoice.sampleVi}”
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] font-semibold text-[#334155]">
                        {t('Chọn giọng mẫu:', 'Select Voice:')}
                      </span>
                      {AI_VOICES.map((voice) => (
                        <Magnet key={voice.id} strength={0.18}>
                          <button
                            type="button"
                            onClick={() => setSelectedVoiceId(voice.id)}
                            className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                              selectedVoiceId === voice.id
                                ? 'bg-[#0B5CD5] text-white'
                                : 'bg-white/70 text-[#0A1F44] border border-[#0B5CD5]/20'
                            }`}
                          >
                            {language === 'en' ? voice.labelEn : voice.labelVi}
                          </button>
                        </Magnet>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-subcard rounded-xl p-3">
                      <span className="text-[11px] text-[#334155] block">STT Accuracy</span>
                      <span className="text-base font-bold font-mono text-[#0B5CD5]">
                        <FactValue factKey="sttAccuracy" />
                      </span>
                    </div>
                    <div className="glass-subcard rounded-xl p-3">
                      <span className="text-[11px] text-[#334155] block">Voice Latency</span>
                      <span className="text-base font-bold font-mono text-[#0B5CD5]">
                        <FactValue factKey="voicebotLatency" />
                      </span>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-6 h-[270px] sm:h-[310px] glass-subcard rounded-2xl overflow-hidden">
                  <SolutionViewportCanvas sceneType="ai" />
                </div>
              </>
            )}

            {activeStageTab === 'office' && (
              <>
                <div className="lg:col-span-6 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('PHÁP LÝ ĐẦY ĐỦ', 'LEGALLY CERTIFIED')}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0A1F44]">
                    {t('Ký kết hợp đồng điện tử', 'Digital Contract Signing')}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                    {t(
                      'Ký kết hợp đồng điện tử trực tuyến giữa các doanh nghiệp và đối tác trên máy tính và thiết bị di động.',
                      'Sign digital contracts online between enterprises and partners across desktop and mobile devices.'
                    )}
                  </p>
                  <div className="space-y-2">
                    <div className="glass-subcard rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0A1F44]">
                        {t('Hợp đồng Mua bán Quốc tế', 'International Commercial Contract')}
                      </span>
                      <span className="text-emerald-700 font-mono font-bold">CeCA Verified</span>
                    </div>
                    <div className="glass-subcard rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0A1F44]">
                        {t('Dấu TSA Quốc Gia', 'National TSA Timestamp')}
                      </span>
                      <span className="text-[#0B5CD5] font-mono font-bold">
                        {t('Bộ Công Thương cấp phép', 'Licensed by MOIT')}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-6 h-[270px] sm:h-[310px] glass-subcard rounded-2xl overflow-hidden">
                  <SolutionViewportCanvas sceneType="office" />
                </div>
              </>
            )}

            {activeStageTab === 'security' && (
              <>
                <div className="lg:col-span-6 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{t('LÁ CHẮN BẬT', 'SHIELD ACTIVE')}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0A1F44]">
                    {t('Giám sát và bảo vệ an toàn thông tin', 'Information Security Monitoring & Protection')}
                  </h3>
                  <div className="space-y-2">
                    <div className="glass-subcard rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0A1F44]">
                        {t('Tiêu chuẩn quốc tế', 'Global Standard')}
                      </span>
                      <span className="text-[#0B5CD5] font-mono font-bold">
                        <FactValue factKey="securityCert" />
                      </span>
                    </div>
                    <div className="glass-subcard rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0A1F44]">
                        {t('Đội ngũ chuyên gia ATTT trực 24/7', '24/7 Security Operations Specialists')}
                      </span>
                      <span className="text-emerald-700 font-mono font-bold">SOC 24/7/365</span>
                    </div>
                    <div className="glass-subcard rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0A1F44]">CleanPipe Anti-DDoS & Cloud WAF</span>
                      <span className="text-[#0B5CD5] font-mono font-bold">
                        {t('Cấp độ 4 · NCSC', 'Level 4 · NCSC')}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-6 h-[270px] sm:h-[310px] glass-subcard rounded-2xl overflow-hidden">
                  <SolutionViewportCanvas sceneType="security" />
                </div>
              </>
            )}
          </div>

          {/* Stage Footer Link */}
          <div className="mt-6 pt-5 border-t border-[#0B5CD5]/12 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <ShieldCheck className="w-4 h-4 text-[#0B5CD5]" />
              <span>
                {t('Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3', 'Data center certified ANSI/TIA-942 Rated 3')}
              </span>
            </div>
            <Magnet strength={0.2}>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0B5CD5] hover:text-[#094BB3] transition-colors cursor-pointer group"
              >
                <span>
                  {language === 'en'
                    ? `Explore All ${totalPublishedCount || 16} Enterprise Solutions`
                    : `Tra cứu toàn bộ ${totalPublishedCount || 16} giải pháp`}
                </span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </Magnet>
          </div>
        </section>
      </ScrollReveal>

      {/* =====================================================================
          3. TRUST STRIP MARQUEE (PARTNER ENTERPRISES)
      ====================================================================== */}
      <ScrollReveal delay={0.05} distance={15}>
        <section className="mb-24 glass-card rounded-3xl py-7 px-6 overflow-hidden">
          <div className="text-center mb-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CD5]">
              {t(
                'Được tín nhiệm bởi các Tập đoàn, Ngân hàng và Cơ quan đầu ngành',
                'Trusted by Leading Corporations, Commercial Banks, and Government Agencies'
              )}
            </span>
          </div>

          <div className="overflow-hidden relative">
            <div className="animate-marquee gap-4">
              {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((name, idx) => (
                <div
                  key={`${name}-${idx}`}
                  className="glass-subcard rounded-2xl px-5 py-2.5 flex items-center gap-2.5 shrink-0"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#0B5CD5]/12 text-[#0B5CD5] font-mono font-bold text-[10px] flex items-center justify-center">
                    {name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#0A1F44] whitespace-nowrap">
                    {name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* =====================================================================
          3.5 NEWLY UPDATED SOLUTIONS STRIP (AUTO-HIDES WHEN EMPTY, MAX 3)
      ====================================================================== */}
      {featuredNewProducts.length > 0 && (
        <section className="mb-24">
          <ScrollReveal delay={0.05} distance={16}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t('Cập nhật mới nhất', 'Latest Releases')}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A1F44]">
                  {t('Sản phẩm mới cập nhật', 'Newly Updated Solutions')}
                </h2>
                <p className="text-xs sm:text-sm text-[#334155] mt-1.5 max-w-2xl">
                  {t(
                    'Các giải pháp và dịch vụ số vừa được bổ sung hoặc cập nhật cấu hình mới nhất trong hệ sinh thái MobiFone.',
                    'Recently released or updated digital solutions across the MobiFone enterprise ecosystem.'
                  )}
                </p>
              </div>

              <Magnet strength={0.2}>
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0B5CD5] hover:text-[#094BB3] transition-colors self-start md:self-auto cursor-pointer group"
                >
                  <span>{t('Xem toàn bộ danh mục', 'View Full Catalog')}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </Magnet>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 auto-rows-fr gap-6">
            {featuredNewProducts.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                compact
                onViewDetail={onViewProductDetail}
                onRequestTrial={onOpenConsultation}
              />
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          4. 4 ENTERPRISE SOLUTION CATEGORIES (WITH 3D FLOATING ICONS BACKDROP)
      ====================================================================== */}
      <section className="mb-28 relative">
        <CategoryFloatingIconsBackdrop className="absolute inset-0 -z-0 opacity-65" />

        <div className="relative z-10">
          <ScrollReveal delay={0.05} distance={18}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CD5]">
                  <ShinyText text={t('Phân loại Hệ sinh thái Số', 'Digital Ecosystem Directory')} />
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A1F44] mt-2">
                  <SplitText
                    text={t('4 danh mục giải pháp doanh nghiệp', '4 Enterprise Solution Categories')}
                  />
                </h2>
                <p className="text-sm sm:text-base text-[#334155] mt-2.5 max-w-2xl leading-relaxed">
                  <BlurText
                    text={t(
                      'Mỗi danh mục được bảo trợ bởi Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3, đường truyền cáp quang băng thông rộng và chuyên gia bảo mật hàng đầu MobiFone.',
                      'Each category is backed by Data center certified ANSI/TIA-942 Rated 3, high-capacity fiber backbone, and MobiFone security specialists.'
                    )}
                  />
                </p>
              </div>

              <Magnet strength={0.2}>
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#0B5CD5] hover:text-[#094BB3] transition-colors self-start md:self-auto cursor-pointer group"
                >
                  <span>
                    {language === 'en'
                      ? `View All ${totalPublishedCount || 16} Solutions`
                      : `Xem tất cả ${totalPublishedCount || 16} giải pháp`}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </Magnet>
            </div>
          </ScrollReveal>

          <div
            ref={categoriesGridRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {categories.map((cat) => {
              const IconComp = cat.Icon;
              const catCount = getCategoryCount(cat.id);
              return (
                <div key={cat.id} className="rb-batch-card h-full">
                  <TiltedCard maxTilt={6} className="h-full">
                    <SpotlightCard
                      onClick={() => onSelectCategory(cat.id)}
                      className="glass-card rounded-3xl p-6 sm:p-7 h-full flex flex-col justify-between cursor-pointer group transition-all duration-300"
                    >
                      <div className="relative z-10">
                        <div className="flex items-center justify-between gap-2 mb-5">
                          <IconComp className="w-12 h-12" />
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0B5CD5]/10 text-[#0B5CD5]">
                            {catCount} {t('Giải pháp', 'Solutions')}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono font-bold tracking-wider text-[#0B5CD5] uppercase block">
                          {cat.code}
                        </span>
                        <h3 className="text-lg font-bold text-[#0A1F44] group-hover:text-[#0B5CD5] transition-colors mt-1">
                          {cat.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#334155] mt-2 leading-relaxed">
                          {cat.desc}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#0B5CD5]/12 flex items-center justify-between text-xs font-bold text-[#0B5CD5] relative z-10">
                        <span>{t('Khám phá danh mục', 'Explore Category')}</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </SpotlightCard>
                  </TiltedCard>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. 4 PILLARS OF ENTERPRISE DIGITAL TRANSFORMATION (WITH 3D CANVASES)
      ====================================================================== */}
      <section className="mb-28">
        <ScrollReveal delay={0.05} distance={18}>
          <div className="max-w-3xl mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CD5]">
              <ShinyText text={t('Hệ thống giải pháp cốt lõi', 'Core Solution Architecture')} />
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A1F44] mt-2">
              <SplitText
                text={t(
                  '4 trụ cột chuyển đổi số toàn diện cho doanh nghiệp',
                  '4 Comprehensive Digital Transformation Pillars for Enterprises'
                )}
              />
            </h2>
            <p className="text-sm sm:text-base text-[#334155] mt-2.5 leading-relaxed">
              <BlurText
                text={t(
                  'Mỗi giải pháp được thiết kế đồng bộ, dễ dàng tích hợp API và đáp ứng các tiêu chuẩn chất lượng cao của Việt Nam.',
                  'Engineered for seamless API integration, regulatory compliance, and mission-critical enterprise reliability.'
                )}
              />
            </p>
          </div>
        </ScrollReveal>

        <div className="space-y-12">
          {pillars.map((pillar) => {
            const matchedProduct = findProduct(pillar.productId);
            return (
              <ScrollReveal key={pillar.tag} delay={0.08} distance={24}>
                <div className="glass-card rounded-3xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  {/* Text Column */}
                  <div
                    className={`lg:col-span-6 space-y-4 ${
                      pillar.reversed ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="px-3 py-1 rounded-full bg-[#0B5CD5]/12 text-[#0B5CD5] text-xs font-mono font-bold">
                        {pillar.tag}
                      </span>
                      {matchedProduct && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-mono font-semibold">
                          SLA {matchedProduct.sla}
                          {isTextUnverified(matchedProduct.sla) && <UnverifiedDot />}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-[#0055A5] mt-1">
                        {pillar.subtitle}
                      </p>
                    </div>

                    <p className="text-sm text-[#334155] leading-relaxed">{pillar.desc}</p>

                    <div className="space-y-2 pt-1">
                      {pillar.highlights.map((item, idx) => (
                        <div
                          key={idx}
                          className="glass-subcard rounded-xl px-4 py-2.5 flex items-center gap-2.5"
                        >
                          <Check className="w-3.5 h-3.5 text-[#0B5CD5] shrink-0" />
                          {item}
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <Magnet strength={0.22}>
                        <button
                          type="button"
                          onClick={() => openProductOrCategory(pillar.productId, pillar.category)}
                          className="px-6 py-2.5 rounded-full bg-[#0B5CD5] hover:bg-[#094BB3] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                        >
                          <span>{pillar.ctaLabel}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </Magnet>
                      {matchedProduct && (
                        <Magnet strength={0.22}>
                          <button
                            type="button"
                            onClick={() => onOpenConsultation(matchedProduct.name)}
                            className="px-5 py-2.5 rounded-full glass-subcard hover:bg-white/75 text-[#0A1F44] text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                          >
                            {t('Dùng thử 7 ngày', 'Free 7-Day Trial')}
                          </button>
                        </Magnet>
                      )}
                    </div>
                  </div>

                  {/* 3D Miniature Scene Column */}
                  <div
                    className={`lg:col-span-6 h-[300px] sm:h-[360px] glass-subcard rounded-2xl overflow-hidden ${
                      pillar.reversed ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <SolutionViewportCanvas sceneType={pillar.sceneType} />
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          6. INTERACTIVE SOLUTION ARCHITECTURE BUILDER
      ====================================================================== */}
      <SolutionBuilder
        onRequestBundleQuote={(bundleSummary) => onOpenConsultation(bundleSummary)}
        onViewProductDetail={onViewProductDetail}
      />

      {/* =====================================================================
          7. FINAL ENTERPRISE CTA SECTION (.glass-card OVER 3D CONVERGING CORE)
      ====================================================================== */}
      <ScrollReveal delay={0.05} distance={20}>
        <section className="glass-card rounded-3xl p-8 sm:p-12 lg:p-14 text-center relative overflow-hidden">
          <div className="max-w-3xl mx-auto space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-subcard text-xs font-bold uppercase tracking-wider text-[#0B5CD5]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {t(
                  'Đồng hành cùng Chuyển đổi số Quốc gia',
                  'Partnering in National Digital Transformation'
                )}
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-bold text-[#111111] tracking-tight leading-snug">
              {t(
                'Sẵn sàng nâng tầm hạ tầng số cho doanh nghiệp của bạn?',
                'Ready to Elevate Your Enterprise Digital Infrastructure?'
              )}
            </h2>

            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
              {t(
                'Liên hệ với Phòng Kinh doanh Giải pháp số MobiFone để nhận hồ sơ năng lực, tư vấn kiến trúc kỹ thuật và báo giá chính thức.',
                'Contact MobiFone Digital Solutions Division for technical architecture consulting and official enterprise quotations.'
              )}
            </p>

            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Magnet strength={0.2}>
                <button
                  type="button"
                  onClick={() => onOpenConsultation()}
                  className="px-7 py-3.5 rounded-full bg-[#0B5CD5] hover:bg-[#094BB3] text-white text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer animate-pulse-subtle"
                >
                  <span>{t('Yêu cầu tư vấn doanh nghiệp', 'Request Enterprise Consultation')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Magnet>

              <Magnet strength={0.22}>
                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="px-7 py-3.5 rounded-full glass-subcard hover:bg-white/80 text-[#0A1F44] text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Calculator className="w-4 h-4 text-[#0B5CD5]" />
                  <span>{t('Dự toán chi phí giải pháp', 'Estimate Solution Costs')}</span>
                </button>
              </Magnet>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
};
