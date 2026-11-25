import React from 'react';
import { ViewMode } from '../types';
import { ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FACTS } from '../data/facts';
import { FactValue } from './react-bits';

interface FooterProps {
  onNavigate: (view: ViewMode) => void;
  onRequestConsultation: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onRequestConsultation }) => {
  const { t } = useLanguage();

  return (
    <footer className="w-full bg-white/80 backdrop-blur-xl border-t border-[#0B5CD5]/12 mt-auto pt-16 pb-12 relative z-10">
      <div className="max-w-[1280px] mx-auto px-6 md:px-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#0B5CD5]/12">
          
          {/* Brand & Division Info */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <div className="flex items-center">
              <img
                src="/assets/MobiFone_logo.svg"
                alt="MobiFone"
                className="h-5 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-[#475569] leading-relaxed max-w-sm">
              {t(
                'Phòng Kinh doanh Giải pháp số — Tổng công ty Viễn thông MobiFone.',
                'Digital Solutions Business Division — MobiFone Telecommunications Corporation.'
              )}
            </p>
            <div className="flex items-center gap-2 text-xs text-[#475569] pt-2">
              <ShieldCheck className="w-4 h-4 text-[#0B5CD5] shrink-0" />
              <span>
                {t('Tiêu chuẩn an toàn thông tin ', '')}
                <FactValue factKey="securityCert" />
                {t(
                  ` & ${FACTS.dataCenterStandard.valueVi}`,
                  ` Information Security & ${FACTS.dataCenterStandard.valueEn}`
                )}
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 md:col-start-6 flex flex-col gap-3">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#0A1F44]">
              {t('Sản phẩm', 'Products')}
            </span>
            <button onClick={() => onNavigate('products')} className="text-left text-sm text-[#475569] hover:text-[#0B5CD5] transition-colors">
              MobiFone Smart Cloud
            </button>
            <button onClick={() => onNavigate('products')} className="text-left text-sm text-[#475569] hover:text-[#0B5CD5] transition-colors">
              MobiFone e-Contract
            </button>
            <button onClick={() => onNavigate('products')} className="text-left text-sm text-[#475569] hover:text-[#0B5CD5] transition-colors">
              MobiFone AI Voicebot
            </button>
            <button onClick={() => onNavigate('products')} className="text-left text-sm text-[#475569] hover:text-[#0B5CD5] transition-colors">
              MobiFone SOC 24/7
            </button>
          </div>

          {/* Tools & Discovery */}
          <div className="md:col-span-2 flex flex-col gap-3">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#0A1F44]">
              {t('Công cụ doanh nghiệp', 'Enterprise Tools')}
            </span>
            <button onClick={() => onNavigate('search')} className="text-left text-sm text-[#475569] hover:text-[#0B5CD5] transition-colors">
              {t('Hỗ trợ các giải pháp', 'Solution Advisor')}
            </button>
            <button onClick={() => onNavigate('pricing')} className="text-left text-sm text-[#475569] hover:text-[#0B5CD5] transition-colors">
              {t('Tính toán chi phí & Báo giá', 'Cost Calculator & Quotes')}
            </button>
            <button onClick={() => onNavigate('login')} className="text-left text-sm text-[#475569] hover:text-[#0B5CD5] transition-colors">
              {t('Cổng khách hàng doanh nghiệp', 'Enterprise Client Portal')}
            </button>
            <button onClick={() => onRequestConsultation()} className="text-left text-sm text-[#475569] hover:text-[#0B5CD5] transition-colors">
              {t('Đăng ký tư vấn & báo giá', 'Request Consultation & Quote')}
            </button>
          </div>

          {/* Contact & Support */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#0A1F44]">
              {t('Liên hệ kinh doanh', 'Sales & Support Contact')}
            </span>
            <div className="flex items-start gap-2.5 text-sm text-[#475569]">
              <MapPin className="w-4 h-4 text-[#0B5CD5] shrink-0 mt-0.5" />
              <span>
                {t(
                  'Tòa nhà MobiFone, đường Thành Thái, Phường 14, Quận 10, TP. Hồ Chí Minh',
                  'MobiFone Building, Thanh Thai St., Ward 14, District 10, Ho Chi Minh City'
                )}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-[#475569]">
              <Phone className="w-4 h-4 text-[#0B5CD5] shrink-0" />
              <span>
                {t('Hotline Doanh nghiệp:', 'Enterprise Hotline:')}{' '}
                <strong className="text-[#0A1F44]">0936 110 116</strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-[#475569]">
              <Mail className="w-4 h-4 text-[#0B5CD5] shrink-0" />
              <span>kinhdoanh.giaiphapso@mobifone.vn</span>
            </div>
          </div>
        </div>

        {/* Quiet Sub-footer */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[#475569]">
          <div>
            © {new Date().getFullYear()} MobiFone Digital Solutions.{' '}
            {t(
              'Bản quyền thuộc Tổng công ty Viễn thông MobiFone.',
              'All rights reserved by MobiFone Telecommunications Corporation.'
            )}
          </div>
          <div className="flex items-center gap-6">
            <span className="hover:text-[#0B5CD5] cursor-pointer">{t('Chính sách bảo mật', 'Privacy Policy')}</span>
            <span className="hover:text-[#0B5CD5] cursor-pointer">{t('Điều khoản dịch vụ', 'Terms of Service')}</span>
            <span className="hover:text-[#0B5CD5] cursor-pointer">{t('Cam kết SLA', 'SLA Guarantee')}</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
