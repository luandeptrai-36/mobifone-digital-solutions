import React, { useState, useRef } from 'react';
import { ProductItem, ViewMode } from '../types';
import { isTextUnverified } from '../data/facts';
import { ScrollReveal } from '../components/ScrollReveal';
import {
  SplitText,
  BlurText,
  ShinyText,
  SpotlightCard,
  Magnet,
  UnverifiedDot,
  useBatchScrollReveal
} from '../components/react-bits';
import { useLanguage, translateTextValue } from '../context/LanguageContext';
import { usePublishedProducts } from '../hooks/usePublishedProducts';
import { isProductNew, sanitizeText } from '../services/api';
import {
  Search,
  Sparkles,
  Check,
  ShieldCheck,
  Eye,
  Calculator,
  ArrowUpRight,
  X,
  Building2,
  SlidersHorizontal,
  Tag,
  Cpu
} from 'lucide-react';

interface SearchViewProps {
  onViewProductDetail: (product: ProductItem) => void;
  onRequestTrial: (productName: string) => void;
  onCalculatePricing: (product: ProductItem) => void;
  onNavigate: (view: ViewMode) => void;
}

const QUICK_KEYWORDS = [
  { labelVi: 'Cloud Server', labelEn: 'Cloud Server', query: 'Cloud Server' },
  { labelVi: 'Hợp đồng điện tử', labelEn: 'e-Contract', query: 'Hợp đồng điện tử' },
  { labelVi: 'Hóa đơn Thuế', labelEn: 'Tax e-Invoice', query: 'Hóa đơn' },
  { labelVi: 'Chữ ký số Smart CA', labelEn: 'Smart CA Signing', query: 'Smart CA' },
  { labelVi: 'AI Voicebot', labelEn: 'AI Voicebot', query: 'AI Voicebot' },
  { labelVi: 'Tổng đài 3C', labelEn: '3C Contact Center', query: '3C' },
  { labelVi: 'eKYC CCCD', labelEn: 'eKYC eID', query: 'eKYC' },
  { labelVi: 'SOC 24/7', labelEn: '24/7 SOC', query: 'SOC' },
  { labelVi: 'Chống DDoS', labelEn: 'Anti-DDoS', query: 'Anti-DDoS' },
  { labelVi: 'Ransomware EDR', labelEn: 'Ransomware EDR', query: 'EDR' },
  { labelVi: 'Lưu trữ S3', labelEn: 'S3 Storage', query: 'S3' }
];

const INDUSTRY_TAGS: { id: string; label: string; productIds: string[] }[] = [
  {
    id: 'all',
    label: 'Tất cả ngành nghề',
    productIds: []
  },
  {
    id: 'finance',
    label: 'Tài chính - Ngân hàng - Bảo hiểm',
    productIds: [
      'mobifone-vpc',
      'mobifone-ekyc-ocr',
      'mobifone-cyber-soc',
      'mobifone-anti-ddos',
      'mobifone-smart-ca',
      'mobifone-ai-voice'
    ]
  },
  {
    id: 'retail',
    label: 'Bán lẻ & Thương mại điện tử',
    productIds: [
      'mobifone-smart-cloud',
      'mobifone-einvoice',
      'mobifone-3c',
      'mobifone-voice-brandname',
      'mobifone-object-storage',
      'mobifone-waf'
    ]
  },
  {
    id: 'gov',
    label: 'Cơ quan Nhà nước & Dịch vụ công (B2G)',
    productIds: [
      'mobifone-smart-cloud',
      'mobifone-vpc',
      'mobifone-tts-api',
      'mobifone-cyber-soc',
      'mobifone-edr',
      'mobifone-cloud-backup'
    ]
  },
  {
    id: 'enterprise',
    label: 'Sản xuất, Bất động sản & Tập đoàn',
    productIds: [
      'mobifone-econtract',
      'mobifone-einvoice',
      'mobifone-smart-ca',
      'mobifone-cloud-backup',
      'mobifone-edr',
      'mobifone-3c'
    ]
  }
];

export const SearchView: React.FC<SearchViewProps> = ({
  onViewProductDetail,
  onRequestTrial,
  onCalculatePricing
}) => {
  const { language, t } = useLanguage();
  const { products } = usePublishedProducts();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'cloud' | 'office' | 'ai' | 'security'>('all');
  const [deployFilter, setDeployFilter] = useState<'all' | 'Cloud SaaS' | 'Hybrid' | 'On-Premise'>('all');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');

  const parsePrice = (prod: ProductItem) => {
    if (prod.priceType === 'contact') return Number.MAX_SAFE_INTEGER;
    if (typeof prod.priceAmount === 'number') return prod.priceAmount;
    return parseInt(String(prod.startingPrice || '').replace(/\./g, ''), 10) || 0;
  };

  const filteredProducts = products.filter((product) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      product.name.toLowerCase().includes(q) ||
      (product.nameEn || '').toLowerCase().includes(q) ||
      (product.slug || '').toLowerCase().includes(q) ||
      product.codeName.toLowerCase().includes(q) ||
      product.tagline.toLowerCase().includes(q) ||
      product.shortDesc.toLowerCase().includes(q) ||
      product.fullDesc.toLowerCase().includes(q) ||
      product.features.some((f) => f.toLowerCase().includes(q)) ||
      product.compliance.some((c) => c.toLowerCase().includes(q)) ||
      product.specs.some((s) => s.label.toLowerCase().includes(q) || s.value.toLowerCase().includes(q));

    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesDeploy = deployFilter === 'all' || product.deploymentMode === deployFilter;

    const selectedIndustryObj = INDUSTRY_TAGS.find((ind) => ind.id === industryFilter);
    const matchesIndustry =
      industryFilter === 'all' ||
      !selectedIndustryObj ||
      selectedIndustryObj.productIds.includes(product.id);

    return matchesQuery && matchesCategory && matchesDeploy && matchesIndustry;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return parsePrice(a) - parsePrice(b);
    if (sortBy === 'price-desc') return parsePrice(b) - parsePrice(a);
    return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
  });

  const gridRef = useRef<HTMLDivElement>(null);
  useBatchScrollReveal(gridRef, '.rb-batch-card', [
    query,
    categoryFilter,
    deployFilter,
    industryFilter,
    sortBy,
    filteredProducts.length
  ]);

  const resetAllFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setDeployFilter('all');
    setIndustryFilter('all');
    setSortBy('popular');
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 md:px-8 pt-28 md:pt-32 pb-28">
      
      {/* Search Hero Box */}
      <ScrollReveal delay={0.05} distance={15}>
        <div className="bg-white/90 backdrop-blur-xl border border-[#E7E7E4] rounded-3xl p-6 sm:p-10 shadow-sm mb-8 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-[#0055A5]/10 via-sky-400/10 to-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-3xl relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0055A5]/10 text-[#0055A5] text-xs font-bold uppercase tracking-wider mb-3">
              <Search className="w-3.5 h-3.5" />
              <ShinyText text="Trung tâm Tra cứu Giải pháp & Thông số Kỹ thuật" />
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111111]">
              <SplitText text="Tìm kiếm sản phẩm số MobiFone" />
            </h1>
            <p className="text-sm sm:text-base text-[#6B6B6B] mt-2.5 leading-relaxed">
              <BlurText text="Tra cứu nhanh toàn bộ 16 nền tảng công nghệ theo tên giải pháp, mã kỹ thuật, tiêu chuẩn pháp lý (ISO 27001, CeCA, Thông tư 78, eIDAS) hoặc bài toán ngành nghề." />
            </p>
          </div>

          {/* Giant Search Bar */}
          <div className="mt-6 relative z-10">
            <div className="relative flex items-center">
              <Search className="w-5 h-5 text-[#0055A5] absolute left-5 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nhập tên sản phẩm, tính năng, mã giải pháp (VD: Cloud, e-Contract, SOC, Hóa đơn, eKYC...)"
                className="w-full pl-14 pr-28 py-4 bg-[#F7F7F5] focus:bg-white border-2 border-[#E7E7E4] focus:border-[#0055A5] rounded-2xl text-sm sm:text-base text-[#111111] placeholder:text-[#6B6B6B]/70 focus:outline-none shadow-2xs transition-all"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-4 px-3 py-1.5 rounded-xl bg-[#E7E7E4]/70 hover:bg-[#E7E7E4] text-xs font-semibold text-[#111111] flex items-center gap-1 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Xóa</span>
                </button>
              )}
            </div>

            {/* Quick Suggestion Chips */}
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[#6B6B6B] flex items-center gap-1 mr-1">
                <Tag className="w-3.5 h-3.5 text-[#0055A5]" />
                <span>Từ khóa phổ biến:</span>
              </span>
              {QUICK_KEYWORDS.map((kw) => {
                const active = query.toLowerCase() === kw.query.toLowerCase();
                return (
                  <button
                    key={kw.query}
                    onClick={() => setQuery(active ? '' : kw.query)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      active
                        ? 'bg-[#0055A5] text-white shadow-2xs'
                        : 'bg-[#F3F2EF] hover:bg-[#E7E7E4] text-[#111111]'
                    }`}
                  >
                    {language === 'en' ? kw.labelEn : kw.labelVi}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Multi-Facet Filter Bar */}
      <ScrollReveal delay={0.1} distance={15}>
        <div className="bg-white/85 backdrop-blur-md border border-[#E7E7E4] rounded-3xl p-5 mb-8 shadow-2xs space-y-4">
          
          {/* Row 1: Industry Use-case Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7E7E4]">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#111111] flex items-center gap-1.5 mr-1">
                <Building2 className="w-4 h-4 text-[#0055A5]" />
                <span>Lọc theo Ngành nghề:</span>
              </span>
              {INDUSTRY_TAGS.map((ind) => (
                <button
                  key={ind.id}
                  onClick={() => setIndustryFilter(ind.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    industryFilter === ind.id
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F3F2EF] text-[#6B6B6B] hover:text-[#111111]'
                  }`}
                >
                  {ind.label}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Category, Deployment Mode & Sort */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#111111] mr-1">Nhóm giải pháp:</span>
              {[
                { id: 'all', label: `Tất cả (${products.length})` },
                { id: 'cloud', label: `Điện toán đám mây (${products.filter((p) => p.category === 'cloud').length})` },
                { id: 'office', label: `Văn phòng số & Ký số (${products.filter((p) => p.category === 'office').length})` },
                { id: 'ai', label: `AI Voice & Tổng đài (${products.filter((p) => p.category === 'ai').length})` },
                { id: 'security', label: `An toàn thông tin (${products.filter((p) => p.category === 'security').length})` }
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id as typeof categoryFilter)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    categoryFilter === cat.id
                      ? 'bg-[#0055A5] text-white'
                      : 'bg-[#F3F2EF] text-[#6B6B6B] hover:text-[#111111]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Deployment Mode */}
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#6B6B6B]" />
                <select
                  value={deployFilter}
                  onChange={(e) => setDeployFilter(e.target.value as typeof deployFilter)}
                  className="px-3 py-1.5 rounded-xl bg-[#F3F2EF] border border-[#E7E7E4] text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#0055A5]"
                >
                  <option value="all">Mọi mô hình triển khai</option>
                  <option value="Cloud SaaS">Cloud SaaS</option>
                  <option value="Hybrid">Hybrid Cloud</option>
                  <option value="On-Premise">On-Premise</option>
                </select>
              </div>

              {/* Sort Order */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3 py-1.5 rounded-xl bg-[#F3F2EF] border border-[#E7E7E4] text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#0055A5]"
              >
                <option value="popular">Sắp xếp: Giải pháp Chủ lực</option>
                <option value="price-asc">Giá tham chiếu: Thấp đến Cao</option>
                <option value="price-desc">Giá tham chiếu: Cao đến Thấp</option>
              </select>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Result Count Summary */}
      <div className="flex items-center justify-between mb-6 px-1">
        <div className="text-xs sm:text-sm text-[#6B6B6B]">
          {language === 'en' ? (
            <>
              Found <strong className="text-[#111111] font-bold">{filteredProducts.length}</strong> matching solutions
              {query && (
                <span>
                  {' '}for keyword <strong className="text-[#0055A5]">"{query}"</strong>
                </span>
              )}
            </>
          ) : (
            <>
              Tìm thấy <strong className="text-[#111111] font-bold">{filteredProducts.length}</strong> giải pháp phù hợp
              {query && (
                <span>
                  {' '}cho từ khóa <strong className="text-[#0055A5]">"{query}"</strong>
                </span>
              )}
            </>
          )}
        </div>
        {(query || categoryFilter !== 'all' || deployFilter !== 'all' || industryFilter !== 'all') && (
          <button
            onClick={resetAllFilters}
            className="text-xs font-semibold text-[#0055A5] hover:underline"
          >
            Đặt lại toàn bộ bộ lọc
          </button>
        )}
      </div>

      {/* Results Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white/80 border border-[#E7E7E4] rounded-3xl p-12 text-center">
          <p className="text-lg font-bold text-[#111111]">
            Không tìm thấy sản phẩm khớp với điều kiện tra cứu
          </p>
          <p className="text-xs sm:text-sm text-[#6B6B6B] mt-1.5 max-w-md mx-auto">
            Hãy thử tìm bằng từ khóa ngắn gọn hơn (ví dụ: "Cloud", "Hóa đơn", "AI", "SOC") hoặc xóa bớt bộ lọc ngành nghề.
          </p>
          <Magnet strength={0.22} className="mt-5">
            <button
              onClick={resetAllFilters}
              className="px-6 py-2.5 bg-[#0055A5] text-white rounded-full text-xs font-semibold cursor-pointer"
            >
              Hiển thị tất cả 16 sản phẩm
            </button>
          </Magnet>
        </div>
      ) : (
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="rb-batch-card h-full">
              <SpotlightCard
                onClick={() => onViewProductDetail(product)}
                className="bg-white/90 border border-[#E7E7E4] hover:border-[#0055A5] rounded-3xl p-6 sm:p-7 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group h-full"
              >
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#0055A5]/10 text-[#0055A5]">
                        {product.categoryName}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#F3F2EF] text-[#6B6B6B]">
                        {product.codeName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {product.isPopular && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#ED1B24]/10 text-[#ED1B24] flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Chủ lực
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                        {product.deploymentMode}
                      </span>
                    </div>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-[#111111] group-hover:text-[#0055A5] transition-colors">
                    <ShinyText text={product.name} className="!text-[#111111] group-hover:!text-transparent" />
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-[#0055A5] mt-1">
                    {product.tagline}
                  </p>
                  <p className="text-xs sm:text-sm text-[#6B6B6B] mt-2.5 leading-relaxed">
                    {product.shortDesc}
                  </p>

                  {/* Top 3 features */}
                  <div className="mt-4 pt-4 border-t border-[#E7E7E4]/70 space-y-2">
                    {product.features.slice(0, 3).map((feat, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-[#111111]">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">
                          {feat}
                          {isTextUnverified(feat) && <UnverifiedDot />}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Key Technical Specs Pills */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F2EF] text-[11px] font-medium text-[#111111]">
                      <Cpu className="w-3 h-3 text-[#0055A5]" />
                      <span>{language === 'en' ? translateTextValue(product.specs[0]?.label || '') : product.specs[0]?.label}:</span>{' '}
                      <strong>{language === 'en' ? translateTextValue(product.specs[0]?.value || '') : product.specs[0]?.value}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F2EF] text-[11px] font-medium text-[#111111]">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      SLA: <strong>{product.sla}</strong>
                      {isTextUnverified(product.sla) && <UnverifiedDot />}
                    </span>
                  </div>
                </div>

                {/* Footer Price & Buttons */}
                <div className="relative z-10 mt-6 pt-4 border-t border-[#E7E7E4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] text-[#6B6B6B] block">Đơn giá tham chiếu (Sau 7 ngày POC)</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-base sm:text-lg font-bold text-[#111111]">
                        {t('Từ', 'From')} {product.startingPrice}
                        {isTextUnverified(product.startingPrice) && <UnverifiedDot />}
                      </span>
                      <span className="text-[11px] text-[#6B6B6B]">{language === 'en' ? translateTextValue(product.pricingUnit) : product.pricingUnit}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <Magnet strength={0.2}>
                      <button
                        onClick={() => onViewProductDetail(product)}
                        className="px-3.5 py-2 rounded-full bg-[#0055A5]/10 hover:bg-[#0055A5] text-[#0055A5] hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Xem chi tiết</span>
                      </button>
                    </Magnet>
                    <Magnet strength={0.2}>
                      <button
                        onClick={() => onCalculatePricing(product)}
                        className="p-2 rounded-full bg-[#F3F2EF] hover:bg-[#E7E7E4] text-[#111111] transition-colors cursor-pointer"
                        title="Dự toán chi phí"
                      >
                        <Calculator className="w-3.5 h-3.5 text-[#0055A5]" />
                      </button>
                    </Magnet>
                    <Magnet strength={0.22}>
                      <button
                        onClick={() => onRequestTrial(product.name)}
                        className="px-3.5 py-2 rounded-full bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <span>Dùng thử</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </Magnet>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
