import React, { useState, useRef } from 'react';
import { ProductCategory, ProductItem, ViewMode } from '../types';
import { isTextUnverified } from '../data/facts';
import { ScrollReveal } from '../components/ScrollReveal';
import { SplitText, BlurText, ShinyText, Magnet, UnverifiedDot, useBatchScrollReveal } from '../components/react-bits';
import { useLanguage, translateTextValue } from '../context/LanguageContext';
import { usePublishedProducts } from '../hooks/usePublishedProducts';
import { isProductNew, sanitizeText } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import {
  SlidersHorizontal,
  Sparkles,
  X,
  Layers,
} from 'lucide-react';

interface ProductsViewProps {
  selectedCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  onRequestTrial: (productName: string) => void;
  onCalculatePricing: (product: ProductItem) => void;
  onViewProductDetail: (product: ProductItem) => void;
  onNavigate: (view: ViewMode) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  selectedCategory,
  onSelectCategory,
  onRequestTrial,
  onCalculatePricing,
  onViewProductDetail
}) => {
  const { language, t } = useLanguage();
  const { products, newProducts, loading } = usePublishedProducts();
  const [deploymentFilter, setDeploymentFilter] = useState<'all' | 'Cloud SaaS' | 'On-Premise' | 'Hybrid'>('all');
  const [onlyNewFilter, setOnlyNewFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareDrawerOpen, setIsCompareDrawerOpen] = useState(false);

  const categories: { id: ProductCategory; label: string; count: number }[] = [
    { id: 'all', label: t('Tất cả giải pháp', 'All Solutions'), count: products.length },
    { id: 'cloud', label: t('Điện toán đám mây', 'Cloud Computing'), count: products.filter((p) => p.category === 'cloud').length },
    { id: 'office', label: t('Văn phòng số & Ký số', 'Digital Office & e-Signing'), count: products.filter((p) => p.category === 'office').length },
    { id: 'ai', label: t('AI Voice & Tổng đài', 'AI Voice & Contact Center'), count: products.filter((p) => p.category === 'ai').length },
    { id: 'security', label: t('An toàn thông tin', 'Cybersecurity'), count: products.filter((p) => p.category === 'security').length },
  ];

  const q = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesCat = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesDeploy = deploymentFilter === 'all' || product.deploymentMode === deploymentFilter;
    const matchesNew = !onlyNewFilter || isProductNew(product);
    const matchesSearch =
      !q ||
      product.name.toLowerCase().includes(q) ||
      (product.nameEn || '').toLowerCase().includes(q) ||
      product.tagline.toLowerCase().includes(q) ||
      (product.slug || '').toLowerCase().includes(q) ||
      product.codeName.toLowerCase().includes(q);
    return matchesCat && matchesDeploy && matchesNew && matchesSearch;
  });

  const gridRef = useRef<HTMLDivElement>(null);
  useBatchScrollReveal(gridRef, '.rb-batch-card', [
    selectedCategory,
    deploymentFilter,
    onlyNewFilter,
    searchQuery,
    filteredProducts.length
  ]);

  const toggleCompare = (id: string) => {
    if (compareIds.includes(id)) {
      setCompareIds(compareIds.filter((item) => item !== id));
    } else {
      if (compareIds.length < 3) {
        setCompareIds([...compareIds, id]);
      }
    }
  };

  const comparedProducts = products.filter((p) => compareIds.includes(p.id));

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 md:px-8 pt-32 pb-28 relative">

      {/* Page Header */}
      <ScrollReveal delay={0.05} distance={15}>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0055A5]">
              <ShinyText text="Danh mục sản phẩm & Giải pháp B2B / B2G" />
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111111] mt-2">
              <SplitText text="Hệ sinh thái số MobiFone" />
            </h1>
            <p className="text-sm sm:text-base text-[#6B6B6B] mt-3 max-w-2xl leading-relaxed">
              <BlurText text="Toàn bộ nền tảng được phát triển và vận hành bởi Phòng Kinh doanh Giải pháp số — đạt tiêu chuẩn bảo mật quốc tế, sẵn sàng mở rộng quy mô tức thì." />
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full md:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Tìm giải pháp hoặc mã sản phẩm...', 'Search solutions or product code...')}
              className="w-full px-4 py-2.5 bg-white border border-[#E7E7E4] rounded-full text-sm text-[#111111] placeholder:text-[#6B6B6B]/60 focus:outline-none focus:border-[#0055A5] shadow-2xs transition-all"
            />
          </div>
        </div>
      </ScrollReveal>

      {/* Filter Bar */}
      <ScrollReveal delay={0.12} distance={15}>
        <div className="bg-white/80 backdrop-blur-md border border-[#E7E7E4] rounded-2xl p-4 mb-10 flex flex-col gap-3.5 shadow-2xs">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Category Pills + "Sản phẩm mới" button */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
              {categories.map((cat) => {
                const active = selectedCategory === cat.id && !onlyNewFilter;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      if (cat.id !== 'all') setOnlyNewFilter(false);
                    }}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'bg-[#F3F2EF] text-[#6B6B6B] hover:text-[#111111] hover:bg-[#E7E7E4]/60'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-[#6B6B6B]'
                    }`}>
                      {cat.count}
                    </span>
                  </button>
                );
              })}

              {/* "Sản phẩm mới" Filter Button */}
              <button
                type="button"
                onClick={() => setOnlyNewFilter((prev) => !prev)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                  onlyNewFilter
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('Sản phẩm mới', 'New Products')}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  onlyNewFilter ? 'bg-white/20 text-white' : 'bg-white text-emerald-700'
                }`}>
                  {newProducts.length}
                </span>
              </button>
            </div>

            {/* Deployment Mode Filter */}
            <div className="flex items-center gap-2 border-t lg:border-t-0 pt-3 lg:pt-0 border-[#E7E7E4] shrink-0">
              <span className="text-xs font-medium text-[#6B6B6B] flex items-center gap-1.5 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{t('Mô hình:', 'Model:')}</span>
              </span>
              {(['all', 'Cloud SaaS', 'Hybrid', 'On-Premise'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setDeploymentFilter(mode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    deploymentFilter === mode
                      ? 'bg-[#0055A5]/10 text-[#0055A5] border border-[#0055A5]/30'
                      : 'text-[#6B6B6B] hover:bg-[#F3F2EF]'
                  }`}
                >
                  {mode === 'all' ? t('Tất cả', 'All') : mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Main Products Grid */}
      {loading && products.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-80 bg-white/75 border border-[#E7E7E4] rounded-3xl p-8 animate-pulse"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white/70 border border-[#E7E7E4] rounded-3xl p-12 text-center">
          <p className="text-base font-semibold text-[#111111]">
            {t('Không tìm thấy giải pháp phù hợp với bộ lọc hiện tại', 'No matching solutions found')}
          </p>
          <p className="text-xs text-[#6B6B6B] mt-1">
            {t('Vui lòng thử từ khóa khác hoặc đặt lại bộ lọc danh mục.', 'Please try another keyword or reset category filters.')}
          </p>
          <Magnet strength={0.22} className="mt-4">
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                setDeploymentFilter('all');
                setOnlyNewFilter(false);
                setSearchQuery('');
              }}
              className="px-5 py-2 bg-[#111111] text-white rounded-full text-xs font-medium cursor-pointer"
            >
              {t('Đặt lại bộ lọc', 'Reset Filters')}
            </button>
          </Magnet>
        </div>
      ) : (
        <div ref={gridRef} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredProducts.map((product) => {
            const isSelectedForCompare = compareIds.includes(product.id);
            return (
              <div key={product.id} className="rb-batch-card h-full">
                <ProductCard
                  product={product}
                  onViewDetail={onViewProductDetail}
                  onCalculatePricing={onCalculatePricing}
                  onRequestTrial={onRequestTrial}
                  isSelectedForCompare={isSelectedForCompare}
                  onToggleCompare={toggleCompare}
                  disableCompareCheckbox={!isSelectedForCompare && compareIds.length >= 3}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Comparison Bar */}
      {comparedProducts.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-3xl bg-[#111111] text-white rounded-2xl p-4 shadow-2xl border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
              <Layers className="w-4 h-4" />
              <span>{t('So sánh giải pháp', 'Compare Solutions')} ({comparedProducts.length}/3):</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {comparedProducts.map((p) => (
                <span
                  key={p.id}
                  className="px-3 py-1 bg-white/10 rounded-full text-xs flex items-center gap-1.5"
                >
                  <span>{sanitizeText(p.name)}</span>
                  <button
                    type="button"
                    onClick={() => toggleCompare(p.id)}
                    className="hover:text-red-400 transition-colors cursor-pointer"
                    aria-label="Xóa khỏi so sánh"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="px-3 py-1.5 text-xs text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              {t('Xóa tất cả', 'Clear All')}
            </button>
            <Magnet strength={0.2}>
              <button
                type="button"
                onClick={() => setIsCompareDrawerOpen(true)}
                className="px-4 py-2 bg-[#0055A5] hover:bg-[#0066CC] text-white rounded-full text-xs font-semibold transition-all cursor-pointer"
              >
                {t('Mở bảng đối chiếu kỹ thuật', 'Open Comparison Table')}
              </button>
            </Magnet>
          </div>
        </div>
      )}

      {/* Technical Comparison Modal Drawer */}
      {isCompareDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-[#E7E7E4]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7E7E4] mb-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0055A5]">
                  Bảng đối chiếu thông số kỹ thuật
                </span>
                <h3 className="text-2xl font-bold text-[#111111]">
                  So sánh chi tiết giải pháp MobiFone
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCompareDrawerOpen(false)}
                className="p-2 rounded-full hover:bg-[#F3F2EF] text-[#6B6B6B] hover:text-[#111111]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E7E7E4]">
                    <th className="py-3 px-4 text-xs font-semibold uppercase text-[#6B6B6B] w-1/4">
                      Tiêu chí kỹ thuật
                    </th>
                    {comparedProducts.map((p) => (
                      <th key={p.id} className="py-3 px-4 text-sm font-bold text-[#111111]">
                        <div className="text-xs font-mono text-[#0055A5] mb-0.5">{sanitizeText(p.slug || p.codeName)}</div>
                        {sanitizeText(p.name)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E7E4] text-xs sm:text-sm">
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#6B6B6B]">Nhóm giải pháp</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3.5 px-4 font-medium text-[#111111]">{sanitizeText(p.categoryName)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#6B6B6B]">Mô hình triển khai</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3.5 px-4">
                        <span className="px-2.5 py-1 bg-[#F3F2EF] rounded-md text-xs font-medium">
                          {sanitizeText(p.deploymentMode)}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#6B6B6B]">Cam kết Uptime SLA</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3.5 px-4 font-mono font-bold text-emerald-700">
                        {sanitizeText(p.sla)}
                        {isTextUnverified(p.sla) && <UnverifiedDot />}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#6B6B6B]">Đơn giá tham chiếu</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3.5 px-4 font-bold text-[#0055A5]">
                        {p.priceType === 'contact' ? (
                          <span>{t('Liên hệ báo giá', 'Contact for Quote')}</span>
                        ) : (
                          <>
                            <span>{sanitizeText(p.startingPrice)}</span>{' '}
                            <span>{sanitizeText(language === 'en' ? translateTextValue(p.pricingUnit) : p.pricingUnit)}</span>
                            {isTextUnverified(p.startingPrice) && <UnverifiedDot />}
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#6B6B6B]">Tiêu chuẩn tuân thủ</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {p.compliance.map((c, i) => (
                            <span key={i} className="px-2 py-0.5 bg-[#F3F2EF] rounded text-xs">
                              {sanitizeText(c)}
                              {isTextUnverified(c) && <UnverifiedDot />}
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-semibold text-[#6B6B6B]">Thông số phần cứng / Hiệu năng</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3.5 px-4 space-y-1.5">
                        {p.specs.map((s, idx) => (
                          <div key={idx} className="text-xs">
                            <span className="text-[#6B6B6B]">{sanitizeText(language === 'en' ? translateTextValue(s.label) : s.label)}:</span>{' '}
                            <strong className="text-[#111111]">
                              {sanitizeText(language === 'en' ? translateTextValue(s.value) : s.value)}
                              {isTextUnverified(s.value) && <UnverifiedDot />}
                            </strong>
                          </div>
                        ))}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 px-4 font-semibold text-[#6B6B6B]">Hành động</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-4 px-4">
                        <Magnet strength={0.22}>
                          <button
                            type="button"
                            onClick={() => {
                              setIsCompareDrawerOpen(false);
                              onRequestTrial(p.name);
                            }}
                            className="px-4 py-2 bg-[#111111] text-white rounded-full text-xs font-medium hover:bg-[#222222] cursor-pointer"
                          >
                            Đăng ký giải pháp này
                          </button>
                        </Magnet>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
