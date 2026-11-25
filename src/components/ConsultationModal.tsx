import React, { useState } from 'react';
import { X, CheckCircle2, Send, Building, Phone, Mail, User, FileText } from 'lucide-react';
import { PRODUCTS_DATA } from '../data/productsData';
import { useInquiries } from '../context/InquiriesContext';
import { LoadingSpinner } from './LoadingSpinner';
import { FactValue, Magnet } from './react-bits';
import { useLanguage, translateTextValue } from '../context/LanguageContext';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedProduct?: string;
}

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  onClose,
  preselectedProduct
}) => {
  const { language, t } = useLanguage();
  const { addCustomerInquiry } = useInquiries();
  const [companyName, setCompanyName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(preselectedProduct || PRODUCTS_DATA[0].name);
  const [notes, setNotes] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg(t('Vui lòng điền đầy đủ các thông tin bắt buộc (*)', 'Please fill in all required fields (*)'));
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    setTimeout(() => {
      // Generate reference code
      const generatedId = `MBF-${Math.floor(100000 + Math.random() * 900000)}`;
      const matchedProd = PRODUCTS_DATA.find((p) => p.name === selectedProduct) || PRODUCTS_DATA[0];
      addCustomerInquiry({
        ticketId: generatedId,
        companyName: companyName.trim(),
        taxId: taxId.trim(),
        contactName: contactName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        selectedProducts: [selectedProduct],
        totalPostTrialPriceFormatted: matchedProd.startingPrice,
        notes: notes.trim()
      });
      setTicketId(generatedId);
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 450);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setCompanyName('');
    setTaxId('');
    setContactName('');
    setPhone('');
    setEmail('');
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white/90 backdrop-blur-[12px] border border-[#E7E7E4]/80 rounded-3xl max-w-lg w-full p-8 shadow-2xl relative overflow-hidden text-[#111111]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#0055A5]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={handleReset}
          className="absolute top-6 right-6 p-2 rounded-full text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F3F2EF] transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {!isSubmitted ? (
          <div>
            <div className="mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#0055A5]">
                Phòng Kinh doanh Giải pháp số MobiFone
              </span>
              <h3 className="text-2xl font-bold tracking-tight text-[#111111] mt-1">
                Đăng ký Tư vấn & Trải nghiệm
              </h3>
              <p className="text-sm text-[#6B6B6B] mt-1.5 leading-relaxed">
                Chuyên viên giải pháp MobiFone sẽ liên hệ trực tiếp trong vòng 30 phút để khảo sát và thiết kế phương án tối ưu cho quý doanh nghiệp.
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Tên Doanh nghiệp / Tổ chức <span className="text-[#ED1B24]">*</span>
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="VD: Công ty Cổ phần Công nghệ An Phú"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F3F2EF] border border-[#E7E7E4] rounded-xl text-sm text-[#111111] placeholder:text-[#6B6B6B]/60 focus:outline-none focus:border-[#0055A5] focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                    Mã số thuế doanh nghiệp
                  </label>
                  <input
                    type="text"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    placeholder="0100123456"
                    className="w-full px-3.5 py-2.5 bg-[#F3F2EF] border border-[#E7E7E4] rounded-xl text-sm text-[#111111] placeholder:text-[#6B6B6B]/60 focus:outline-none focus:border-[#0055A5] focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                    Người phụ trách <span className="text-[#ED1B24]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#F3F2EF] border border-[#E7E7E4] rounded-xl text-sm text-[#111111] placeholder:text-[#6B6B6B]/60 focus:outline-none focus:border-[#0055A5] focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                    Số điện thoại liên hệ <span className="text-[#ED1B24]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0903 xxx xxx"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#F3F2EF] border border-[#E7E7E4] rounded-xl text-sm text-[#111111] placeholder:text-[#6B6B6B]/60 focus:outline-none focus:border-[#0055A5] focus:bg-white transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                    Email công việc <span className="text-[#ED1B24]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contact@company.vn"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#F3F2EF] border border-[#E7E7E4] rounded-xl text-sm text-[#111111] placeholder:text-[#6B6B6B]/60 focus:outline-none focus:border-[#0055A5] focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Giải pháp số quan tâm
                </label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F3F2EF] border border-[#E7E7E4] rounded-xl text-sm text-[#111111] focus:outline-none focus:border-[#0055A5] focus:bg-white transition-all"
                >
                  {PRODUCTS_DATA.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} ({language === 'en' ? translateTextValue(p.categoryName) : p.categoryName})
                    </option>
                  ))}
                  <option value={t('Toàn bộ gói Chuyển đổi số', 'Full Digital Transformation Suite')}>
                    {t('Tư vấn gói giải pháp tổng thể', 'Consult on comprehensive solution suite')}
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Nhu cầu chi tiết hoặc số lượng người dùng
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="VD: Cần triển khai cho 150 nhân sự trong tháng này..."
                  className="w-full px-3.5 py-2 bg-[#F3F2EF] border border-[#E7E7E4] rounded-xl text-sm text-[#111111] placeholder:text-[#6B6B6B]/60 focus:outline-none focus:border-[#0055A5] focus:bg-white transition-all resize-none"
                />
              </div>

              <div className="pt-2">
                {isSubmitting ? (
                  <LoadingSpinner message={t('Đang gửi yêu cầu tư vấn đến hệ thống MobiFone...', 'Sending consultation request to MobiFone system...')} size="md" />
                ) : (
                  <>
                    <Magnet strength={0.22} className="w-full">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 bg-[#111111] hover:bg-[#222222] text-white rounded-full font-medium text-sm flex items-center justify-center gap-2 shadow-sm transition-all animate-pulse-subtle cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>Gửi yêu cầu tư vấn & báo giá</span>
                      </button>
                    </Magnet>
                    <p className="text-center text-[11px] text-[#6B6B6B] mt-2">
                      {t('MobiFone cam kết bảo mật 100% dữ liệu theo tiêu chuẩn', 'MobiFone guarantees 100% data security under')} <FactValue factKey="securityCert" />.
                    </p>
                  </>
                )}
              </div>
            </form>
          </div>
        ) : (
          <div className="py-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-4 animate-in zoom-in duration-300">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-wider text-[#0055A5]">
              Yêu cầu đã được tiếp nhận thành công
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-[#111111] mt-1 mb-2">
              Cảm ơn quý Doanh nghiệp!
            </h3>
            
            <p className="text-sm text-[#6B6B6B] max-w-sm leading-relaxed mb-6">
              {language === 'en' ? (
                <>
                  The registration profile for <strong>{companyName}</strong> has been forwarded directly to the solution specialist in charge of <strong>{selectedProduct}</strong>.
                </>
              ) : (
                <>
                  Hồ sơ đăng ký của <strong>{companyName}</strong> đã được chuyển trực tiếp tới chuyên viên phụ trách giải pháp <strong>{selectedProduct}</strong>.
                </>
              )}
            </p>

            <div className="w-full bg-[#F3F2EF] border border-[#E7E7E4] rounded-2xl p-4 mb-6 text-left text-xs flex flex-col gap-2">
              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">Mã tiếp nhận hồ sơ:</span>
                <span className="font-mono font-bold text-[#111111]">{ticketId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">Thời gian phản hồi dự kiến:</span>
                <span className="font-semibold text-emerald-700">Trước 30 phút</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">Đường dây hỗ trợ khẩn cấp:</span>
                <span className="font-semibold text-[#0055A5]">0936 110 116</span>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-[#111111] text-white rounded-full text-sm font-medium hover:bg-[#222222] transition-all"
            >
              Hoàn tất & Quay lại trang
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
