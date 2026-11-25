import React, { useState, useEffect } from 'react';
import { 
  Building, 
  Phone, 
  Mail, 
  User, 
  FileText, 
  Send, 
  CheckCircle2, 
  ShieldCheck, 
  Clock, 
  Headphones, 
  Sparkles, 
  ArrowLeft, 
  ChevronRight,
  Layers,
  Briefcase,
  Check,
  CheckSquare2,
  Boxes,
  Receipt,
  Calendar
} from 'lucide-react';
import { PRODUCTS_DATA } from '../data/productsData';
import { isTextUnverified } from '../data/facts';
import { ViewMode } from '../types';
import { FactValue, UnverifiedDot } from '../components/react-bits';
import { ScrollReveal } from '../components/ScrollReveal';
import { BlurText, ShinyText, CountUp, Magnet } from '../components/react-bits';
import { useInquiries } from '../context/InquiriesContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useLanguage, translateTextValue } from '../context/LanguageContext';

interface ConsultationViewProps {
  preselectedProduct?: string;
  onNavigate: (view: ViewMode) => void;
}

const PROVINCE_CITIES_MAP: Record<string, string[]> = {
  'TP. Hồ Chí Minh': [
    'Khu vực trung tâm TP.HCM',
    'TP. Thủ Đức',
    'TP. Thủ Dầu Một',
    'TP. Dĩ An',
    'TP. Thuận An',
    'TP. Tân Uyên',
    'TP. Bến Cát',
    'TP. Vũng Tàu',
    'TP. Bà Rịa',
    'TP. Phú Mỹ',
    'Khu vực khác'
  ],
  'Hà Nội': [
    'Khu vực Nội thành (Hoàn Kiếm, Ba Đình, Cầu Giấy, Đống Đa...)',
    'Khu vực Tây Hồ / Nam - Bắc Từ Liêm / Hà Đông',
    'Khu vực Long Biên / Gia Lâm / Đông Anh',
    'Thị xã Sơn Tây & Khu Công nghệ cao Hòa Lạc',
    'Khu vực khác'
  ],
  'Đà Nẵng': [
    'Khu vực trung tâm Đà Nẵng (Hải Châu, Sơn Trà, Thanh Khê...)',
    'TP. Tam Kỳ',
    'TP. Hội An',
    'Thị xã Điện Bàn',
    'Khu kinh tế mở Chu Lai - Núi Thành',
    'Khu vực khác'
  ],
  'Hải Phòng': [
    'Khu vực trung tâm Hải Phòng (Hồng Bàng, Ngô Quyền, Lê Chân...)',
    'TP. Thủy Nguyên',
    'TP. Hải Dương',
    'TP. Chí Linh',
    'Thị xã Kinh Môn',
    'Khu vực khác'
  ],
  'Cần Thơ': [
    'Khu vực trung tâm Cần Thơ (Ninh Kiều, Cái Răng, Bình Thủy...)',
    'TP. Sóc Trăng',
    'TP. Vị Thanh',
    'TP. Ngã Bảy',
    'Thị xã Vĩnh Châu / Ngã Năm',
    'Khu vực khác'
  ],
  'Huế': [
    'Quận Thuận Hóa',
    'Quận Phú Xuân',
    'Thị xã Hương Thủy',
    'Thị xã Hương Trà',
    'Thị xã Phong Điền',
    'Khu vực khác'
  ],
  'An Giang': [
    'TP. Long Xuyên',
    'TP. Rạch Giá',
    'TP. Phú Quốc',
    'TP. Châu Đốc',
    'TP. Hà Tiên',
    'Thị xã Tân Châu',
    'Khu vực khác'
  ],
  'Bắc Ninh': [
    'TP. Bắc Ninh',
    'TP. Bắc Giang',
    'TP. Từ Sơn',
    'Thị xã Việt Yên',
    'Thị xã Thuận Thành',
    'Thị xã Quế Võ',
    'Khu vực khác'
  ],
  'Cà Mau': [
    'TP. Cà Mau',
    'TP. Bạc Liêu',
    'Thị xã Giá Rai',
    'Khu vực Năm Căn / Sông Đốc',
    'Khu vực khác'
  ],
  'Cao Bằng': [
    'TP. Cao Bằng',
    'Khu vực Trùng Khánh / Quảng Hòa',
    'Khu vực Hòa An / Nguyên Bình',
    'Khu vực khác'
  ],
  'Đắk Lắk': [
    'TP. Buôn Ma Thuột',
    'TP. Tuy Hòa',
    'Thị xã Buôn Hồ',
    'Thị xã Sông Cầu',
    'Thị xã Đông Hòa',
    'Khu vực khác'
  ],
  'Điện Biên': [
    'TP. Điện Biên Phủ',
    'Thị xã Mường Lay',
    'Khu vực Tuần Giáo / Điện Biên',
    'Khu vực khác'
  ],
  'Đồng Nai': [
    'TP. Biên Hòa',
    'TP. Long Khánh',
    'TP. Đồng Xoài',
    'Thị xã Phước Long',
    'Thị xã Bình Long',
    'Thị xã Chơn Thành',
    'Khu vực Long Thành / Nhơn Trạch',
    'Khu vực khác'
  ],
  'Đồng Tháp': [
    'TP. Cao Lãnh',
    'TP. Mỹ Tho',
    'TP. Sa Đéc',
    'TP. Hồng Ngự',
    'TP. Gò Công',
    'Thị xã Cai Lậy',
    'Khu vực khác'
  ],
  'Gia Lai': [
    'TP. Pleiku',
    'TP. Quy Nhơn',
    'Thị xã An Khê',
    'Thị xã Ayun Pa',
    'Thị xã An Nhơn',
    'Thị xã Hoài Nhơn',
    'Khu vực khác'
  ],
  'Hà Tĩnh': [
    'TP. Hà Tĩnh',
    'Thị xã Hồng Lĩnh',
    'Thị xã Kỳ Anh',
    'Khu vực Nghi Xuân / Cẩm Xuyên',
    'Khu vực khác'
  ],
  'Hưng Yên': [
    'TP. Hưng Yên',
    'TP. Thái Bình',
    'Thị xã Mỹ Hào',
    'Khu vực Văn Giang / Văn Lâm / Yên Mỹ',
    'Khu vực khác'
  ],
  'Khánh Hòa': [
    'TP. Nha Trang',
    'TP. Cam Ranh',
    'TP. Phan Rang - Tháp Chàm',
    'Thị xã Ninh Hòa',
    'Khu vực Cam Lâm / Diên Khánh / Vạn Ninh',
    'Khu vực khác'
  ],
  'Lai Châu': [
    'TP. Lai Châu',
    'Khu vực Tam Đường / Phong Thổ',
    'Khu vực Tân Uyên / Than Uyên',
    'Khu vực khác'
  ],
  'Lâm Đồng': [
    'TP. Đà Lạt',
    'TP. Bảo Lộc',
    'TP. Phan Thiết',
    'TP. Gia Nghĩa',
    'Thị xã La Gi',
    'Khu vực Đức Trọng / Di Linh',
    'Khu vực khác'
  ],
  'Lạng Sơn': [
    'TP. Lạng Sơn',
    'Khu vực Hữu Lũng / Chi Lăng',
    'Khu vực Cao Lộc / Đồng Đăng',
    'Khu vực khác'
  ],
  'Lào Cai': [
    'TP. Lào Cai',
    'TP. Yên Bái',
    'Thị xã Sa Pa',
    'Thị xã Nghĩa Lộ',
    'Khu vực Bảo Thắng / Bát Xát',
    'Khu vực khác'
  ],
  'Nghệ An': [
    'TP. Vinh',
    'TP. Cửa Lò',
    'Thị xã Hoàng Mai',
    'Thị xã Thái Hòa',
    'Khu vực Diễn Châu / Nghi Lộc',
    'Khu vực khác'
  ],
  'Ninh Bình': [
    'TP. Hoa Lư (Ninh Bình)',
    'TP. Nam Định',
    'TP. Phủ Lý',
    'TP. Tam Điệp',
    'Thị xã Duy Tiên',
    'Thị xã Kim Bảng',
    'Khu vực khác'
  ],
  'Phú Thọ': [
    'TP. Việt Trì',
    'TP. Vĩnh Yên',
    'TP. Phúc Yên',
    'TP. Hòa Bình',
    'Thị xã Phú Thọ',
    'Khu vực khác'
  ],
  'Quảng Ngãi': [
    'TP. Quảng Ngãi',
    'TP. Kon Tum',
    'Thị xã Đức Phổ',
    'Khu kinh tế Dung Quất - Bình Sơn',
    'Khu vực khác'
  ],
  'Quảng Ninh': [
    'TP. Hạ Long',
    'TP. Móng Cái',
    'TP. Cẩm Phả',
    'TP. Uông Bí',
    'TP. Đông Triều',
    'Thị xã Quảng Yên',
    'Đặc khu Vân Đồn',
    'Khu vực khác'
  ],
  'Quảng Trị': [
    'TP. Đông Hà',
    'TP. Đồng Hới',
    'Thị xã Quảng Trị',
    'Thị xã Ba Đồn',
    'Khu vực Lao Bảo - Hướng Hóa',
    'Khu vực khác'
  ],
  'Sơn La': [
    'TP. Sơn La',
    'Thị xã Mộc Châu',
    'Khu vực Mai Sơn / Yên Châu',
    'Khu vực khác'
  ],
  'Tây Ninh': [
    'TP. Tây Ninh',
    'TP. Tân An',
    'Thị xã Hòa Thành',
    'Thị xã Trảng Bàng',
    'Thị xã Kiến Tường',
    'Khu vực Đức Hòa / Bến Lức / Cần Giuộc',
    'Khu vực khác'
  ],
  'Thái Nguyên': [
    'TP. Thái Nguyên',
    'TP. Sông Công',
    'TP. Phổ Yên',
    'TP. Bắc Kạn',
    'Khu vực Phú Bình / Đại Từ',
    'Khu vực khác'
  ],
  'Thanh Hóa': [
    'TP. Thanh Hóa',
    'TP. Sầm Sơn',
    'Thị xã Bỉm Sơn',
    'Thị xã Nghi Sơn',
    'Khu vực Lam Sơn - Sao Vàng',
    'Khu vực khác'
  ],
  'Tuyên Quang': [
    'TP. Tuyên Quang',
    'TP. Hà Giang',
    'Khu vực Sơn Dương / Yên Sơn',
    'Khu vực Bắc Quang / Vị Xuyên',
    'Khu vực khác'
  ],
  'Vĩnh Long': [
    'TP. Vĩnh Long',
    'TP. Bến Tre',
    'TP. Trà Vinh',
    'Thị xã Bình Minh',
    'Thị xã Duyên Hải',
    'Khu vực khác'
  ]
};

export const ConsultationView: React.FC<ConsultationViewProps> = ({
  preselectedProduct,
  onNavigate
}) => {
  const { language, t } = useLanguage();
  const { addCustomerInquiry } = useInquiries();
  const [companyName, setCompanyName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [contactName, setContactName] = useState('');
  const [position, setPosition] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [province, setProvince] = useState('TP. Hồ Chí Minh');
  const [city, setCity] = useState(PROVINCE_CITIES_MAP['TP. Hồ Chí Minh'][0]);
  
  // Multi-select solutions state (array of product names)
  const [selectedProducts, setSelectedProducts] = useState<string[]>(
    preselectedProduct ? [preselectedProduct] : [PRODUCTS_DATA[0].name]
  );
  
  const [userScale, setUserScale] = useState('20 - 50 người');
  const [trialDuration, setTrialDuration] = useState('Nhận tư vấn chuyên sâu & Báo giá chính thức');
  const [notes, setNotes] = useState('');
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleProvinceChange = (newProvince: string) => {
    setProvince(newProvince);
    const availableCities = PROVINCE_CITIES_MAP[newProvince] || ['Khu vực trung tâm'];
    setCity(availableCities[0]);
  };

  // Sync if preselectedProduct changes from outside
  useEffect(() => {
    if (preselectedProduct) {
      setSelectedProducts((prev) => 
        prev.includes(preselectedProduct) ? prev : [preselectedProduct, ...prev]
      );
    }
  }, [preselectedProduct]);

  // Toggle individual product selection
  const handleToggleProduct = (productName: string) => {
    setSelectedProducts((prev) => {
      if (prev.includes(productName)) {
        if (prev.length === 1) {
          setErrorMsg(t('Vui lòng chọn ít nhất 1 giải pháp để đăng ký tư vấn.', 'Please select at least 1 solution to register for consultation.'));
          return prev;
        }
        setErrorMsg('');
        return prev.filter((p) => p !== productName);
      } else {
        setErrorMsg('');
        return [...prev, productName];
      }
    });
  };

  // Select all products
  const handleSelectAll = () => {
    setSelectedProducts(PRODUCTS_DATA.map((p) => p.name));
    setErrorMsg('');
  };

  // Quick preset combos
  const handleSelectCombo = (type: 'digital-office' | 'infrastructure') => {
    if (type === 'digital-office') {
      const officeProducts = PRODUCTS_DATA.filter((p) => p.category === 'office' || p.category === 'ai').map((p) => p.name);
      setSelectedProducts(officeProducts);
    } else if (type === 'infrastructure') {
      const infraProducts = PRODUCTS_DATA.filter((p) => p.category === 'cloud' || p.category === 'security').map((p) => p.name);
      setSelectedProducts(infraProducts);
    }
    setErrorMsg('');
  };

  // Full product objects of currently selected solutions
  const selectedProductObjects = PRODUCTS_DATA.filter((p) => selectedProducts.includes(p.name));

  const formatVND = (amount: number): string => {
    return new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(amount) + t(' VNĐ', ' VND');
  };

  const parsePriceNumber = (priceStr: string): number => {
    const digits = String(priceStr || '').replace(/[^\d]/g, '');
    return parseInt(digits, 10) || 0;
  };

  const totalPricedEstimate = selectedProductObjects.reduce(
    (acc, prod) => acc + parsePriceNumber(prod.startingPrice),
    0
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg(t('Vui lòng điền đầy đủ các thông tin bắt buộc (*)', 'Please fill in all required fields (*)'));
      return;
    }

    if (selectedProducts.length === 0) {
      setErrorMsg(t('Vui lòng chọn ít nhất 1 giải pháp cần tư vấn (*)', 'Please select at least 1 solution for consultation (*)'));
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    setTimeout(() => {
      const generatedTicket = `MBF-REQ-${Math.floor(100000 + Math.random() * 900000)}`;
      addCustomerInquiry({
        ticketId: generatedTicket,
        companyName: companyName.trim(),
        taxId: taxId.trim(),
        contactName: contactName.trim(),
        position: position.trim(),
        phone: phone.trim(),
        email: email.trim(),
        province: `${city} - ${province}`,
        selectedProducts,
        userScale,
        trialDuration,
        totalPostTrialPriceFormatted:
          totalPricedEstimate > 0 ? formatVND(totalPricedEstimate) : t('Chờ báo giá', 'Pending Quote'),
        notes: notes.trim()
      });
      setTicketId(generatedTicket);
      setIsSubmitting(false);
      setIsSubmitted(true);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }, 450);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setCompanyName('');
    setTaxId('');
    setContactName('');
    setPosition('');
    setPhone('');
    setEmail('');
    setSelectedProducts([PRODUCTS_DATA[0].name]);
    setNotes('');
    setErrorMsg('');
  };

  return (
    <div className="w-full min-h-screen pt-28 pb-24 px-6 md:px-8 max-w-[1280px] mx-auto">
      
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-[#6B6B6B] mb-8">
        <button 
          onClick={() => onNavigate('home')} 
          className="hover:text-[#111111] transition-colors flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Trang chủ</span>
        </button>
        <ChevronRight className="w-3 h-3 text-[#E7E7E4]" />
        <button 
          onClick={() => onNavigate('products')} 
          className="hover:text-[#111111] transition-colors cursor-pointer"
        >
          Sản phẩm & Giải pháp
        </button>
        <ChevronRight className="w-3 h-3 text-[#E7E7E4]" />
        <span className="text-[#0055A5] font-bold">Đăng kí tư vấn & báo giá</span>
      </div>

      {/* Page Header */}
      <ScrollReveal delay={0.05} distance={15}>
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0055A5]/10 border border-[#0055A5]/20 text-[#0055A5] text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <ShinyText text="Cổng Đăng Ký Tư Vấn Giải Pháp Doanh Nghiệp MobiFone" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#111111] mt-1.5">
            <BlurText text="Đăng kí tư vấn & báo giá" />
          </h1>
          <p className="text-base md:text-lg text-[#6B6B6B] mt-4 leading-relaxed">
            Khảo sát nhu cầu chuyên sâu, thiết kế phương án kiến trúc tối ưu và nhận báo giá hệ sinh thái giải pháp số MobiFone cho tổ chức, cơ quan và doanh nghiệp.
          </p>

          {/* Quick Commitments Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/70 border border-[#E7E7E4]/80 shadow-xs">
              <Clock className="w-4 h-4 text-[#0055A5] shrink-0" />
              <div>
                <span className="text-xs font-bold text-[#111111] block">
                  <CountUp to={30} suffix={t(' Phút', ' Mins')} />
                </span>
                <span className="text-[10px] text-[#6B6B6B]">Phản hồi chuyên gia</span>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/70 border border-[#E7E7E4]/80 shadow-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <span className="text-xs font-bold text-[#111111] block">
                  <FactValue factKey="securityCert" />
                </span>
                <span className="text-[10px] text-[#6B6B6B]">An toàn thông tin</span>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/70 border border-[#E7E7E4]/80 shadow-xs">
              <Headphones className="w-4 h-4 text-[#0055A5] shrink-0" />
              <div>
                <span className="text-xs font-bold text-[#111111] block">
                  {t('Hỗ trợ', 'Support')} <CountUp to={24} />/<CountUp to={7} />
                </span>
                <span className="text-[10px] text-[#6B6B6B]">Kỹ sư MobiFone 1:1</span>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/70 border border-[#E7E7E4]/80 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-[#ED1B24] shrink-0" />
              <div>
                <span className="text-xs font-bold text-[#111111] block">
                  TIA-942 Rated 3
                </span>
                <span className="text-[10px] text-[#6B6B6B]">MobiFone Node 3</span>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Main Content Layout */}
      {!isSubmitted ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Comprehensive Registration Form (7 cols) */}
          <div className="lg:col-span-7 bg-white/85 backdrop-blur-[14px] rounded-3xl p-6 sm:p-8 md:p-10 border border-[#E7E7E4]/80 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between pb-6 border-b border-[#E7E7E4]/80 mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">Phiếu thông tin đăng kí</h2>
                <p className="text-xs text-[#6B6B6B] mt-0.5">Vui lòng cung cấp thông tin để chuyên viên giải pháp liên hệ tư vấn và gửi báo giá phù hợp</p>
              </div>
              <span className="text-xs font-medium text-[#ED1B24] bg-red-50 px-2.5 py-1 rounded-full border border-red-100">
                (*) Bắt buộc
              </span>
            </div>

            {errorMsg && (
              <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-600 font-semibold flex items-center gap-2 animate-in fade-in">
                <span>⚠️</span>
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              
              {/* Section 1: Business Information */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0055A5] block mb-3">
                  1. Thông tin Doanh nghiệp / Tổ chức
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Tên Doanh nghiệp / Đơn vị <span className="text-[#ED1B24]">*</span>
                    </label>
                    <div className="relative">
                      <Building className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Công ty Cổ phần / Tập đoàn..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] focus:ring-2 focus:ring-[#0055A5]/10 font-medium"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Mã số thuế (MST)
                    </label>
                    <input
                      type="text"
                      value={taxId}
                      onChange={(e) => setTaxId(e.target.value)}
                      placeholder="0300123456"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] focus:ring-2 focus:ring-[#0055A5]/10 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Tỉnh / Thành phố
                    </label>
                    <select
                      value={province}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] focus:ring-2 focus:ring-[#0055A5]/10 font-medium"
                    >
                      {Object.keys(PROVINCE_CITIES_MAP).map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Thành phố / Khu vực trực thuộc
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] focus:ring-2 focus:ring-[#0055A5]/10 font-medium"
                    >
                      {(PROVINCE_CITIES_MAP[province] || ['Khu vực trung tâm']).map((cityName) => (
                        <option key={cityName} value={cityName}>
                          {cityName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Contact Person */}
              <div className="pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0055A5] block mb-3">
                  2. Thông tin Người liên hệ trực tiếp
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Họ và tên <span className="text-[#ED1B24]">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] focus:ring-2 focus:ring-[#0055A5]/10 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Chức danh / Bộ phận
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        value={position}
                        onChange={(e) => setPosition(e.target.value)}
                        placeholder="Giám đốc CNTT / Trưởng phòng..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] focus:ring-2 focus:ring-[#0055A5]/10 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Số điện thoại di động / Hotline <span className="text-[#ED1B24]">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3.5" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0903 xxx xxx"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] focus:ring-2 focus:ring-[#0055A5]/10 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Email doanh nghiệp <span className="text-[#ED1B24]">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="contact@company.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] focus:ring-2 focus:ring-[#0055A5]/10 font-medium"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Redesigned Multi-Select Solutions Picker */}
              <div className="pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0055A5] block mb-3">
                  3. Nhu cầu Tư vấn & Khảo sát Giải pháp
                </span>

                <div className="space-y-4">
                  {/* Multi-Select Header & Controls */}
                  <div className="bg-[#F7F7F5]/80 p-4 rounded-2xl border border-[#E7E7E4]/90">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#E7E7E4]">
                      <div>
                        <label className="block text-xs font-bold text-[#111111]">
                          Chọn các giải pháp đăng ký tư vấn / báo giá <span className="text-[#ED1B24]">*</span>
                        </label>
                        <span className="text-[11px] text-[#6B6B6B]">
                          Quý khách có thể chọn một hoặc nhiều giải pháp đồng thời theo nhu cầu doanh nghiệp
                        </span>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                        <span className="text-xs font-bold text-[#0055A5] bg-[#0055A5]/10 px-3 py-1 rounded-full border border-[#0055A5]/25 flex items-center gap-1.5">
                          <CheckSquare2 className="w-3.5 h-3.5" />
                          <span>{t('Đã chọn:', 'Selected:')} {selectedProducts.length}</span>
                        </span>
                        <button
                          type="button"
                          onClick={handleSelectAll}
                          className="text-xs font-semibold text-[#0055A5] hover:text-[#003d77] bg-white px-2.5 py-1 rounded-lg border border-[#E7E7E4] transition-colors cursor-pointer shadow-2xs"
                        >
                          Chọn tất cả ({PRODUCTS_DATA.length})
                        </button>
                      </div>
                    </div>

                    {/* Quick Combo Presets */}
                    <div className="flex flex-wrap items-center gap-2 pt-3">
                      <span className="text-[11px] text-[#6B6B6B] font-medium flex items-center gap-1">
                        <Boxes className="w-3.5 h-3.5 text-[#0055A5]" /> Gói đề xuất:
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectCombo('digital-office')}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white hover:bg-[#E7E7E4] text-[#111111] border border-[#E7E7E4] transition-colors cursor-pointer"
                      >
                        Combo Văn phòng số & AI
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectCombo('infrastructure')}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white hover:bg-[#E7E7E4] text-[#111111] border border-[#E7E7E4] transition-colors cursor-pointer"
                      >
                        Combo Hạ tầng Cloud & An toàn thông tin
                      </button>
                    </div>

                    {/* Interactive Grid of Multi-Select Solution Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3.5 max-h-[360px] overflow-y-auto pr-1">
                      {PRODUCTS_DATA.map((prod) => {
                        const isSelected = selectedProducts.includes(prod.name);
                        return (
                          <div
                            key={prod.id}
                            onClick={() => handleToggleProduct(prod.name)}
                            className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 select-none text-left relative ${
                              isSelected
                                ? 'bg-blue-50/80 border-[#0055A5] shadow-xs ring-1 ring-[#0055A5]/30'
                                : 'bg-white border-[#E7E7E4] hover:border-[#0055A5]/40 hover:bg-slate-50/50'
                            }`}
                          >
                            <div className="mt-0.5 shrink-0">
                              <div
                                className={`w-4 h-4 rounded-md flex items-center justify-center transition-all ${
                                  isSelected
                                    ? 'bg-[#0055A5] text-white shadow-2xs'
                                    : 'border border-[#747878]/60 bg-white'
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 justify-between">
                                <h4 className={`text-xs font-bold truncate ${
                                  isSelected ? 'text-[#0055A5]' : 'text-[#111111]'
                                }`}>
                                  {prod.name}
                                </h4>
                                <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm bg-[#F3F2EF] text-[#6B6B6B] shrink-0">
                                  {prod.categoryName}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#6B6B6B] mt-0.5 line-clamp-1">
                                {prod.tagline}
                              </p>
                              
                              <div className="flex items-center justify-between gap-1.5 mt-2 pt-2 border-t border-black/5 text-[11px]">
                                <span className="text-emerald-700 font-bold">7 ngày đầu: 0đ</span>
                                <span className="font-semibold text-[#111111] truncate">
                                  {t('Sau đó:', 'Then:')} {prod.startingPrice}
                                  {isTextUnverified(prod.startingPrice) && <UnverifiedDot />}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                        Quy mô nhân sự / Người dùng
                      </label>
                      <select
                        value={userScale}
                        onChange={(e) => setUserScale(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] font-medium"
                      >
                        <option value="Dưới 20 người">Dưới 20 người</option>
                        <option value="20 - 50 người">20 - 50 người</option>
                        <option value="50 - 200 người">50 - 200 người</option>
                        <option value="Trên 200 người">Trên 200 người (Tập đoàn)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                        Hình thức tư vấn mong muốn
                      </label>
                      <select
                        value={trialDuration}
                        onChange={(e) => setTrialDuration(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] font-medium"
                      >
                        <option value="Nhận tư vấn chuyên sâu & Báo giá chính thức">
                          Nhận tư vấn chuyên sâu & Báo giá chính thức
                        </option>
                        <option value="Khảo sát kiến trúc kỹ thuật & Demo giải pháp">
                          Khảo sát kiến trúc kỹ thuật & Demo giải pháp
                        </option>
                        <option value="Triển khai chính thức theo gói cước niêm yết">
                          Triển khai chính thức theo gói cước niêm yết
                        </option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                        Ghi chú thêm về yêu cầu kỹ thuật hoặc câu hỏi
                      </label>
                      <div className="relative">
                        <FileText className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3.5" />
                        <textarea
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Ví dụ: Cần tích hợp với hệ thống ERP hiện tại, kiểm thử chịu tải hoặc hỗ trợ cài đặt trên hạ tầng riêng..."
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E7E4] bg-white text-sm focus:outline-none focus:border-[#0055A5] focus:ring-2 focus:ring-[#0055A5]/10 resize-none font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Summary Estimation Card */}
                  <div className="bg-gradient-to-r from-blue-50/90 via-sky-50/60 to-indigo-50/80 p-5 rounded-2xl border border-[#0055A5]/25 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#0055A5]/15">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-[#0055A5] text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <Receipt className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#111111]">
                            Tóm tắt chi phí các sản phẩm đã chọn
                          </h4>
                          <span className="text-[11px] text-[#6B6B6B]">
                            Chỉ cộng các sản phẩm có Giá niêm yết hoặc Giá tham khảo
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#0055A5] bg-white px-3 py-1 rounded-full border border-[#0055A5]/25 shrink-0 self-start sm:self-auto">
                        {t('ĐÃ CHỌN:', 'SELECTED:')} {selectedProducts.length} {t('GIẢI PHÁP', 'SOLUTIONS')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3.5 text-xs">
                      <div className="bg-white/90 p-3 rounded-xl border border-[#0055A5]/15">
                        <span className="text-[10px] text-[#6B6B6B] block">7 Ngày Dùng thử POC:</span>
                        <span className="font-extrabold text-emerald-700 text-sm mt-0.5 block">
                          0 VNĐ (Miễn phí)
                        </span>
                        <span className="text-[10px] text-[#6B6B6B]">Hỗ trợ kỹ sư cài đặt 1:1</span>
                      </div>

                      <div className="bg-white/90 p-3 rounded-xl border border-[#0055A5]/15">
                        <span className="text-[10px] text-[#6B6B6B] block">Tổng số giải pháp đã chọn:</span>
                        <span className="font-extrabold text-[#111111] text-sm mt-0.5 block">
                          {selectedProducts.length} {t('giải pháp', 'solutions')}
                        </span>
                        <span className="text-[10px] text-[#6B6B6B]">Triển khai đồng bộ hạ tầng</span>
                      </div>

                      <div className="bg-white/90 p-3 rounded-xl border border-[#0055A5]/15">
                        <span className="text-[10px] text-[#6B6B6B] block">
                          Dự toán tham chiếu (Sau POC):
                        </span>
                        <span className="font-extrabold text-[#0055A5] text-sm mt-0.5 block">
                          {import.meta.env.PROD ? (
                            t('Liên hệ để biết thêm', 'Contact us for details')
                          ) : (
                            <>
                              {totalPricedEstimate > 0 ? `${t('Từ', 'From')} ${formatVND(totalPricedEstimate)}` : t('Liên hệ báo giá', 'Contact for quote')}
                              <UnverifiedDot />
                            </>
                          )}
                        </span>
                        <span className="text-[10px] text-[#6B6B6B]">
                          Theo đơn giá niêm yết tham chiếu
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#0055A5]/10 flex items-start gap-1.5 text-[11px] text-[#6B6B6B] leading-relaxed">
                      <Calendar className="w-3.5 h-3.5 text-[#0055A5] shrink-0 mt-0.5" />
                      <span>Chi phí trên là mức tham khảo khởi điểm hàng tháng; doanh nghiệp được miễn phí 7 ngày đầu trải nghiệm POC trước khi ký hợp đồng chính thức.</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-[#E7E7E4]/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-[#6B6B6B] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {t('MobiFone cam kết bảo mật dữ liệu khảo sát theo chuẩn', 'MobiFone guarantees survey data security under')} <FactValue factKey="securityCert" />.
                  </span>
                </span>

                {isSubmitting ? (
                  <div className="w-full sm:w-auto flex justify-center py-2">
                    <LoadingSpinner message={t('Đang xử lý hồ sơ đăng ký...', 'Processing registration request...')} size="sm" />
                  </div>
                ) : (
                  <Magnet strength={0.25} className="w-full sm:w-auto">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#111111] hover:bg-[#222222] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 animate-pulse-subtle shrink-0 cursor-pointer"
                    >
                      <span>{t('Gửi yêu cầu tư vấn & báo giá', 'Submit Consultation & Quote Request')} ({selectedProducts.length} {t('giải pháp', 'solutions')})</span>
                      <Send className="w-4 h-4" />
                    </button>
                  </Magnet>
                )}
              </div>

            </form>
          </div>

          {/* Right Column: Benefits, Dynamic Selected Products Card, Direct Support (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Card 1: Selected Products Highlight List */}
            <div className="bg-white/85 backdrop-blur-[14px] rounded-3xl p-6 border border-[#E7E7E4]/80 shadow-md">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E7E7E4]/80">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0055A5] block">
                    {t('Gói Giải Pháp Đã Chọn', 'Selected Solution Suite')} ({selectedProducts.length})
                  </span>
                  <span className="text-[11px] text-[#6B6B6B]">
                    Hệ sinh thái giải pháp số MobiFone
                  </span>
                </div>
              </div>

              {/* Scrollable list of chosen products with prices */}
              <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                {selectedProductObjects.map((prod) => (
                  <div key={prod.id} className="p-2.5 rounded-xl bg-[#F7F7F5] border border-[#E7E7E4]/70 text-xs hover:border-[#0055A5]/30 transition-colors">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <div className="w-2 h-2 rounded-full bg-[#0055A5] shrink-0" />
                        <span className="font-bold text-[#111111] truncate">
                          {prod.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-[#0055A5] bg-[#0055A5]/10 px-2 py-0.5 rounded-md shrink-0">
                        {prod.categoryName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-black/5 text-[11px]">
                      <span className="text-[#6B6B6B]">
                        Đơn giá khởi điểm:
                      </span>
                      <span className="font-extrabold text-[#111111]">
                        <span>{prod.startingPrice}</span>{' '}
                        <span>{language === 'en' ? translateTextValue(prod.pricingUnit) : prod.pricingUnit}</span>
                        {isTextUnverified(prod.startingPrice) && <UnverifiedDot />}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-[#E7E7E4]/70 space-y-2.5 text-xs">
                {/* Highlighted Total Box */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/70 border border-[#0055A5]/20 flex items-center justify-between shadow-2xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#0055A5] block">
                      Dự toán tham chiếu (Sau POC)
                    </span>
                    <span className="text-[10px] text-[#6B6B6B]">
                      {selectedProducts.length} {t('giải pháp đã chọn', 'solutions selected')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-sm text-[#0055A5] block">
                      {import.meta.env.PROD ? (
                        t('Liên hệ để biết thêm', 'Contact us for details')
                      ) : (
                        <>
                          {totalPricedEstimate > 0 ? `${t('Từ', 'From')} ${formatVND(totalPricedEstimate)}` : t('Liên hệ báo giá', 'Contact for quote')}
                          <UnverifiedDot />
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[#6B6B6B]">Hỗ trợ kỹ thuật:</span>
                  <span className="font-bold text-emerald-600">Đội kỹ sư 1:1 đồng hành</span>
                </div>
              </div>
            </div>

            {/* Card 2: Enterprise Consultation Privileges */}
            <div className="bg-gradient-to-br from-[#0055A5]/8 via-sky-50 to-white rounded-3xl p-6 border border-[#0055A5]/20 shadow-sm">
              <h4 className="text-sm font-bold text-[#111111] flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-[#0055A5]" />
                <span>Quyền lợi tư vấn giải pháp doanh nghiệp</span>
              </h4>
              <ul className="space-y-2.5 text-xs text-[#111111]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Khảo sát bài toán thực tế và đề xuất phương án kiến trúc phù hợp quy mô doanh nghiệp.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Cung cấp bảng chào giá chính thức theo nhu cầu cấu hình và số lượng thực tế.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Kỹ sư giải pháp MobiFone đồng hành hướng dẫn vận hành và tích hợp kỹ thuật.</span>
                </li>
              </ul>
            </div>

            {/* Card 3: Direct Hotline & Consultation Desk */}
            <div className="bg-white/85 backdrop-blur-[14px] rounded-3xl p-6 border border-[#E7E7E4]/80 shadow-md">
              <h4 className="text-sm font-bold text-[#111111] mb-3 flex items-center gap-2">
                <Headphones className="w-4 h-4 text-[#0055A5]" />
                <span>Đầu mối hỗ trợ doanh nghiệp trực tiếp</span>
              </h4>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[#6B6B6B] block">Tổng đài khách hàng doanh nghiệp toàn quốc:</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-base font-extrabold text-[#0055A5]">1800 1090</span>
                    <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Miễn cước
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[#6B6B6B] block">Email chuyên trách giải pháp số:</span>
                  <span className="font-semibold text-[#111111]">contact-itc@mobifone.vn</span>
                </div>

                <div>
                  <span className="text-[#6B6B6B] block">Trung tâm Giải pháp CNTT MobiFone:</span>
                  <span className="font-medium text-[#111111] leading-relaxed">
                    Tòa nhà MobiFone, đường Thành Thái, Phường 14, Quận 10, TP. Hồ Chí Minh
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* Submission Success Confirmation Screen */
        <ScrollReveal delay={0.05} distance={15}>
          <div className="max-w-2xl mx-auto bg-white/90 backdrop-blur-[16px] rounded-3xl p-8 sm:p-12 border border-[#E7E7E4]/80 shadow-xl text-center">
            
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <span className="text-xs font-bold uppercase tracking-widest text-[#0055A5] block mb-2">
              Tiếp Nhận Hồ Sơ Thành Công
            </span>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Yêu cầu Tư vấn & Báo giá đã được gửi!
            </h2>

            <p className="text-sm text-[#6B6B6B] mt-3 leading-relaxed max-w-lg mx-auto">
              {language === 'en' ? (
                <>
                  MobiFone solution specialist has received your request and will call you at{' '}
                  <strong className="text-[#111111] font-bold">{phone}</strong> within 30 minutes.
                </>
              ) : (
                <>
                  Chuyên viên giải pháp của MobiFone đã tiếp nhận yêu cầu và sẽ gọi điện cho Quý khách theo số điện thoại{' '}
                  <strong className="text-[#111111] font-bold">{phone}</strong> trong vòng 30 phút.
                </>
              )}
            </p>

            {/* Ticket Info Strip */}
            <div className="my-8 p-5 rounded-2xl bg-[#F7F7F5] border border-[#E7E7E4] text-left max-w-lg mx-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#E7E7E4] mb-3">
                <span className="text-xs text-[#6B6B6B] font-medium">Mã phiếu tiếp nhận:</span>
                <span className="font-mono text-sm font-extrabold text-[#0055A5]">{ticketId}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-[#6B6B6B]">Đơn vị đăng ký:</span>
                <span className="font-semibold text-[#111111]">{companyName}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-[#6B6B6B]">Người liên hệ:</span>
                <span className="font-semibold text-[#111111]">{contactName} ({phone})</span>
              </div>
              
              {/* List of registered products with prices */}
              <div className="text-xs py-2.5 border-t border-b border-[#E7E7E4]/60 my-1">
                <span className="text-[#6B6B6B] block mb-2 font-medium">
                  {t('Các gói giải pháp đăng ký', 'Registered solution packages')} ({selectedProducts.length}):
                </span>
                <div className="space-y-1.5">
                  {selectedProductObjects.map((prod) => (
                    <div key={prod.id} className="flex items-center justify-between p-2 rounded-lg bg-white border border-[#E7E7E4] text-[11px]">
                      <div className="flex items-center gap-1.5 truncate pr-2">
                        <span className="text-emerald-600 font-bold">✓</span>
                        <span className="font-bold text-[#111111] truncate">{prod.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] text-[#6B6B6B]">
                          {language === 'en' ? translateTextValue(prod.pricingUnit) : prod.pricingUnit}:
                        </span>
                        <span className="font-bold text-[#0055A5]">
                          {prod.startingPrice}
                          {isTextUnverified(prod.startingPrice) && <UnverifiedDot />}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs py-2 pt-2.5 font-medium mt-1">
                <span className="text-[#111111] font-bold">Dự toán tham chiếu (Sau POC):</span>
                <span className="font-extrabold text-[#0055A5] text-sm">
                  {import.meta.env.PROD ? (
                    t('Liên hệ để biết thêm', 'Contact us for details')
                  ) : (
                    <>
                      {totalPricedEstimate > 0 ? `${t('Từ', 'From')} ${formatVND(totalPricedEstimate)}` : t('Liên hệ báo giá', 'Contact for quote')}
                      <UnverifiedDot />
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Next Steps Guide */}
            <div className="text-left max-w-lg mx-auto mb-8 bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
              <span className="text-xs font-bold text-[#0055A5] block mb-2">Quy trình 3 bước tiếp theo:</span>
              <ol className="text-xs text-[#111111] space-y-1.5 list-decimal pl-4">
                <li>Chuyên viên MobiFone liên hệ trực tiếp xác thực nhu cầu và khảo sát hạ tầng.</li>
                <li>Gửi phương án kiến trúc kỹ thuật và báo giá chính thức qua email.</li>
                <li>Kỹ sư giải pháp hỗ trợ triển khai, cấu hình kỹ thuật và bàn giao tài liệu.</li>
              </ol>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => onNavigate('home')}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#111111] hover:bg-[#222222] text-white text-xs font-bold transition-all shadow-sm active:scale-98 cursor-pointer"
              >
                Về Trang chủ
              </button>
              <button
                onClick={() => onNavigate('products')}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#F3F2EF] hover:bg-[#E7E7E4] text-[#111111] text-xs font-bold transition-colors cursor-pointer"
              >
                Khám phá Giải pháp khác
              </button>
              <button
                onClick={handleReset}
                className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#E7E7E4] hover:bg-[#F3F2EF] text-[#6B6B6B] text-xs font-semibold transition-colors cursor-pointer"
              >
                Đăng ký thêm giải pháp mới
              </button>
            </div>

          </div>
        </ScrollReveal>
      )}

    </div>
  );
};
