import React from 'react';
import { ProductItem } from '../types';
import { isTextUnverified } from '../data/facts';
import { SpotlightCard, Magnet, UnverifiedDot } from './react-bits';
import { useLanguage, translateTextValue } from '../context/LanguageContext';
import { isProductNew, PRICE_TYPE_LABELS, sanitizeText } from '../services/api';
import { renderProductIcon } from '../utils/productIcons';
import {
  Check,
  ShieldCheck,
  Sparkles,
  Calculator,
  ArrowUpRight,
  Eye,
} from 'lucide-react';

interface ProductCardProps {
  product: ProductItem;
  onViewDetail?: (product: ProductItem) => void;
  onCalculatePricing?: (product: ProductItem) => void;
  onRequestTrial?: (productName: string) => void;
  isSelectedForCompare?: boolean;
  onToggleCompare?: (id: string) => void;
  disableCompareCheckbox?: boolean;
  isPreview?: boolean;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onViewDetail,
  onCalculatePricing,
  onRequestTrial,
  isSelectedForCompare = false,
  onToggleCompare,
  disableCompareCheckbox = false,
  isPreview = false,
  compact = false,
}) => {
  const { language, t } = useLanguage();

  const resolvedPriceType = product.priceType || product.priceStatus || 'reference';
  const isContactPrice = resolvedPriceType === 'contact';
  const showNewBadge = isPreview
    ? Boolean(product.isNew)
    : isProductNew(product);

  const displayName = sanitizeText(
    language === 'en' && product.nameEn ? product.nameEn : product.name
  );
  const displayTagline = sanitizeText(product.tagline);
  const displayDesc = sanitizeText(
    compact ? product.shortDesc || product.fullDesc : product.fullDesc || product.shortDesc
  );
  const displaySlugOrCode = sanitizeText(product.slug || product.codeName);
  const displayCategoryName = sanitizeText(
    language === 'en' ? translateTextValue(product.categoryName) : product.categoryName
  );
  const displayPricingUnit = sanitizeText(
    language === 'en' ? translateTextValue(product.pricingUnit) : product.pricingUnit
  );
  const displayPriceNote = sanitizeText(product.priceNote);

  const visibleFeatures = (product.features || []).slice(0, 3).map((f) => sanitizeText(f));
  const visibleSpecs = (product.specs || []).slice(0, compact ? 2 : 4);

  const priceTypeBadgeText =
    resolvedPriceType === 'official'
      ? t(PRICE_TYPE_LABELS.official, 'List Price')
      : resolvedPriceType === 'reference'
      ? t(PRICE_TYPE_LABELS.reference, 'Reference Price')
      : t('Liên hệ', 'Contact');

  const priceTypeBadgeClass =
    resolvedPriceType === 'official'
      ? 'text-[#0B5CD5] bg-[#0B5CD5]/10 border-[#0B5CD5]/25'
      : resolvedPriceType === 'reference'
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : 'text-amber-700 bg-amber-50 border-amber-200';

  const handleCardClick = () => {
    if (!isPreview && onViewDetail) {
      onViewDetail(product);
    }
  };

  return (
    <SpotlightCard
      onClick={handleCardClick}
      className={`bg-white/85 backdrop-blur-[12px] rounded-3xl ${
        compact ? 'p-6' : 'p-7 sm:p-8'
      } border transition-all duration-300 flex flex-col justify-between relative group ${
        isPreview ? '' : 'cursor-pointer'
      } h-full ${
        isSelectedForCompare
          ? 'border-[#0055A5] ring-2 ring-[#0055A5]/20 shadow-lg'
          : 'border-[#E7E7E4]/90 hover:border-[#0055A5]/50 shadow-xs hover:shadow-md'
      }`}
    >
      {/* Top Section */}
      <div>
        {/* Header Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#0055A5]/10 text-[#0055A5] flex items-center justify-center shrink-0">
              {renderProductIcon(product.iconKey, 'w-4 h-4')}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#0055A5]/10 text-[#0055A5]">
              {displayCategoryName}
            </span>
            {displaySlugOrCode && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#F3F2EF] text-[#6B6B6B] max-w-[160px] truncate">
                {displaySlugOrCode}
              </span>
            )}
            {showNewBadge && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500 text-white flex items-center gap-1 shadow-2xs">
                <Sparkles className="w-3 h-3" />
                <span>{t('Mới', 'New')}</span>
              </span>
            )}
            {product.isPopular && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#ED1B24]/10 text-[#ED1B24] flex items-center gap-1">
                <span>{t('Chủ lực', 'Popular')}</span>
              </span>
            )}
          </div>

          {/* Compare Checkbox */}
          {onToggleCompare && !isPreview && (
            <label
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 text-xs font-medium text-[#6B6B6B] hover:text-[#111111] cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={isSelectedForCompare}
                onChange={() => onToggleCompare(product.id)}
                disabled={!isSelectedForCompare && disableCompareCheckbox}
                className="rounded border-[#E7E7E4] text-[#0055A5] focus:ring-[#0055A5]"
              />
              <span>{t('So sánh', 'Compare')}</span>
            </label>
          )}
        </div>

        {/* Title & Tagline */}
        <div className="flex items-start justify-between gap-3 relative z-10">
          <h2
            className={`${
              compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
            } font-bold text-[#111111] tracking-tight group-hover:text-[#0055A5] transition-colors break-words`}
          >
            {displayName}
          </h2>
          {!isPreview && onViewDetail && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0055A5] bg-[#0055A5]/8 px-2.5 py-1 rounded-full shrink-0 group-hover:bg-[#0055A5] group-hover:text-white transition-colors">
              <Eye className="w-3.5 h-3.5" />
              <span>{t('Chi tiết', 'Details')}</span>
            </span>
          )}
        </div>

        {displayTagline && (
          <p className="text-sm font-medium text-[#0055A5] mt-1 relative z-10 break-words">
            {displayTagline}
          </p>
        )}

        {displayDesc && (
          <p className="text-sm text-[#6B6B6B] mt-3 leading-relaxed relative z-10 break-words">
            {displayDesc}
          </p>
        )}

        {/* Core Features List */}
        {visibleFeatures.length > 0 && (
          <div className="mt-5 space-y-2 relative z-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#111111] block">
              {t('Tính năng kỹ thuật cốt lõi:', 'Core Features:')}
            </span>
            {visibleFeatures.map((feat, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-[#111111]"
              >
                <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5" />
                </div>
                <span className="leading-snug break-words">
                  {feat}
                  {isTextUnverified(feat) && <UnverifiedDot />}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Technical Specs Grid */}
        {!compact && visibleSpecs.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#E7E7E4]/80 grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
            {visibleSpecs.map((spec, index) => (
              <div key={index} className="bg-[#F3F2EF]/80 rounded-xl p-3">
                <span className="text-[11px] text-[#6B6B6B] block">
                  {sanitizeText(
                    language === 'en' ? translateTextValue(spec.label) : spec.label
                  )}
                </span>
                <span className="text-xs font-semibold text-[#111111] mt-0.5 block">
                  {sanitizeText(
                    language === 'en' ? translateTextValue(spec.value) : spec.value
                  )}
                  {isTextUnverified(spec.value) && <UnverifiedDot />}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Section: Compliance, Pricing & Actions */}
      <div className="mt-6 pt-5 border-t border-[#E7E7E4] relative z-10">
        {!compact && (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs">
            {product.compliance && product.compliance.length > 0 && (
              <div className="flex items-center gap-1.5 text-[#6B6B6B]">
                <ShieldCheck className="w-4 h-4 text-[#0055A5]" />
                <span>{t('Chứng nhận:', 'Compliance:')}</span>
                <div className="flex flex-wrap gap-1">
                  {product.compliance.map((c, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-[#F3F2EF] rounded text-[11px] font-medium text-[#111111]"
                    >
                      {sanitizeText(c)}
                      {isTextUnverified(c) && <UnverifiedDot />}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {product.sla && (
              <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                SLA: {sanitizeText(product.sla)}
                {isTextUnverified(product.sla) && <UnverifiedDot />}
              </span>
            )}
          </div>
        )}

        {/* Price & Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F7F7F5] p-4 rounded-2xl border border-[#E7E7E4]/60">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`text-[11px] font-semibold border px-2 py-0.5 rounded-md ${priceTypeBadgeClass}`}
              >
                {priceTypeBadgeText}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1.5 min-w-0 whitespace-nowrap">
              {isContactPrice ? (
                <span className="text-base sm:text-lg font-bold text-[#111111]">
                  {t('Liên hệ báo giá', 'Contact for Quote')}
                </span>
              ) : (
                <>
                  <span className="text-lg font-bold text-[#111111] font-mono tabular-nums shrink-0">
                    {t('Từ', 'From')} {sanitizeText(product.startingPrice)}
                    {isTextUnverified(product.startingPrice) && <UnverifiedDot />}
                  </span>
                  {displayPricingUnit && (
                    <span className="text-xs text-[#6B6B6B] truncate min-w-0">
                      {displayPricingUnit}
                    </span>
                  )}
                </>
              )}
            </div>
            {displayPriceNote && !isContactPrice && (
              <p className="text-[11px] text-[#6B6B6B] mt-0.5 truncate">
                {displayPriceNote}
              </p>
            )}
          </div>

          <div
            className="flex flex-wrap items-center gap-2 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {onViewDetail && (
              <Magnet strength={0.2}>
                <button
                  type="button"
                  onClick={() => !isPreview && onViewDetail(product)}
                  className="px-3.5 py-2.5 bg-white hover:bg-[#F3F2EF] text-[#0055A5] border border-[#0055A5]/30 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{t('Xem chi tiết', 'Details')}</span>
                </button>
              </Magnet>
            )}
            {!compact && onCalculatePricing && (
              <Magnet strength={0.2}>
                <button
                  type="button"
                  onClick={() => !isPreview && onCalculatePricing(product)}
                  className="px-3.5 py-2.5 bg-white hover:bg-[#F3F2EF] text-[#111111] border border-[#E7E7E4] rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5 text-[#0055A5]" />
                  <span>{t('Dự toán', 'Estimate')}</span>
                </button>
              </Magnet>
            )}
            {onRequestTrial && (
              <Magnet strength={0.22}>
                <button
                  type="button"
                  onClick={() => !isPreview && onRequestTrial(product.name)}
                  className="px-4 py-2.5 bg-[#111111] hover:bg-[#222222] text-white rounded-full text-xs font-medium flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                >
                  <span>{t('Dùng thử 7 ngày', 'Free 7-Day Trial')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </Magnet>
            )}
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
};
