import React from 'react';
import { ProductItem } from '../types';
import { X, Check, ShieldCheck, ArrowRight, Server, Cloud, Cpu, Lock } from 'lucide-react';
import { Magnet } from './react-bits';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onRequestTrial: (productName: string) => void;
  onCalculatePricing: (product: ProductItem) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onRequestTrial,
  onCalculatePricing
}) => {
  if (!product) return null;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'cloud':
        return <Cloud className="w-5 h-5 text-[#0055A5]" />;
      case 'office':
        return <Server className="w-5 h-5 text-[#0055A5]" />;
      case 'ai':
        return <Cpu className="w-5 h-5 text-[#0055A5]" />;
      case 'security':
        return <Lock className="w-5 h-5 text-[#0055A5]" />;
      default:
        return <Cloud className="w-5 h-5 text-[#0055A5]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white/90 backdrop-blur-[12px] border border-[#E7E7E4]/80 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative text-[#111111]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Ambient Brand Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#0055A5]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F3F2EF] transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header section */}
        <div className="flex items-center gap-2.5 text-xs text-[#6B6B6B] mb-3">
          {getCategoryIcon(product.category)}
          <span>{product.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span>{product.deploymentMode}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{product.codeName}</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
          {product.name}
        </h2>
        <p className="text-sm font-medium text-[#0055A5] mt-1 mb-4">
          {product.tagline}
        </p>

        <p className="text-sm text-[#6B6B6B] leading-relaxed mb-6">
          {product.fullDesc}
        </p>

        {/* Key Technical Specifications Table */}
        <div className="bg-[#F3F2EF] border border-[#E7E7E4] rounded-2xl p-5 mb-6">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111111] mb-3">
            Thông số kỹ thuật & Cam kết dịch vụ
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {product.specs.map((spec, idx) => (
              <div key={idx} className="flex flex-col py-1 border-b border-[#E7E7E4]/60 last:border-none">
                <span className="text-[#6B6B6B]">{spec.label}</span>
                <span className="font-semibold text-[#111111] mt-0.5">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Core Capabilities */}
        <div className="mb-6">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111111] mb-3">
            Tính năng nổi bật
          </h4>
          <div className="grid grid-cols-1 gap-2.5">
            {product.features.map((feat, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#111111]">
                <div className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance badges */}
        <div className="flex flex-wrap items-center gap-2 mb-8 pt-2">
          <span className="text-xs text-[#6B6B6B]">Tiêu chuẩn tuân thủ:</span>
          {product.compliance.map((item, idx) => (
            <span key={idx} className="text-xs text-[#111111] bg-[#F3F2EF] px-2.5 py-1 rounded-md border border-[#E7E7E4]">
              {item}
            </span>
          ))}
        </div>

        {/* Action strip */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#E7E7E4]">
          <div className="w-full sm:w-auto">
            <span className="text-[11px] text-[#6B6B6B] block">Chi phí khởi điểm</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-[#111111]">{product.startingPrice}</span>
              <span className="text-xs text-[#6B6B6B]">{product.pricingUnit}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Magnet strength={0.2} className="flex-1 sm:flex-none">
              <button
                onClick={() => {
                  onClose();
                  onCalculatePricing(product);
                }}
                className="w-full px-4 py-2.5 bg-[#F3F2EF] hover:bg-[#E7E7E4] text-[#111111] rounded-full text-xs font-semibold transition-colors cursor-pointer"
              >
                Tính chi phí
              </button>
            </Magnet>
            <Magnet strength={0.22} className="flex-1 sm:flex-none">
              <button
                onClick={() => {
                  onClose();
                  onRequestTrial(product.name);
                }}
                className="w-full px-5 py-2.5 bg-[#111111] hover:bg-[#222222] text-white rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all animate-pulse-subtle cursor-pointer"
              >
                <span>Đăng ký dùng thử</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Magnet>
          </div>
        </div>

      </div>
    </div>
  );
};
