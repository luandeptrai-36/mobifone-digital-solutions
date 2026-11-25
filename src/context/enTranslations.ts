import { PRODUCTS_DATA } from '../data/productsData';

// Product names remain consistent across languages
const PRODUCT_NAME_MAP: Record<string, string> = {};
PRODUCTS_DATA.forEach((p) => {
  PRODUCT_NAME_MAP[p.name] = p.name;
});

export const EN_STATIC_DICTIONARY: Record<string, string> = {
  ...PRODUCT_NAME_MAP,

  // ==========================================
  // 1. HEADER, NAVIGATION & AUTH PORTAL
  // ==========================================
  'Trang chủ': 'Home',
  'Sản phẩm': 'Products',
  'Hỗ trợ các giải pháp': 'Solution Advisor',
  'Bảng giá & Dự toán': 'Pricing & Calculator',
  'Đăng kí tư vấn & dùng thử': 'Consultation & Free Trial',
  'Đăng kí tư vấn & báo giá': 'Consultation & Quote',
  'Đăng ký tư vấn & báo giá': 'Request Consultation & Quote',
  'Đăng nhập': 'Sign In',
  'Đăng ký': 'Sign Up',
  'Đăng xuất': 'Sign Out',
  'Tư vấn giải pháp': 'Get Consultation',
  'Tư vấn': 'Consult',
  'Duyệt sản phẩm': 'Approve Products',
  'Quản trị': 'Admin',
  'Quản trị đơn hàng': 'Order Management',
  'Quản trị viên (Admin)': 'Administrator (Admin)',
  'Khách hàng Doanh nghiệp': 'Enterprise Client',
  'Đang xác thực quyền truy cập...': 'Verifying access permissions...',
  'Đang xử lý yêu cầu...': 'Processing request...',
  'Mã phiếu tiếp nhận:': 'Reference Ticket ID:',
  'Liên hệ để biết thêm': 'Contact us for details',
  'Liên hệ báo giá': 'Contact for Quote',
  'Liên hệ': 'Contact us',
  'Chờ báo giá': 'Quote Pending',

  // ==========================================
  // 2. HOME VIEW (HERO, STAGE, TRUST, CATEGORIES, PILLARS, CTA)
  // ==========================================
  'Phòng Kinh doanh Giải pháp số · Tổng công ty Viễn thông MobiFone':
    'Digital Solutions Business Division · MobiFone Telecommunications Corporation',
  'Hạ tầng số đáng tin cậy cho sự bứt phá của doanh nghiệp':
    'Trusted Digital Infrastructure for Enterprise Breakthrough',
  'Cung cấp hệ sinh thái giải pháp công nghệ thông tin toàn diện từ Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3, trí tuệ nhân tạo AI Voice, ký kết hợp đồng số đến an toàn thông tin chuẩn quốc tế.':
    'Delivering a comprehensive enterprise ICT ecosystem spanning Data center certified ANSI/TIA-942 Rated 3, AI Voice intelligence, legally certified eContract signing, and 24/7 cybersecurity.',
  'Khám phá các sản phẩm': 'Explore Solutions',
  'Trung tâm dữ liệu': 'Data Centers',
  'Uptime MobiFone Cloud': 'MobiFone Cloud Uptime SLA',
  'Tỉnh thành phủ sóng': 'Provinces Covered',
  'Kiến trúc Hợp nhất Hệ sinh thái Số': 'Unified Digital Ecosystem Stage',
  'Hợp nhất Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3, trợ lý ảo AI Voice tiếng Việt, văn phòng số MobiFone eContract và trung tâm MobiFone SOC giám sát an toàn thông tin trên một nền tảng duy nhất.':
    'Unifying Data center certified ANSI/TIA-942 Rated 3, Vietnamese AI Voice assistants, MobiFone eContract digital workflows, and MobiFone SOC security monitoring on a single platform.',
  'Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3':
    'Data center certified ANSI/TIA-942 Rated 3',
  'Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3 (MobiFone Node 3)':
    'Data center certified ANSI/TIA-942 Rated 3 (MobiFone Node 3)',
  'TIA-942 Rated 3': 'TIA-942 Rated 3',
  'chuẩn TIA-942 Rated 3': 'certified TIA-942 Rated 3',
  'Hạ tầng máy chủ ảo trên nền OpenStack': 'OpenStack Virtual Server Infrastructure',
  'Cấu hình Gói Cloud 1 mẫu:': 'Sample Cloud 1 Package Spec:',
  'Giọng đọc AI Tiếng Việt tự nhiên & Trợ lý ảo': 'Natural Vietnamese AI Voice & Virtual Assistant',
  'SẴN SÀNG': 'READY',
  'Đang phát giọng đọc AI MobiFone': 'Playing MobiFone AI Voice Sample',
  'Chọn giọng mẫu:': 'Select Voice:',
  'Nữ': 'Female',
  'Nam': 'Male',
  'PHÁP LÝ ĐẦY ĐỦ': 'LEGALLY CERTIFIED',
  'Ký kết hợp đồng điện tử': 'Digital Contract Signing',
  'Ký kết hợp đồng điện tử có tích xanh': 'Verified Blue-Tick Digital Contract Signing',
  'Ký kết hợp đồng điện tử trực tuyến giữa các doanh nghiệp và đối tác trên máy tính và thiết bị di động.':
    'Sign digital contracts online between enterprises and partners across desktop and mobile devices.',
  'Hợp đồng Mua bán Quốc tế': 'International Commercial Contract',
  'Dấu TSA Quốc Gia': 'National TSA Timestamp',
  'Bộ Công Thương cấp phép': 'Licensed by MOIT',
  'LÁ CHẮN BẬT': 'SHIELD ACTIVE',
  'Giám sát và bảo vệ an toàn thông tin': 'Information Security Monitoring & Protection',
  'Tiêu chuẩn quốc tế': 'Global Standard',
  'Đội ngũ chuyên gia ATTT trực 24/7': '24/7 Security Operations Specialists',
  'Cấp độ 4 · NCSC': 'Level 4 · NCSC',
  'NCSC Sync · Cấp độ 4': 'NCSC Sync · Level 4',
  'Tra cứu toàn bộ 16 giải pháp': 'Explore All 16 Enterprise Solutions',

  // Partners & Categories
  'Được tín nhiệm bởi các Tập đoàn, Ngân hàng và Cơ quan đầu ngành':
    'Trusted by Leading Corporations, Commercial Banks, and Government Agencies',
  'EVN Quốc Gia': 'EVN National Power',
  'Bộ Y Tế': 'Ministry of Health',
  'Tập đoàn Hòa Phát': 'Hoa Phat Group',
  'Phân loại Hệ sinh thái Số': 'Digital Ecosystem Directory',
  '4 danh mục giải pháp doanh nghiệp': '4 Enterprise Solution Categories',
  'Mỗi danh mục được bảo trợ bởi Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3, đường truyền cáp quang băng thông rộng và chuyên gia bảo mật hàng đầu MobiFone.':
    'Each category is backed by Data center certified ANSI/TIA-942 Rated 3, high-capacity fiber backbone, and MobiFone security specialists.',
  'Xem tất cả 16 giải pháp': 'View All 16 Solutions',
  '4 Giải pháp': '4 Solutions',
  '01 / HẠ TẦNG ĐÁM MÂY': '01 / CLOUD INFRASTRUCTURE',
  '02 / TRÍ TUỆ NHÂN TẠO': '02 / ARTIFICIAL INTELLIGENCE',
  '03 / VĂN PHÒNG SỐ': '03 / DIGITAL WORKSPACE',
  '04 / AN TOÀN THÔNG TIN': '04 / CYBERSECURITY',
  'Điện toán Đám mây': 'Cloud Computing',
  'Điện toán đám mây': 'Cloud Computing',
  'MobiFone Smart Cloud, MobiFone Virtual Private Cloud, MobiFone Backup & DR và MobiFone Object Storage S3.':
    'MobiFone Smart Cloud, MobiFone Virtual Private Cloud, MobiFone Backup & DR, and MobiFone Object Storage S3.',
  'AI & Trợ lý thông minh': 'AI & Smart Assistants',
  'AI Voice & Tổng đài': 'AI Voice & Contact Center',
  'MobiFone AI Voicebot, MobiFone 3C Contact Center, MobiFone Speech Platform và MobiFone eKYC & AI OCR.':
    'MobiFone AI Voicebot, MobiFone 3C Contact Center, MobiFone Speech Platform, and MobiFone eKYC & AI OCR.',
  'Văn phòng số & Ký số': 'Digital Office & e-Signing',
  'MobiFone e-Contract, MobiFone e-Invoice, MobiFone Smart CA và MobiFone Voice Brandname.':
    'MobiFone e-Contract, MobiFone e-Invoice, MobiFone Smart CA, and MobiFone Voice Brandname.',
  'An ninh mạng & SOC': 'Cybersecurity & SOC',
  'An toàn thông tin': 'Information Security',
  'MobiFone SOC 24/7, MobiFone Anti-DDoS CleanPipe, MobiFone Cloud WAF và MobiFone Endpoint Security (EDR).':
    'MobiFone SOC 24/7, MobiFone Anti-DDoS CleanPipe, MobiFone Cloud WAF, and MobiFone Endpoint Security (EDR).',
  'Khám phá danh mục': 'Explore Category',

  // Pillars & CTA
  'Hệ thống giải pháp cốt lõi': 'Core Solution Architecture',
  '4 trụ cột chuyển đổi số toàn diện cho doanh nghiệp':
    '4 Comprehensive Digital Transformation Pillars for Enterprises',
  'Mỗi giải pháp được thiết kế đồng bộ, dễ dàng tích hợp API và đáp ứng các tiêu chuẩn chất lượng cao của Việt Nam.':
    'Engineered for seamless API integration, regulatory compliance, and mission-critical enterprise reliability.',
  'Trụ cột 01': 'Pillar 01',
  'Trụ cột 02': 'Pillar 02',
  'Trụ cột 03': 'Pillar 03',
  'Trụ cột 04': 'Pillar 04',
  'Xem chi tiết kỹ thuật': 'View Technical Details',
  'Xem chi tiết': 'View Details',
  'Chi tiết': 'Details',
  'Khám phá': 'Explore',
  'Dùng thử 7 ngày': 'Free 7-Day Trial',
  'Dùng thử': 'Free Trial',
  'Xem phương án bảo vệ': 'View Protection Plan',
  'Văn phòng số & Ký số MobiFone': 'MobiFone Digital Office & e-Signing',
  'eIDAS · Tổng cục Thuế': 'eIDAS · Tax Authority',
  'Đồng hành cùng Chuyển đổi số Quốc gia': 'Partnering in National Digital Transformation',
  'Sẵn sàng nâng tầm hạ tầng số cho doanh nghiệp của bạn?':
    'Ready to Elevate Your Enterprise Digital Infrastructure?',
  'Liên hệ với Phòng Kinh doanh Giải pháp số MobiFone để nhận hồ sơ năng lực, tư vấn kiến trúc kỹ thuật và báo giá chính thức.':
    'Contact MobiFone Digital Solutions Division for technical architecture consulting and official enterprise quotations.',
  'Yêu cầu tư vấn doanh nghiệp': 'Request Enterprise Consultation',
  'Dự toán chi phí giải pháp': 'Estimate Solution Costs',

  // ==========================================
  // 3. SOLUTION BUILDER (HOME PAGE)
  // ==========================================
  'Kiến trúc Giải pháp Tổ hợp theo Ngành (Solution Architecture Builder)':
    'Industry Solution Architecture Builder',
  'Thiết kế Gói Chuyển đổi số theo Đặc thù Doanh nghiệp':
    'Design Your Tailored Digital Transformation Suite',
  'Chọn lĩnh vực hoạt động của tổ chức để hệ thống gợi ý mô hình kiến trúc tiêu chuẩn, hoặc tự tay bật/tắt từng sản phẩm trong hệ sinh thái 16 giải pháp để nhận ưu đãi gói Combo lên tới 20%.':
    'Select your industry sector to preview a reference architecture blueprint, or toggle individual solutions across our 16-product ecosystem for bundle discounts up to 20%.',
  'Đang chọn': 'Selected',
  'Tài chính - Ngân hàng (BFSI)': 'Banking & Financial Services (BFSI)',
  'Bảo mật Cấp độ 4, Định danh eKYC & Đám mây riêng cô lập':
    'Level-4 Security, eKYC Verification & Isolated Private Cloud',
  'Yêu cầu khắt khe về bảo mật dữ liệu giao dịch, định danh khách hàng chống giả mạo sinh trắc học và giám sát tấn công APT 24/7.':
    'Strict transaction data protection, biometric anti-spoofing eKYC verification, and 24/7 APT threat monitoring.',
  'Mô hình Hybrid Cloud kết nối kênh truyền riêng MPLS về Core Banking + Giám sát SIEM/SOAR 24/7.':
    'Hybrid Cloud architecture over dedicated MPLS to Core Banking + 24/7 SIEM/SOAR monitoring.',
  'Bán lẻ & Thương mại điện tử': 'Retail & E-Commerce',
  'Hóa đơn POS tốc độ cao, Tổng đài AI đa kênh & Voice Brandname':
    'High-Speed POS e-Invoice, Omnichannel AI Contact Center & Voice Brandname',
  'Xử lý hàng chục nghìn đơn hàng/phút giờ cao điểm, xuất hóa đơn điện tử từ máy tính tiền tức thì và chăm sóc khách hàng tự động.':
    'Handle tens of thousands of peak orders per minute, issue instant POS e-invoices, and automate customer care.',
  'Kiến trúc Auto-Scaling Cloud kết hợp MobiFone CDN và đồng bộ trực tiếp dữ liệu hóa đơn lên Tổng cục Thuế.':
    'Auto-Scaling Cloud architecture with MobiFone CDN and direct real-time e-invoice sync to the Tax Authority.',
  'Cơ quan Nhà nước & Dịch vụ công (B2G)': 'Government & Public Services (B2G)',
  'Hạ tầng chuẩn TIA-942 Rated 3, Bóc băng họp AI & An toàn thông tin NCSC':
    'TIA-942 Rated 3 Infrastructure, AI Meeting Transcription & NCSC Security',
  'Đảm bảo chủ quyền dữ liệu tại Việt Nam, tuân thủ Nghị định 85/2016/NĐ-CP và tự động hóa số hóa hồ sơ, biên bản họp hành chính.':
    'Ensure domestic data sovereignty in Vietnam, Decree 85/2016 compliance, and automated meeting transcription.',
  'Triển khai trên phân vùng Cloud Chính phủ số hoặc On-Premise Air-Gapped kết nối trục giám sát quốc gia NCSC.':
    'Deployed on Digital Government Cloud or Air-Gapped On-Premise connected to the National Cyber Security Center (NCSC).',
  'Sản xuất, Logistics & Tập đoàn đa chi nhánh': 'Manufacturing, Logistics & Multi-Branch Enterprise',
  'Hợp đồng điện tử B2B, Chữ ký số từ xa & Sao lưu phục hồi thảm họa':
    'B2B e-Contract, Remote Digital Signing & Disaster Recovery Backup',
  'Ký kết hàng nghìn hợp đồng nhà cung cấp/đại lý mỗi ngày, bảo vệ hệ thống ERP trước mã độc tống tiền Ransomware.':
    'Sign thousands of supplier and distributor contracts daily while shielding core ERP systems from Ransomware.',
  'Tích hợp API hai chiều với SAP/Oracle ERP kèm cơ chế Immutable Backup đa vùng Bắc - Trung - Nam.':
    'Two-way API integration with SAP/Oracle ERP backed by geo-redundant Immutable Backup across North, Central, and South regions.',
  'Khôi phục đề xuất chuẩn': 'Reset to Recommended',
  'Đề xuất': 'Recommended',
  'Xem trang chi tiết sản phẩm': 'View product details',
  'Sơ đồ Tổ hợp Giải pháp': 'Solution Architecture Blueprint',
  'Giá ưu đãi Tổ hợp / tháng:': 'Bundle Price / month:',
  '* Đã áp dụng chiết khấu triển khai đồng bộ trên cùng hạ tầng MobiFone Data Center.':
    '* Includes synchronized deployment discount on MobiFone Data Center infrastructure.',
  'Hỗ trợ triển khai POC miễn phí 7 ngày và nghiệm thu trọn gói hợp đồng.':
    'Includes free 7-day POC trial and full contract acceptance support.',
  'Đăng ký Tư vấn & Nhận Báo giá Tổ hợp này': 'Request Consultation & Quote for This Bundle',

  // ==========================================
  // 4. INTELLIGENT SOLUTION FINDER SIDEBAR
  // ==========================================
  'Mở Trợ lý Chọn Giải pháp Thông minh': 'Open Smart Solution Advisor',
  'Tư vấn Giải pháp AI': 'AI Solution Advisor',
  'Trợ lý Cấu hình Giải pháp Thông minh': 'Smart Solution Configuration Assistant',
  'Đóng thanh trợ lý': 'Close assistant',
  'Hoàn tất phân tích kiến trúc đề xuất': 'Architecture Recommendation Ready',
  'Khảo sát nhanh nhu cầu': 'Quick Needs Assessment',
  '← Quay lại câu hỏi trước': '← Previous question',
  'Tổ hợp 3 Giải pháp MobiFone tối ưu nhất cho đơn vị': 'Top 3 MobiFone Solutions for Your Organization',
  'Được hệ thống chấm điểm tương thích dựa trên quy mô, mô hình bảo mật và mục tiêu chuyển đổi số bạn đã chọn.':
    'Scored for compatibility based on the organization scale, security model, and transformation goals you selected.',
  'Lý do đề xuất:': 'Recommendation reason:',
  'Chi phí tham chiếu': 'Reference Pricing',
  'Làm lại khảo sát': 'Restart Survey',
  'Đăng ký Tư vấn Tổ hợp này': 'Request Consultation for Bundle',
  '1. Quy mô & Mô hình Tổ chức của Quý vị?': '1. What is your organization scale & model?',
  'Giúp định hình năng lực chịu tải và cấp độ kiến trúc hạ tầng phù hợp nhất.':
    'Helps size capacity and select the optimal infrastructure architecture tier.',
  'Doanh nghiệp Vừa & Nhỏ (SME / Startup)': 'Small & Medium Enterprise (SME / Startup)',
  '10 – 100 nhân sự · Ưu tiên triển khai nhanh, tối ưu chi phí khởi tạo':
    '10 – 100 staff · Fast time-to-value and cost-efficient onboarding',
  'Tập đoàn & Doanh nghiệp Lớn (Enterprise)': 'Corporation & Large Enterprise',
  '100 – 2.000+ nhân sự · Cần tích hợp ERP/CRM, SLA 99.99% & mở rộng linh hoạt':
    '100 – 2,000+ staff · Requires ERP/CRM integration, 99.99% SLA & elastic scale',
  'Cơ quan Nhà nước & Tài chính Ngân hàng (B2G / BFSI)':
    'Government Agency & Banking/Finance (B2G / BFSI)',
  'Yêu cầu tuân thủ Nghị định 85 Cấp độ 4, ISO 27001 và cô lập mạng riêng':
    'Requires Decree 85 Level-4 compliance, ISO 27001 & isolated private networking',
  '2. Trọng tâm Chuyển đổi số ưu tiên nhất hiện nay?':
    '2. What is your top digital transformation priority?',
  'Chọn bài toán cốt lõi bạn muốn giải quyết ngay trong Quý này.':
    'Select the core operational challenge to solve this quarter.',
  'Hạ tầng Máy chủ Cloud, Lưu trữ S3 & Sao lưu DR': 'Cloud Servers, S3 Object Storage & DR Backup',
  'Số hóa Hợp đồng, Hóa đơn Thuế & Chữ ký số từ xa':
    'Paperless e-Contract, Tax e-Invoice & Remote Signing',
  'Ký kết không giấy tờ chuẩn CeCA Bộ Công Thương & kết nối trực tiếp Tổng cục Thuế':
    'MOIT CeCA-certified paperless signing & direct General Department of Taxation sync',
  'Tự động hóa Tổng đài CSKH bằng AI Voicebot & eKYC':
    'Automate Customer Care with AI Voicebot & eKYC',
  'Giám sát An ninh mạng SOC 24/7, Chống DDoS & Ransomware':
    '24/7 SOC Monitoring, Anti-DDoS & Ransomware Defense',
  'Bảo vệ cổng thông tin, máy trạm EDR và lọc sạch lưu lượng tấn công từ mạng lõi':
    'Protect web portals, EDR endpoints, and scrub volumetric attacks at the core backbone',
  '3. Yêu cầu về Mô hình Triển khai & Bảo mật?': '3. Preferred Deployment & Security Model?',
  'Lựa chọn phương thức vận hành phù hợp với chính sách CNTT của đơn vị.':
    'Choose the operating model aligned with your IT governance policy.',
  'Cloud SaaS (Kích hoạt ngay trong 2 giờ)': 'Cloud SaaS (Provisioned in 2 hours)',
  'Vận hành hoàn toàn trên đám mây MobiFone, không cần đội ngũ IT bảo trì phần cứng':
    'Fully managed on MobiFone Cloud with zero hardware maintenance overhead',
  'Đám mây Lai (Hybrid Cloud / Kết nối MPLS riêng)': 'Hybrid Cloud (Dedicated MPLS Link)',
  'Kết nối trực tiếp hạ tầng tại trụ sở doanh nghiệp với cụm VPC cô lập trên MobiFone':
    'Direct private link between HQ on-premise infrastructure and isolated MobiFone VPC',
  'Đóng gói Riêng biệt & Bảo mật Cấp độ 4 (On-Premise / SOC)':
    'Dedicated On-Premise & Level-4 Security',
  'Đáp ứng tiêu chuẩn khắt khe nhất của Khối Cơ quan Nhà nước & Ngân hàng':
    'Meets strict regulatory mandates for Government & Banking institutions',
  '4. Ngân sách Dự kiến & Lộ trình Triển khai?': '4. Estimated Monthly Budget & Rollout?',
  'Mọi gói đề xuất đều đi kèm 7 ngày dùng thử POC hoàn toàn miễn phí.':
    'All recommended packages include a free 7-day POC trial.',
  'Gói Tinh gọn (< 3.000.000 VNĐ / tháng)': 'Starter Bundle (< 3,000,000 VND / month)',
  'Tập trung vào 1–2 giải pháp mũi nhọn mang lại hiệu quả tức thì':
    'Focused on 1–2 high-impact solutions for immediate ROI',
  'Gói Tăng trưởng (3.000.000 – 15.000.000 VNĐ / tháng)':
    'Growth Suite (3,000,000 – 15,000,000 VND / month)',
  'Tổ hợp đa giải pháp liên thông dữ liệu kèm cam kết SLA cao cấp':
    'Integrated multi-solution stack with enterprise SLA guarantees',
  'Gói Dự án Toàn diện / Đấu thầu B2B & B2G': 'Enterprise / Public Sector Tender Suite',
  'Thiết kế kiến trúc may đo riêng và đội ngũ kỹ sư MobiFone trực chiến 1:1':
    'Bespoke architecture engineering with 1:1 dedicated MobiFone specialists',

  // ==========================================
  // 5. PRODUCTS VIEW & COMPARISON DRAWER
  // ==========================================
  'Danh mục sản phẩm & Giải pháp B2B / B2G': 'B2B & B2G Products & Solutions Catalog',
  'Hệ sinh thái số MobiFone': 'MobiFone Digital Ecosystem',
  'Toàn bộ nền tảng được phát triển và vận hành bởi Phòng Kinh doanh Giải pháp số — đạt tiêu chuẩn bảo mật quốc tế, sẵn sàng mở rộng quy mô tức thì.':
    'All platforms are engineered and operated by MobiFone Digital Solutions — compliant with international security standards and ready to scale instantaneously.',
  'Tất cả giải pháp': 'All Solutions',
  'Mô hình:': 'Deployment:',
  'Tất cả': 'All',
  'Mọi mô hình triển khai': 'All Deployment Models',
  'Không tìm thấy giải pháp phù hợp với bộ lọc hiện tại': 'No solutions match your current filters',
  'Vui lòng thử từ khóa khác hoặc đặt lại bộ lọc danh mục.':
    'Please try a different keyword or reset your category filters.',
  'Đặt lại bộ lọc': 'Reset Filters',
  'Chủ lực': 'Popular',
  'So sánh': 'Compare',
  'Tính năng kỹ thuật cốt lõi:': 'Core Technical Capabilities:',
  'Chứng nhận:': 'Certifications:',
  'Chi phí ước tính (sau 7 ngày dùng thử)': 'Estimated Cost (after 7-day free trial)',
  'Dự toán': 'Estimate',
  'Từ': 'From',
  'Xóa tất cả': 'Clear All',
  'Mở bảng đối chiếu kỹ thuật': 'Open Technical Comparison',
  'Bảng đối chiếu thông số kỹ thuật': 'Technical Specification Comparison',
  'So sánh chi tiết giải pháp MobiFone': 'Compare MobiFone Enterprise Solutions',
  'Tiêu chí kỹ thuật': 'Technical Metric',
  'Nhóm giải pháp': 'Solution Category',
  'Mô hình triển khai': 'Deployment Model',
  'Cam kết Uptime SLA': 'Uptime SLA Commitment',
  'Đơn giá tham chiếu': 'Reference Price',
  'Tiêu chuẩn tuân thủ': 'Compliance Standards',
  'Thông số phần cứng / Hiệu năng': 'Hardware & Performance Specs',
  'Hành động': 'Action',
  'Đăng ký giải pháp này': 'Request This Solution',

  // ==========================================
  // 6. SEARCH VIEW
  // ==========================================
  'Trung tâm Tra cứu Giải pháp & Thông số Kỹ thuật':
    'Solution & Technical Specification Search Hub',
  'Tìm kiếm sản phẩm số MobiFone': 'Search MobiFone Digital Solutions',
  'Tra cứu nhanh toàn bộ 16 nền tảng công nghệ theo tên giải pháp, mã kỹ thuật, tiêu chuẩn pháp lý (ISO 27001, CeCA, Thông tư 78, eIDAS) hoặc bài toán ngành nghề.':
    'Search across all 16 enterprise platforms by product name, technical code, compliance standard (ISO 27001, CeCA, Circular 78, eIDAS), or industry use case.',
  'Xóa': 'Clear',
  'Từ khóa phổ biến:': 'Popular keywords:',
  'Lọc theo Ngành nghề:': 'Filter by Industry:',
  'Tất cả ngành nghề': 'All Industries',
  'Tài chính - Ngân hàng - Bảo hiểm': 'Banking, Finance & Insurance',
  'Sản xuất, Bất động sản & Tập đoàn': 'Manufacturing, Real Estate & Enterprise',
  'Nhóm giải pháp:': 'Category:',
  'Tất cả (16)': 'All (16)',
  'Điện toán đám mây (4)': 'Cloud Computing (4)',
  'Văn phòng số & Ký số (4)': 'Digital Office & e-Signing (4)',
  'AI Voice & Tổng đài (4)': 'AI Voice & Contact Center (4)',
  'An toàn thông tin (4)': 'Cybersecurity (4)',
  'Sắp xếp: Giải pháp Chủ lực': 'Sort: Flagship Solutions',
  'Giá tham chiếu: Thấp đến Cao': 'Reference Price: Low to High',
  'Giá tham chiếu: Cao đến Thấp': 'Reference Price: High to Low',
  'Đặt lại toàn bộ bộ lọc': 'Reset all filters',
  'Không tìm thấy sản phẩm khớp với điều kiện tra cứu': 'No matching solutions found',
  'Hãy thử tìm bằng từ khóa ngắn gọn hơn (ví dụ: "Cloud", "Hóa đơn", "AI", "SOC") hoặc xóa bớt bộ lọc ngành nghề.':
    'Try a shorter keyword (e.g., "Cloud", "Invoice", "AI", "SOC") or clear industry filters.',
  'Hiển thị tất cả 16 sản phẩm': 'Show All 16 Solutions',
  'Đơn giá tham chiếu (Sau 7 ngày POC)': 'Reference Price (After 7-Day POC)',
  'Dự toán chi phí': 'Estimate Cost',

  // ==========================================
  // 7. PRICING CALCULATOR VIEW
  // ==========================================
  'Công cụ ước tính ngân sách chuyển đổi số': 'Digital Transformation Budget Estimator',
  'Bảng giá & Dự toán cấu hình': 'Pricing & Configuration Calculator',
  'Tùy chỉnh tài nguyên máy chủ đám mây, sản lượng hợp đồng điện tử, lưu lượng AI Voice và gói giám sát SOC 24/7 theo đúng quy mô thực tế của tổ chức.':
    'Configure cloud compute resources, e-Contract volume, AI Voice minutes, and 24/7 SOC tier to match your organization scale.',
  'Thanh toán Hàng tháng': 'Monthly Billing',
  'Hợp đồng Năm': 'Annual Contract',
  'Tiết kiệm 15%': 'Save 15%',
  '1. Hạ tầng MobiFone Smart Cloud': '1. MobiFone Smart Cloud Infrastructure',
  'Năng lực tính toán (vCPU & RAM tương ứng)': 'Compute Capacity (vCPU & Proportional RAM)',
  '16 vCPU (Doanh nghiệp vừa)': '16 vCPU (Mid-Market)',
  '64 vCPU (Tập đoàn)': '64 vCPU (Enterprise)',
  'Dung lượng lưu trữ SSD NVMe & Cloud Backup': 'NVMe SSD Storage & Cloud Backup Capacity',
  '2. Hợp đồng điện tử e-Contract & Smart CA': '2. e-Contract & Smart CA Digital Signing',
  'Đã bao gồm chứng thực dấu thời gian CeCA Bộ Công Thương':
    'Includes MOIT CeCA National Timestamp Certification',
  'Số lượng hợp đồng & văn bản ký số / năm': 'Annual Signed Contracts & Documents',
  '0 văn bản': '0 docs',
  '2.500 văn bản/năm': '2,500 docs/yr',
  '10.000 văn bản/năm': '10,000 docs/yr',
  '3. Trợ lý ảo AI Voicebot & Tổng đài 3C': '3. AI Voicebot & 3C Contact Center',
  'Tự động hóa CSKH, nhắc lịch, khảo sát bằng giọng nói AI 3 miền':
    'Automate customer care, reminders & surveys with regional Vietnamese AI voices',
  'Lưu lượng phút gọi AI tự động / tháng': 'Monthly AI Call Minutes',
  '0 phút': '0 mins',
  '5.000 phút/tháng': '5,000 mins/mo',
  '20.000 phút/tháng': '20,000 mins/mo',
  '4. Giám sát An toàn thông tin SOC 24/7 & Anti-DDoS': '4. 24/7 SOC Monitoring & Anti-DDoS',
  'Chưa kích hoạt': 'Not Enabled',
  'Bảo mật tường lửa cơ bản mặc định': 'Baseline default firewall protection',
  'Giám sát SIEM, WAF & Cảnh báo sự cố 24/7': '24/7 SIEM monitoring, WAF & incident alerts',
  'Bao gồm Anti-DDoS 500Gbps & Pentest định kỳ': 'Includes 500Gbps Anti-DDoS & periodic Pentest',
  '0 VNĐ': '0 VND',
  'Bảng tổng hợp dự toán chi phí': 'Estimated Cost Summary',
  'Gói Giải pháp Doanh nghiệp': 'Enterprise Solution Package',
  '7 Ngày Đầu Trải Nghiệm POC:': 'First 7-Day POC Trial:',
  '0 VNĐ (Miễn phí)': '0 VND (Free)',
  'Chi phí ước tính sau thời gian dùng thử:': 'Estimated Monthly Cost After Trial:',
  'Chưa bao gồm thuế GTGT (VAT)': 'Excludes VAT',
  'Miễn phí khởi tạo và chuyển đổi dữ liệu lên MobiFone Cloud':
    'Free setup & data migration onto MobiFone Cloud',
  'Kỹ sư giải pháp MobiFone hỗ trợ trực tiếp 24/7/365':
    '24/7/365 direct support from MobiFone solution engineers',
  'Nhận Báo giá Chính thức & Dùng thử POC': 'Request Official Quote & POC Trial',
  'Cần báo giá đấu thầu dự án riêng? Liên hệ Hotline 0936 110 116':
    'Need a custom project tender quote? Call Hotline 0936 110 116',

  // ==========================================
  // 8. CONSULTATION VIEW & MODAL
  // ==========================================
  'Sản phẩm & Giải pháp': 'Products & Solutions',
  'Cổng Đăng Ký Tư Vấn Giải Pháp Doanh Nghiệp MobiFone':
    'MobiFone Enterprise Solution Consultation & Quotation Portal',
  'Khảo sát nhu cầu chuyên sâu, thiết kế phương án kiến trúc tối ưu và nhận báo giá hệ sinh thái giải pháp số MobiFone cho tổ chức, cơ quan và doanh nghiệp.':
    'In-depth requirement assessment, tailored architecture engineering, and official pricing across MobiFone digital solutions.',
  'Phản hồi chuyên gia': 'Specialist Response',
  'Kỹ sư MobiFone 1:1': '1:1 MobiFone Engineer',
  'Phiếu thông tin đăng kí': 'Consultation Registration Form',
  'Vui lòng cung cấp thông tin để chuyên viên giải pháp liên hệ tư vấn và gửi báo giá phù hợp':
    'Please fill in your details so our solution specialists can contact you with a tailored quote.',
  '(*) Bắt buộc': '(*) Required',
  '1. Thông tin Doanh nghiệp / Tổ chức': '1. Company / Organization Information',
  'Tên Doanh nghiệp / Đơn vị': 'Company / Organization Name',
  'Mã số thuế (MST)': 'Tax ID (MST)',
  'Tỉnh / Thành phố': 'Province / City',
  'Thành phố / Khu vực trực thuộc': 'District / Local Area',
  'Khu vực khác': 'Other Areas',
  'Khu vực trung tâm': 'Central Area',
  '2. Thông tin Người liên hệ trực tiếp': '2. Primary Contact Person',
  'Họ và tên': 'Full Name',
  'Chức danh / Bộ phận': 'Job Title / Department',
  'Số điện thoại di động / Hotline': 'Mobile Phone / Hotline',
  'Email doanh nghiệp': 'Business Email',
  '3. Nhu cầu Tư vấn & Khảo sát Giải pháp': '3. Solution Consultation & Assessment Needs',
  'Chọn các giải pháp đăng ký tư vấn / báo giá': 'Select Solutions for Consultation / Quote',
  'Quý khách có thể chọn một hoặc nhiều giải pháp đồng thời theo nhu cầu doanh nghiệp':
    'Select one or more solutions simultaneously tailored to your business needs',
  'Gói đề xuất:': 'Quick Presets:',
  'Combo Văn phòng số & AI': 'Digital Office & AI Bundle',
  'Combo Hạ tầng Cloud & An toàn thông tin': 'Cloud & Cybersecurity Bundle',
  '7 ngày đầu: 0đ': 'First 7 days: Free',
  'Quy mô nhân sự / Người dùng': 'Workforce / User Scale',
  'Dưới 20 người': 'Under 20 users',
  '20 - 50 người': '20 - 50 users',
  '50 - 200 người': '50 - 200 users',
  'Trên 200 người (Tập đoàn)': '200+ users (Enterprise)',
  'Hình thức tư vấn mong muốn': 'Preferred Consultation Format',
  'Nhận tư vấn chuyên sâu & Báo giá chính thức': 'In-Depth Consultation & Official Quote',
  'Khảo sát kiến trúc kỹ thuật & Demo giải pháp': 'Technical Architecture Review & Live Demo',
  'Triển khai chính thức theo gói cước niêm yết': 'Direct Deployment by Listed Package',
  'Ghi chú thêm về yêu cầu kỹ thuật hoặc câu hỏi': 'Additional Technical Requirements or Questions',
  'Tóm tắt chi phí các sản phẩm đã chọn': 'Selected Solutions Cost Summary',
  'Chỉ cộng các sản phẩm có Giá niêm yết hoặc Giá tham khảo':
    'Includes only solutions with published reference pricing',
  '7 Ngày Dùng thử POC:': '7-Day POC Trial:',
  'Hỗ trợ kỹ sư cài đặt 1:1': '1:1 engineer onboarding support',
  'Tổng số giải pháp đã chọn:': 'Total Selected Solutions:',
  'Triển khai đồng bộ hạ tầng': 'Synchronized infrastructure rollout',
  'Dự toán tham chiếu (Sau POC):': 'Reference Estimate (Post-POC):',
  'Theo đơn giá niêm yết tham chiếu': 'Based on published reference unit rates',
  'Chi phí trên là mức tham khảo khởi điểm hàng tháng; doanh nghiệp được miễn phí 7 ngày đầu trải nghiệm POC trước khi ký hợp đồng chính thức.':
    'Estimated monthly baseline after a complimentary 7-day POC trial prior to formal contract signing.',
  'Đang xử lý hồ sơ đăng ký...': 'Submitting registration...',
  'Vui lòng điền đầy đủ các thông tin bắt buộc (*)': 'Please complete all required fields (*).',
  'Vui lòng chọn ít nhất 1 giải pháp cần tư vấn (*)': 'Please select at least 1 solution (*).',
  'Vui lòng chọn ít nhất 1 giải pháp để đăng ký tư vấn.': 'Please select at least 1 solution.',
  'Hệ sinh thái giải pháp số MobiFone': 'MobiFone Digital Solutions Ecosystem',
  'Đơn giá khởi điểm:': 'Starting Rate:',
  'Hỗ trợ kỹ thuật:': 'Technical Support:',
  'Đội kỹ sư 1:1 đồng hành': '1:1 Dedicated Engineers',
  'Quyền lợi tư vấn giải pháp doanh nghiệp': 'Enterprise Consultation Privileges',
  'Khảo sát bài toán thực tế và đề xuất phương án kiến trúc phù hợp quy mô doanh nghiệp.':
    'Assess real-world requirements and propose an architecture matched to your scale.',
  'Cung cấp bảng chào giá chính thức theo nhu cầu cấu hình và số lượng thực tế.':
    'Deliver official quotation tailored to exact capacity and configuration needs.',
  'Kỹ sư giải pháp MobiFone đồng hành hướng dẫn vận hành và tích hợp kỹ thuật.':
    'Dedicated MobiFone solution engineers guiding deployment and API integration.',
  'Đầu mối hỗ trợ doanh nghiệp trực tiếp': 'Direct Enterprise Support Desk',
  'Tổng đài khách hàng doanh nghiệp toàn quốc:': 'National Enterprise Hotline:',
  'Miễn cước': 'Toll-Free',
  'Email chuyên trách giải pháp số:': 'Digital Solutions Desk Email:',
  'Trung tâm Giải pháp CNTT MobiFone:': 'MobiFone ICT Solutions Center:',
  'Tiếp Nhận Hồ Sơ Thành Công': 'Submission Received Successfully',
  'Yêu cầu Tư vấn & Báo giá đã được gửi!': 'Consultation & Quote Request Sent!',
  'Mã phiếu tiếp nhận': 'Ticket ID',
  'Đơn vị đăng ký:': 'Organization:',
  'Người liên hệ:': 'Contact Person:',
  'Quy trình 3 bước tiếp theo:': 'Next 3 Steps:',
  'Chuyên viên MobiFone liên hệ trực tiếp xác thực nhu cầu và khảo sát hạ tầng.':
    'MobiFone specialist reaches out to verify requirements and assess infrastructure.',
  'Gửi phương án kiến trúc kỹ thuật và báo giá chính thức qua email.':
    'Deliver technical architecture proposal and official quotation via email.',
  'Kỹ sư giải pháp hỗ trợ triển khai, cấu hình kỹ thuật và bàn giao tài liệu.':
    'Solution engineers assist with deployment, configuration, and documentation.',
  'Về Trang chủ': 'Back to Home',
  'Khám phá Giải pháp khác': 'Explore Other Solutions',
  'Đăng ký thêm giải pháp mới': 'Submit Another Request',

  // ConsultationModal
  'Phòng Kinh doanh Giải pháp số MobiFone': 'MobiFone Digital Solutions Business Division',
  'Đăng ký Tư vấn & Trải nghiệm': 'Request Consultation & Trial',
  'Chuyên viên giải pháp MobiFone sẽ liên hệ trực tiếp trong vòng 30 phút để khảo sát và thiết kế phương án tối ưu cho quý doanh nghiệp.':
    'A MobiFone solution specialist will contact you within 30 minutes to assess your needs and design an optimal deployment plan.',
  'Tên Doanh nghiệp / Tổ chức': 'Company / Organization Name',
  'Mã số thuế doanh nghiệp': 'Corporate Tax ID',
  'Người phụ trách': 'Contact Person',
  'Số điện thoại liên hệ': 'Contact Phone',
  'Email công việc': 'Work Email',
  'Giải pháp số quan tâm': 'Solution of Interest',
  'Tư vấn gói giải pháp tổng thể': 'Full Digital Transformation Suite Consultation',
  'Nhu cầu chi tiết hoặc số lượng người dùng': 'Detailed Requirements or User Count',
  'Đang gửi yêu cầu tư vấn đến hệ thống MobiFone...': 'Sending request to MobiFone...',
  'Gửi yêu cầu tư vấn & báo giá': 'Submit Consultation & Quote Request',
  'Yêu cầu đã được tiếp nhận thành công': 'Request Successfully Received',
  'Cảm ơn quý Doanh nghiệp!': 'Thank You!',
  'Mã tiếp nhận hồ sơ:': 'Ticket ID:',
  'Thời gian phản hồi dự kiến:': 'Expected Response Time:',
  'Trước 30 phút': 'Within 30 minutes',
  'Đường dây hỗ trợ khẩn cấp:': 'Priority Hotline:',
  'Hoàn tất & Quay lại trang': 'Done & Return',

  // ProductDetailModal
  'Thông số kỹ thuật & Cam kết dịch vụ': 'Technical Specs & Service Commitments',
  'Tính năng nổi bật': 'Key Capabilities',
  'Tính năng nổi bật:': 'Key Capabilities:',
  'Tiêu chuẩn tuân thủ:': 'Compliance Standards:',
  'Chi phí khởi điểm': 'Starting Price',
  'Tính chi phí': 'Estimate Cost',
  'Đăng ký dùng thử': 'Request Free Trial',

  // ==========================================
  // 9. AUTH VIEW
  // ==========================================
  'Thông tin Tài khoản': 'Account Profile',
  'Đơn vị:': 'Organization:',
  'Chuyển tới trang Quản trị': 'Go to Admin Dashboard',
  'Danh mục Giải pháp': 'Solutions Catalog',
  'Đăng ký tài khoản': 'Create Account',
  'Nhập thông tin tài khoản của bạn để tiếp tục.': 'Enter your credentials to continue.',
  'Tạo tài khoản khách hàng để đăng ký tư vấn và dùng thử giải pháp.':
    'Create a customer account to request consultations and free trials.',
  'Mật khẩu': 'Password',
  'Đang đăng nhập...': 'Signing in...',
  'Chưa có tài khoản khách hàng?': "Don't have an account?",
  'Đăng ký ngay': 'Sign up now',
  'Tên doanh nghiệp / Đơn vị (tùy chọn)': 'Company / Organization (optional)',
  'Số điện thoại': 'Phone Number',
  'Độ mạnh mật khẩu:': 'Password Strength:',
  'Chưa nhập': 'Empty',
  'Yếu': 'Weak',
  'Trung bình': 'Fair',
  'Khá mạnh': 'Good',
  'Mạnh': 'Strong',
  'Nhập lại mật khẩu': 'Confirm Password',
  'Tôi đồng ý với điều khoản sử dụng và chính sách bảo mật':
    'I agree to the Terms of Service and Privacy Policy',
  'Đang tạo tài khoản...': 'Creating account...',
  'Đã có tài khoản?': 'Already have an account?',
  'Sai email hoặc mật khẩu': 'Invalid email or password.',
  'Đăng ký không thành công.': 'Registration failed.',
  'Họ và tên không được để trống.': 'Full name cannot be empty.',
  'Vui lòng nhập họ và tên thật (không nhập địa chỉ email).':
    'Please enter your real name (not an email address).',
  'Vui lòng nhập địa chỉ email.': 'Please enter your email address.',
  'Email không đúng định dạng.': 'Invalid email format.',
  'Vui lòng nhập số điện thoại.': 'Please enter your phone number.',
  'Số điện thoại Việt Nam không hợp lệ (ví dụ: 0912 345 678).':
    'Invalid Vietnam phone number (e.g., 0912 345 678).',
  'Mật khẩu phải có tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường và số.':
    'Password must be at least 8 characters with uppercase, lowercase, and numbers.',
  'Vui lòng nhập lại mật khẩu.': 'Please confirm your password.',
  'Hai mật khẩu không khớp.': 'Passwords do not match.',
  'Bạn phải đồng ý với điều khoản sử dụng và chính sách bảo mật.':
    'You must agree to the terms of service and privacy policy.',

  // ==========================================
  // 10. PRODUCT DETAIL VIEW STATIC & TIERS
  // ==========================================
  'Danh mục sản phẩm': 'Product Catalog',
  'Quay lại Danh mục giải pháp': 'Back to Solutions Catalog',
  'Giải pháp chủ lực': 'Flagship Solution',
  'Sản phẩm này dùng để làm gì?': 'What Is This Solution Used For?',
  'Miễn phí dùng thử POC 7 ngày · Chi phí tham chiếu:': 'Free 7-Day POC Trial · Reference Rate:',
  'Cam kết vận hành': 'Uptime SLA',
  'Đăng ký Dùng thử 7 ngày & Tư vấn 1-1': 'Start 7-Day Free Trial & 1:1 Consult',
  'Dự toán chi phí chi tiết': 'Calculate Detailed Cost',
  'Cấu trúc phân hệ & Trạng thái vận hành': 'Architecture Modules & Status',
  'Tiêu chuẩn chứng nhận:': 'Compliance Standards:',
  '1. Sản phẩm dùng để làm gì & Ứng dụng thực tế': '1. Purpose & Real-World Use Cases',
  '2. Tính năng kỹ thuật & Thông số': '2. Features & Technical Specs',
  '3. Bảng giá & Gói cước dịch vụ': '3. Service Packages & Pricing',
  'Mục đích sử dụng & Giá trị mang lại': 'Purpose & Business Value',
  'Tổng hợp các kịch bản ứng dụng thực tiễn, bài toán vận hành cốt lõi và những phòng ban hưởng lợi trực tiếp khi triển khai giải pháp.':
    'Practical enterprise deployment scenarios, core challenges solved, and departments benefiting directly.',
  'Triển khai sẵn sàng trên hạ tầng MobiFone': 'Ready for deployment on MobiFone infrastructure',
  'Năng lực công nghệ & Cấu hình': 'Technology Capabilities & Architecture',
  'Tính năng nổi bật & Thông số kỹ thuật': 'Key Features & Technical Specifications',
  'Chi tiết các tính năng chuyên sâu, tiêu chuẩn bảo mật và thông số kiến trúc của giải pháp.':
    'In-depth breakdown of capabilities, security compliance, and architectural parameters.',
  'Bảng thông số kỹ thuật': 'Technical Specifications',
  'Mã định danh giải pháp': 'Solution Code',
  'Chứng chỉ & Tuân thủ Pháp lý': 'Security & Legal Compliance',
  'Đáp ứng các tiêu chuẩn khắt khe nhất về an toàn thông tin và pháp lý tại Việt Nam:':
    'Meets stringent information security and regulatory compliance mandates in Vietnam:',
  'Chính sách giá minh bạch & Linh hoạt': 'Transparent & Flexible Pricing Policy',
  'Mở công cụ tính toán cấu hình tùy chỉnh': 'Open Custom Configuration Calculator',
  'Được lựa chọn nhiều nhất': 'Most Popular',
  'Báo giá theo dự án': 'Custom Project Quote',
  'Thiết kế kiến trúc & SLA riêng biệt': 'Dedicated architecture & custom SLA',
  'Đăng ký gói này (Dùng thử 7 ngày)': 'Select Plan (7-Day Free Trial)',
  'Tùy chỉnh cấu hình & Dự toán': 'Customize Config & Estimate',
  'Các giải pháp liên quan cùng danh mục': 'Related Solutions in This Category',
  'Xem toàn bộ 16 giải pháp': 'View All 16 Solutions',
  'Gói Tiêu chuẩn (Standard)': 'Standard Package',
  'Phù hợp cho doanh nghiệp vừa và nhỏ (SME) hoặc khởi tạo nhanh':
    'Ideal for SMEs or rapid initial deployment',
  'Triển khai nhanh trên hạ tầng MobiFone Cloud': 'Rapid provisioning on MobiFone Cloud',
  'Giao diện quản trị Self-Service trực quan': 'Intuitive Self-Service management portal',
  'Hỗ trợ kỹ thuật tiêu chuẩn 24/7 qua Hotline & Ticket':
    '24/7 standard technical support via Hotline & Ticket',
  'Gói Chuyên nghiệp (Professional)': 'Professional Package',
  'Tối ưu cho doanh nghiệp đang tăng trưởng cần hiệu năng & mở rộng cao':
    'Optimized for growing enterprises requiring high performance & scalability',
  'Bao gồm toàn bộ tính năng Gói Tiêu chuẩn (nhân 3 định mức tài nguyên)':
    'Includes all Standard features (3x resource quota)',
  'Tích hợp bảo mật nâng cao và sao lưu tự động':
    'Integrated enhanced security and automated backups',
  'Cung cấp đầy đủ RESTful API / Webhook tích hợp ERP & CRM':
    'Full RESTful API & Webhook suite for ERP & CRM integration',
  'Kỹ sư giải pháp MobiFone hỗ trợ cấu hình và tối ưu định kỳ':
    'MobiFone engineers provide setup and periodic optimization',
  'Gói Doanh nghiệp lớn (Enterprise VIP)': 'Enterprise VIP Package',
  'Thiết kế riêng cho Tập đoàn, Ngân hàng, Cơ quan Nhà nước (B2G)':
    'Engineered for Corporations, Banks & Government Agencies (B2G)',
  'Bao gồm toàn bộ tính năng nâng cao & Không giới hạn mở rộng quy mô':
    'All advanced capabilities with unlimited horizontal scalability',
  'Hỗ trợ triển khai Hybrid / On-Premise hoặc kênh truyền riêng MPLS':
    'Supports Hybrid / On-Premise or private MPLS leased-line connectivity',
  'Chuyên gia kỹ thuật MobiFone trực chiến 1-1 & Hỗ trợ nghiệm thu hồ sơ thầu':
    '1:1 dedicated MobiFone engineering team & full tender compliance support',

  // ==========================================
  // 11. FOOTER
  // ==========================================
  'Phòng Kinh doanh Giải pháp số — Tổng công ty Viễn thông MobiFone.':
    'Digital Solutions Business Division — MobiFone Telecommunications Corporation.',
  'Công cụ doanh nghiệp': 'Enterprise Tools',
  'Tính toán chi phí & Báo giá': 'Cost Calculator & Quotes',
  'Cổng khách hàng doanh nghiệp': 'Enterprise Client Portal',
  'Liên hệ kinh doanh': 'Sales & Support Contact',
  'Tòa nhà MobiFone, đường Thành Thái, Phường 14, Quận 10, TP. Hồ Chí Minh':
    'MobiFone Building, Thanh Thai St., Ward 14, District 10, Ho Chi Minh City',
  'Hotline Doanh nghiệp:': 'Enterprise Hotline:',
  'Chính sách bảo mật': 'Privacy Policy',
  'Điều khoản dịch vụ': 'Terms of Service',
  'Cam kết SLA': 'SLA Guarantee',

  // ==========================================
  // 12. ADMIN DASHBOARD & LAYOUT
  // ==========================================
  'Tổng quan hệ thống': 'System Overview',
  'Quản lý Đơn hàng': 'Order Management',
  'Nhật ký hoạt động': 'Audit Activity Logs',
  'Tổng quan': 'Overview',
  'Đơn hàng': 'Orders',
  'Cổng Quản trị B2B': 'B2B Admin Portal',
  'Thu gọn menu': 'Collapse sidebar',
  'Xem website': 'View Website',
  'Thông báo đơn hàng mới': 'New Order Notifications',
  'Chưa có thông báo đơn mới trong phiên này.': 'No new order notifications in this session.',
  'Xem tất cả đơn hàng': 'View all orders',
  'Giả lập đơn mới': 'Simulate New Order',
  'Giả lập hết hạn phiên (401)': 'Simulate Session Expired (401)',
  'Tổng đơn': 'Total Orders',
  'Chờ duyệt': 'Pending Review',
  'Đã duyệt': 'Approved',
  'Từ chối': 'Rejected',
  'Tổng giá trị đơn đã duyệt': 'Total Approved Order Value',
  'Tỷ lệ duyệt': 'Approval Rate',
  'Thời gian xử lý TB': 'Avg Processing Time',
  'Dữ liệu minh họa': 'Illustrative data',
  'Biến động số lượng đơn hàng theo ngày': 'Daily Order Volume Trend',
  'Tỷ lệ trạng thái đơn hàng': 'Order Status Breakdown',
  'Số đơn & Giá trị theo nhóm giải pháp': 'Orders & Value by Solution Group',
  'Top 5 sản phẩm được đặt nhiều nhất': 'Top 5 Most Ordered Solutions',
  'Đơn chờ duyệt mới nhất': 'Latest Pending Orders',
  'Xem toàn bộ danh sách đơn →': 'View all orders →',
  'Duyệt': 'Approve',
  'Duyệt đơn': 'Approve Order',
  'Đóng': 'Close',

  // ==========================================
  // 13. ALL 16 PRODUCTS DATA (productsData.ts)
  // ==========================================
  // Pricing units
  'VNĐ / vCPU-RAM / tháng': 'VND / vCPU-RAM / month',
  'VNĐ / cụm VPC / tháng': 'VND / VPC cluster / month',
  'VNĐ / 1 TB lưu trữ / tháng': 'VND / 1 TB storage / month',
  'VNĐ / 1 TB Object / tháng': 'VND / 1 TB Object / month',
  'VNĐ / gói 100 hợp đồng': 'VND / 100-contract pack',
  'VNĐ / gói 300 hóa đơn': 'VND / 300-invoice pack',
  'VNĐ / năm / cá nhân / doanh nghiệp': 'VND / year / individual or corporate',
  'VNĐ / Brandname / tháng': 'VND / Brandname / month',
  'VNĐ / tháng (gồm 1.000 phút gọi AI)': 'VND / month (incl. 1,000 AI call mins)',
  'VNĐ / tổng đài viên / tháng': 'VND / agent seat / month',
  'VNĐ / 1 triệu ký tự hoặc 10 giờ audio': 'VND / 1M chars or 10 audio hrs',
  'VNĐ / gói 1.000 lượt xác thực': 'VND / 1,000-verification pack',
  'VNĐ / hệ thống / tháng': 'VND / system / month',
  'VNĐ / dải IP / tháng': 'VND / IP range / month',
  'VNĐ / tên miền / tháng': 'VND / domain / month',
  'VNĐ / thiết bị / tháng': 'VND / endpoint / month',

  // Common compliance tags
  'An toàn thông tin Cấp độ 4': 'Level-4 Information Security',
  'CeCA Bộ Công Thương': 'MOIT CeCA Certified',
  'Luật Giao dịch điện tử 2023': 'Electronic Transactions Law 2023',
  'Thông tư 78/2021/TT-BTC': 'Circular 78/2021/TT-BTC',
  'Nghị định 123/2020/NĐ-CP': 'Decree 123/2020/ND-CP',
  'Bộ TT&TT Cấp phép': 'MIC Licensed',
  'Nghị định 130/2018/NĐ-CP': 'Decree 130/2018/ND-CP',
  'Nghị định 91/2020/NĐ-CP Chống cuộc gọi rác': 'Decree 91/2020 Anti-Spam Calls',
  'Bộ TT&TT': 'Ministry of Info & Comms (MIC)',
  'Bảo vệ dữ liệu cá nhân Nghị định 13/2023/NĐ-CP': 'Personal Data Protection Decree 13/2023',
  'Nghị định 13/2023/NĐ-CP': 'Decree 13/2023/ND-CP',
  'Chỉ thị 14/CT-TTg': 'Directive 14/CT-TTg',
  'Nghị định 85/2016/NĐ-CP Cấp độ 4': 'Decree 85/2016/ND-CP Level 4',
  'Nghị định 85/2016/NĐ-CP': 'Decree 85/2016/ND-CP',

  // Product 1: Smart Cloud
  'Hạ tầng máy chủ ảo Cloud Server — Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3 (MobiFone Node 3)':
    'Cloud Virtual Server Infrastructure — Data center certified ANSI/TIA-942 Rated 3 (MobiFone Node 3)',
  'Cung cấp năng lực tính toán linh hoạt, độ trễ cực thấp trong nước, bảo mật cấp độ 4 và hỗ trợ kỹ thuật 24/7.':
    'Elastic compute capacity, ultra-low domestic latency, Level-4 security, and 24/7 technical support.',
  'MobiFone Smart Cloud được xây dựng trên hệ thống 8+ trung tâm dữ liệu chuẩn ANSI/TIA-942 Rated 3 (MobiFone Node 3) của MobiFone trải dài trên toàn quốc, giúp doanh nghiệp khởi tạo máy chủ ảo trong 30 giây, mở rộng tài nguyên tức thì và tối ưu tới 45% chi phí đầu tư phần cứng ban đầu.':
    'Built on MobiFone nationwide ANSI/TIA-942 Rated 3 (MobiFone Node 3) data centers, MobiFone Smart Cloud spins up virtual servers in 30 seconds, scales resources elastically, and reduces upfront hardware CAPEX by up to 45%.',
  'MobiFone Smart Cloud được xây dựng trên hệ thống Liên hệ để biết thêm chuẩn ANSI/TIA-942 Rated 3 (MobiFone Node 3) của MobiFone trải dài trên toàn quốc, giúp doanh nghiệp khởi tạo máy chủ ảo trong 30 giây, mở rộng tài nguyên tức thì và tối ưu tới 45% chi phí đầu tư phần cứng ban đầu.':
    'Built on MobiFone nationwide ANSI/TIA-942 Rated 3 (MobiFone Node 3) data center infrastructure, MobiFone Smart Cloud provisions virtual servers in 30 seconds, scales resources instantaneously, and optimizes upfront hardware costs.',
  'Khởi tạo và mở rộng nóng (Auto-Scaling) vCPU, RAM, NVMe SSD không gián đoạn dịch vụ':
    'Zero-downtime hot provisioning & Auto-Scaling of vCPU, RAM, and NVMe SSD',
  'Đường truyền Backbone nội địa tốc độ cao trực tiếp từ mạng lõi MobiFone (40 Gbps)':
    'High-speed domestic Backbone directly linked to MobiFone Core Network (40 Gbps)',
  'Đường truyền Backbone nội địa tốc độ cao trực tiếp từ mạng lõi MobiFone (Liên hệ để biết thêm)':
    'High-speed domestic Backbone directly connected to the MobiFone Core Network',
  'Tích hợp sẵn tường lửa ảo (Virtual Firewall) và chống DDoS lớp mạng cơ bản':
    'Built-in Virtual Firewall and baseline network-layer DDoS protection',
  'Hỗ trợ Kubernetes Cluster (MobiFone Kubernetes Engine) cho kiến trúc Microservices':
    'Managed Kubernetes Cluster (MKE) for modern Microservices architectures',
  'Quản trị tập trung qua Self-Service Portal và RESTful API đầy đủ':
    'Centralized control via Self-Service Portal and full RESTful API',
  'Vi xử lý (CPU)': 'Processor (CPU)',
  'Intel Xeon Gold / Platinum thế hệ mới nhất (3.2 GHz+)':
    'Latest-Gen Intel Xeon Gold / Platinum (3.2 GHz+)',
  'Ổ cứng lưu trữ': 'Storage Drives',
  '100% Enterprise NVMe SSD (IOPS lên tới 128K IOPS)':
    '100% Enterprise NVMe SSD (up to 128K IOPS)',
  '100% Enterprise NVMe SSD (IOPS lên tới Liên hệ để biết thêm)':
    '100% Enterprise NVMe SSD High-Performance Storage',
  'Băng thông trong nước': 'Domestic Bandwidth',
  '1 Gbps không giới hạn lưu lượng': '1 Gbps Unlimited Traffic',

  // Product 2: VPC
  'Đám mây dùng riêng cô lập an toàn tuyệt đối':
    'Strictly Isolated Virtual Private Cloud',
  'Hạ tầng đám mây cô lập về mặt logic với tài nguyên mạng, tường lửa và địa chỉ IP chuyên biệt cho doanh nghiệp.':
    'Logically isolated enterprise cloud with dedicated networking, virtual firewalls, and static IPs.',
  'MobiFone VPC cho phép các tổ chức tài chính, ngân hàng, cơ quan nhà nước và tập đoàn lớn thiết lập một phân vùng mạng riêng ảo trên đám mây, kết nối trực tiếp với hệ thống On-Premise qua kênh truyền riêng MPLS/Leased Line của MobiFone.':
    'MobiFone VPC empowers banks, financial institutions, government agencies, and conglomerates to operate a dedicated virtual private cloud linked to on-premise offices via MobiFone MPLS/Leased Line.',
  'Cô lập hoàn toàn lớp mạng VLAN/VXLAN riêng biệt cho từng tổ chức':
    'Complete VLAN/VXLAN network layer isolation per organization',
  'Kết nối Site-to-Site VPN IPSec hoặc đường truyền riêng MPLS trực tiếp về trụ sở':
    'Site-to-Site IPSec VPN or private MPLS connectivity directly to HQ',
  'Tích hợp cân bằng tải (Load Balancer L4/L7) chịu tải hàng triệu kết nối đồng thời':
    'Integrated L4/L7 Load Balancer handling millions of concurrent sessions',
  'Kiểm soát truy cập phân quyền đa cấp IAM cho đội ngũ quản trị viên CNTT':
    'Granular multi-tier IAM access control for enterprise IT administrators',
  'Tùy chỉnh bảng định tuyến (Routing Table), Subnet và Network ACL chi tiết':
    'Customizable Routing Tables, Subnets, and detailed Network ACLs',
  'Kiến trúc mạng': 'Network Architecture',
  'SDN (Software-Defined Networking) cô lập phần cứng':
    'Hardware-isolated SDN (Software-Defined Networking)',
  'Kết nối Hybrid': 'Hybrid Connectivity',
  'MPLS / Leased Line / IPSec VPN (Tối đa 10 Gbps)':
    'MPLS / Leased Line / IPSec VPN (Up to 10 Gbps)',
  'Cấp phát dải IP tĩnh riêng biệt theo yêu cầu': 'Dedicated static IP ranges on request',
  'Cân bằng tải': 'Load Balancing',

  // Product 3: Backup & DR
  'Sao lưu và phục hồi thảm họa tự động chuẩn RPO/RTO':
    'Automated RPO/RTO Backup & Disaster Recovery',
  'Bảo vệ dữ liệu trọng yếu của doanh nghiệp trước mọi rủi ro mã độc Ransomware, lỗi phần cứng hoặc thảm họa thiên tai.':
    'Protect mission-critical enterprise data against Ransomware, hardware failure, and disasters.',
  'Giải pháp Sao lưu & Phục hồi sau thảm họa (Backup as a Service & Disaster Recovery) nhân bản dữ liệu theo thời gian thực giữa các Trung tâm dữ liệu khác miền địa lý (Bắc - Trung - Nam), đảm bảo khôi phục hệ thống chỉ trong vài phút.':
    'BaaS & Disaster Recovery replicates workloads in real time across geographically separated North–Central–South data centers for rapid recovery within minutes.',
  'Sao lưu tự động theo lịch trình với công nghệ chống trùng lặp dữ liệu (Deduplication)':
    'Automated scheduled backups with inline data deduplication',
  'Kho lưu trữ bất biến (Immutable Backup) ngăn chặn hoàn toàn mã độc tống tiền xóa bản sao lưu':
    'Immutable WORM Backup vault preventing Ransomware deletion or encryption',
  'Nhân bản dữ liệu đa vùng (Geo-Redundant) giữa các Data Center Hà Nội - Đà Nẵng - TP.HCM':
    'Geo-Redundant replication across Hanoi, Da Nang & HCMC Data Centers',
  'Khôi phục tức thì (Instant VM Recovery) cho VMware, Hyper-V và máy chủ vật lý':
    'Instant VM Recovery for VMware, Hyper-V, and physical servers',
  'Mã hóa dữ liệu đầu cuối AES-256 trên đường truyền và tại nơi lưu trữ':
    'End-to-end AES-256 encryption in transit and at rest',
  'Thời gian phục hồi (RTO)': 'Recovery Time Objective (RTO)',
  '< 15 phút cho các hệ thống trọng yếu': '< 15 minutes for critical systems',
  'Điểm khôi phục (RPO)': 'Recovery Point Objective (RPO)',
  'Linh hoạt từ Real-time đến 15 phút': 'Flexible from Real-time to 15 minutes',
  'Chuẩn mã hóa': 'Encryption Standard',
  'Lưu trữ dự phòng': 'Geo-Redundant Copies',
  '3 bản sao trên 2 Trung tâm dữ liệu khác miền': '3 replicas across 2 regional Data Centers',

  // Product 4: Object Storage
  'Lưu trữ đám mây chuẩn S3 không giới hạn dung lượng & Tích hợp CDN':
    'Unlimited S3 Cloud Object Storage & Integrated Edge CDN',
  'Lưu trữ dữ liệu phi cấu trúc, hồ sơ số, video, bản sao lưu với chuẩn giao thức S3 quốc tế và độ bền dữ liệu 99.999999999%.':
    'Store unstructured data, media, digital records & backups with S3 API compatibility and 11-nines durability.',
  'MobiFone Object Storage S3 là nền tảng lưu trữ đối tượng hiệu năng cao dành cho dữ liệu lớn (Big Data), kho tài liệu số hóa, hình ảnh y tế PACS, video giám sát và phân phối nội dung tĩnh trên toàn quốc thông qua mạng lưới MobiFone CDN.':
    'MobiFone Object Storage S3 is a high-throughput object store engineered for Big Data lakes, medical PACS imaging, video archives, and nationwide static asset delivery via MobiFone CDN.',
  'Tương thích 100% giao thức Amazon S3 RESTful API, dễ dàng tích hợp vào mọi phần mềm':
    '100% Amazon S3 RESTful API compatibility for seamless integration',
  'Quản lý vòng đời dữ liệu tự động (Lifecycle Policy) giữa các tầng lưu trữ Hot và Cold':
    'Automated Hot-to-Cold storage Lifecycle Policy management',
  'Cơ chế Object Versioning và Object Lock (WORM) chống ghi đè hoặc xóa trái phép':
    'Object Versioning and WORM Object Lock against accidental overwrite or deletion',
  'Tích hợp trực tiếp mạng phân phối nội dung MobiFone CDN tăng tốc tải file toàn quốc':
    'Direct MobiFone CDN integration for nationwide low-latency asset delivery',
  'Miễn phí hoàn toàn băng thông truyền tải nội mạng MobiFone Cloud':
    'Zero internal transfer fees inside MobiFone Cloud',
  'Giao thức kết nối': 'Protocol',
  'Độ bền dữ liệu': 'Data Durability',
  '99.999999999% (11 số 9 - Erasure Coding)': '99.999999999% (11 nines - Erasure Coding)',
  'Khả năng mở rộng': 'Scalability',
  'Từ hàng Terabyte đến hàng chục Petabyte': 'Scales from Terabytes to tens of Petabytes',
  'Bảo mật lưu trữ': 'Storage Security',

  // Product 5: e-Contract
  'Hợp đồng điện tử có tích hợp chứng thực dấu thời gian Quốc gia':
    'Legally Certified e-Contract with National TSA Timestamping',
  'Số hóa 100% quy trình ký kết hợp đồng, văn bản giữa doanh nghiệp với đối tác, khách hàng và người lao động.':
    '100% digitalized contract workflows between enterprises, partners, customers, and employees.',
  'MobiFone e-Contract là nền tảng giao kết hợp đồng điện tử đã được Bộ Công Thương cấp phép Tổ chức cung cấp dịch vụ chứng thực hợp đồng điện tử (CeCA). Hỗ trợ ký kết đa phương thức, rút ngắn 90% thời gian trình ký và tiết kiệm 85% chi phí in ấn, chuyển phát.':
    'Licensed by MOIT as an official Certified e-Contract Authority (CeCA), MobiFone e-Contract cuts approval turnaround by 90% and eliminates 85% of printing and courier expenses.',
  'Hỗ trợ đầy đủ các loại chữ ký số: USB Token, SmartCA (Ký số từ xa), HSM, eKYC/OTP':
    'Supports all digital signature methods: USB Token, Smart CA, HSM & eKYC/OTP',
  'Tích hợp trục chứng thực hợp đồng điện tử Quốc gia (تích xanh CeCA của Bộ Công Thương)':
    'Integrated with the National e-Contract Authentication Axis (MOIT CeCA)',
  'Thiết lập luồng duyệt đa cấp, ký đồng thời hoặc ký tuần tự hàng nghìn hợp đồng cùng lúc':
    'Multi-tier approval flows with parallel or sequential batch contract signing',
  'Định danh người ký bằng AI eKYC và chống giả mạo văn bản bằng công nghệ Blockchain/Hash':
    'Signer identity verification via AI eKYC and cryptographic Blockchain/Hash integrity',
  'Kết nối sẵn sàng với hệ thống ERP, HRM, CRM (SAP, Oracle, Odoo, Base...)':
    'Ready-to-use connectors for SAP, Oracle, Odoo, Base & enterprise ERP/HRM/CRM',
  'Giá trị pháp lý': 'Legal Validity',
  'Luật Giao dịch điện tử 2023 & Nghị định 130/2018/NĐ-CP':
    'Electronic Transactions Law 2023 & Decree 130/2018/ND-CP',
  'Giấy phép CeCA': 'CeCA License',
  'Bộ Công Thương cấp phép chính thức': 'Officially licensed by MOIT Vietnam',
  'Tốc độ ký hàng loạt': 'Batch Signing Speed',
  'Lên tới 5.000 văn bản / phút qua HSM': 'Up to 5,000 documents / minute via HSM',
  'Lưu trữ hợp đồng': 'Contract Archiving',
  'Lưu trữ an toàn tối thiểu 10 năm trên MobiFone Cloud':
    'Secure 10+ year archive on MobiFone Cloud',

  // Product 6: e-Invoice
  'Hóa đơn điện tử chuẩn Tổng cục Thuế kết nối trực tiếp kế toán & ERP':
    'Tax-Compliant e-Invoice with Direct ERP & Accounting Integration',
  'Phát hành, quản lý, lưu trữ và truyền nhận hóa đơn điện tử có mã/không mã của Cơ quan Thuế nhanh chóng, an toàn tuyệt đối.':
    'Issue, manage, archive, and transmit tax-code & non-code e-invoices directly with tax authorities.',
  'MobiFone e-Invoice là giải pháp Hóa đơn điện tử đáp ứng đầy đủ Thông tư 78/2021/TT-BTC và Nghị định 123/2020/NĐ-CP. Là tổ chức truyền nhận dữ liệu hóa đơn điện tử trực tiếp với Tổng cục Thuế, hệ thống hỗ trợ xuất hàng triệu hóa đơn mỗi ngày và khởi tạo hóa đơn từ máy tính tiền.':
    'Fully compliant with Circular 78 and Decree 123, MobiFone e-Invoice acts as an official direct Tax Authority transmitter supporting millions of daily invoices and real-time POS receipts.',
  'Kết nối truyền nhận dữ liệu trực tiếp 24/7 với cổng của Tổng cục Thuế':
    'Direct 24/7 automated data transmission to the General Department of Taxation',
  'Hỗ trợ hóa đơn khởi tạo từ máy tính tiền (POS) cho chuỗi bán lẻ, nhà hàng, siêu thị':
    'Supports instant POS-generated e-invoices for retail chains, F&B & supermarkets',
  'Phát hành và ký số tốc độ cao hàng chục nghìn hóa đơn cùng lúc bằng HSM / Smart CA':
    'High-speed batch issuance & HSM / Smart CA digital signing for tens of thousands of invoices',
  'Tích hợp hai chiều với các phần mềm kế toán phổ biến (MISA, FAST, Bravo, SAP, Oracle)':
    'Two-way integration with MISA, FAST, Bravo, SAP, and Oracle accounting/ERP',
  'Kho mẫu hóa đơn chuẩn đa ngành nghề, tự động gửi hóa đơn qua Email và SMS cho khách hàng':
    'Industry-standard invoice templates with automated Email & SMS customer delivery',
  'Chuẩn pháp lý': 'Regulatory Compliance',
  'Nghị định 123/2020/NĐ-CP & Thông tư 78/2021/TT-BTC':
    'Decree 123/2020/ND-CP & Circular 78/2021/TT-BTC',
  'Vai trò tổ chức': 'Accredited Role',
  'Tổ chức cung cấp & truyền nhận dữ liệu HĐĐT được Tổng cục Thuế công nhận':
    'Accredited e-Invoice Provider & Direct Tax Authority Transmission Hub',
  'Thời hạn lưu trữ': 'Retention Period',
  '10 năm miễn phí trên hạ tầng MobiFone Cloud': '10 years free on MobiFone Cloud',
  'Hiệu năng ký xuất': 'Issuance Throughput',
  'Lên tới 10.000 hóa đơn / phút (Ký số HSM)': 'Up to 10,000 invoices / minute (HSM)',

  // Product 7: Smart CA
  'Dịch vụ chữ ký số từ xa không cần phần cứng USB Token':
    'Cloud Remote Digital Signature Without USB Hardware Tokens',
  'Ký số mọi lúc mọi nơi trên điện thoại di động, máy tính bảng với mức độ tin cậy và pháp lý cao nhất.':
    'Sign legally binding documents anytime, anywhere from mobile or tablet without a USB Token.',
  'MobiFone Smart CA ứng dụng chuẩn ký số từ xa (Remote Signing) tiên tiến của Châu Âu (eIDAS). Lãnh đạo doanh nghiệp có thể phê duyệt và ký số trực tiếp trên ứng dụng di động qua xác thực sinh trắc học FaceID/Vân tay cho hóa đơn điện tử, thuế, bảo hiểm xã hội và hợp đồng.':
    'Built on European eIDAS Remote Signing standards, MobiFone Smart CA enables executives to approve and digitally sign tax filings, social insurance, e-invoices, and contracts via FaceID or fingerprint.',
  'Ký số trực tiếp trên Smartphone (iOS/Android) mà không cần cắm USB Token vào máy tính':
    'Sign directly from iOS/Android Smartphones with zero USB Token hardware required',
  'Quản lý khóa bí mật tập trung trên thiết bị phần cứng HSM đạt chuẩn FIPS 140-2 Level 3':
    'Private keys safeguarded in FIPS 140-2 Level 3 certified Cloud HSM',
  'Xác thực hai nhân tố (2FA) kết hợp sinh trắc học FaceID / TouchID chống chiếm quyền':
    'Two-factor authentication with FaceID / TouchID biometrics against hijacking',
  'Tích hợp sẵn với Cổng dịch vụ công Quốc gia, Thuế điện tử, Hải quan, BHXH và e-Invoice':
    'Pre-integrated with National Public Service Portal, Tax, Customs, Social Security & e-Invoice',
  'Hỗ trợ ký số tốc độ cao cho các giao dịch ngân hàng, chứng khoán và thương mại điện tử':
    'High-speed signing APIs for digital banking, brokerage, and e-commerce transactions',
  'Tiêu chuẩn kỹ thuật': 'Technical Standard',
  'Thông tư 16/2019/TT-BTTTT & Chuẩn Châu Âu eIDAS':
    'Circular 16/2019/TT-BTTTT & European eIDAS Standard',
  'Bảo mật khóa HSM': 'HSM Key Protection',
  'Thuật toán mã hóa': 'Cryptographic Algorithm',
  'Thiết bị hỗ trợ': 'Supported Platforms',

  // Product 8: Voice Brandname
  'Cuộc gọi thương hiệu hiển thị tên doanh nghiệp trên màn hình':
    'Branded Caller ID Displaying Your Company Name on Customer Screens',
  'Xóa bỏ tình trạng số lạ gây phiền toái, tăng tỷ lệ bắt máy lên tới 85% - 92%.':
    'Eliminate unknown-number distrust and boost customer call answer rates up to 85%–92%.',
  'Giải pháp MobiFone Voice Brandname giúp hiển thị tên thương hiệu của doanh nghiệp hoặc cơ quan tổ chức ngay trên màn hình điện thoại của khách hàng khi gọi đến, khẳng định uy tín thương hiệu và tuân thủ nghiêm ngặt quy định chống cuộc gọi rác của Nhà nước.':
    'MobiFone Voice Brandname displays your registered organization name on recipient mobile screens upon ringing, building instant trust and complying with Decree 91 anti-spam call regulations.',
  'Hiển thị chính xác tên thương hiệu đã đăng ký với Cục An toàn thông tin trên màn hình máy nhận':
    'Displays AIS-registered brand name natively on recipient handset screens',
  'Kết nối SIP Trunking dễ dàng với mọi hệ thống tổng đài IP PBX hoặc Cloud Contact Center':
    'Plug-and-play SIP Trunking compatibility with any IP PBX or Cloud Contact Center',
  'Tăng tỷ lệ bắt máy của khách hàng từ 25% lên tới 85% - 92%':
    'Increases customer answer rates from ~25% up to 85%–92%',
  'Báo cáo thống kê chi tiết theo thời gian thực về lưu lượng, tỷ lệ kết nối thành công':
    'Real-time call traffic analytics and connection success reports',
  'Hỗ trợ đăng ký trọn gói Giấy chứng nhận tên định danh quốc gia nhanh chóng':
    'Turnkey assistance with National Brandname Identifier registration',
  'Chuẩn kết nối': 'Connectivity',
  'SIP Trunking / WebRTC / API tích hợp CRM': 'SIP Trunking / WebRTC / CRM API',
  'Mạng di động hỗ trợ': 'Carrier Support',
  'MobiFone và liên mạng nội địa Việt Nam': 'MobiFone & all domestic mobile carriers in Vietnam',
  'Độ dài Brandname': 'Brandname Length',
  'Tối đa 11 ký tự chữ và số chuẩn định danh': 'Up to 11 alphanumeric characters',
  'Độ trễ hiển thị': 'Display Latency',
  'Tức thì (0ms) ngay khi đổ chuông': 'Instant (0ms) upon incoming ring',

  // Product 9: AI Voicebot
  'Trợ lý ảo gọi tự động thông minh bằng giọng nói tự nhiên':
    'Intelligent Conversational AI Voice Assistant',
  'Tự động hóa hàng triệu cuộc gọi đến và gọi đi với khả năng hiểu ngữ cảnh tiếng Việt và đối thoại 2 chiều mượt mà.':
    'Automate millions of inbound and outbound calls with natural Vietnamese NLU and two-way dialogue.',
  'MobiFone AI Voicebot sử dụng mô hình xử lý ngôn ngữ tự nhiên (NLP) và công nghệ tổng hợp tiếng nói (TTS) độc quyền do kỹ sư MobiFone phát triển, tối ưu cho ngữ điệu 3 miền Bắc - Trung - Nam, giúp doanh nghiệp tiết kiệm tới 65% nhân sự trực tổng đài.':
    'Powered by MobiFone proprietary Vietnamese NLP and neural TTS tuned for Northern, Central, and Southern dialects, automating routine calls and reducing call center staffing load by up to 65%.',
  'MobiFone AI Voicebot sử dụng mô hình xử lý ngôn ngữ tự nhiên (NLP) và công nghệ tổng hợp tiếng nói (TTS) độc quyền do kỹ sư MobiFone phát triển, tối ưu cho ngữ điệu 3 miền Bắc - Trung - Nam, giúp doanh nghiệp tiết kiệm tới Liên hệ để biết thêm nhân sự trực tổng đài.':
    'Powered by MobiFone proprietary Vietnamese NLP and neural TTS tuned for Northern, Central, and Southern dialects, automating routine inbound and outbound customer calls smoothly.',
  'Giọng nói AI tự nhiên đa vùng miền (Hà Nội, Huế, Sài Gòn), tự động ngắt nghỉ theo ngữ cảnh':
    'Natural multi-region AI voices (Hanoi, Hue, Saigon) with contextual prosody',
  'Xử lý đồng thời tới 10.000 cuộc gọi (Inbound & Outbound) cho các chiến dịch nhắc lịch, khảo sát, CSKH':
    'Handles up to 10,000 concurrent Inbound & Outbound calls for reminders, surveys & care',
  'Nhận diện giọng nói tiếng Việt (STT) chính xác trên 99.8% kể cả trong môi trường có tạp âm':
    '99.8% Vietnamese speech recognition accuracy even in noisy environments',
  'Nhận diện giọng nói tiếng Việt (STT) chính xác trên Liên hệ để biết thêm kể cả trong môi trường có tạp âm':
    'High-accuracy Vietnamese speech recognition tuned for noisy call conditions',
  'Trình kéo thả kịch bản hội thoại No-Code trực quan cho bộ phận nghiệp vụ':
    'Visual No-Code drag-and-drop conversation flow builder for operations teams',
  'Tự động chuyển cuộc gọi mượt mà cho tổng đài viên con người khi gặp tình huống phức tạp':
    'Seamless warm handoff to human agents for complex inquiries',
  'Độ trễ phản hồi thoại': 'Voice Response Latency',
  '< 200ms (Tương đương giao tiếp người thật)': '< 200ms (Human-like conversational speed)',
  'Liên hệ để biết thêm (Tương đương giao tiếp người thật)': 'Human-like conversational responsiveness',
  'Độ chính xác STT': 'STT Accuracy',
  '99.8% đối với tiếng Việt 3 miền': '99.8% across 3 Vietnamese regional accents',
  'Liên hệ để biết thêm đối với tiếng Việt 3 miền': 'Optimized for 3 Vietnamese regional accents',
  'Năng lực gọi đồng thời': 'Concurrent Capacity',
  'Tích hợp hệ thống': 'Integrations',

  // Product 10: 3C Contact Center
  'Tổng đài đa kênh hợp nhất CRM và Hotline di động':
    'Omnichannel Cloud Contact Center with Unified CRM & Mobile Hotline',
  'Giải pháp tổng đài thông minh toàn diện trên nền tảng đám mây, nhân viên trực tổng đài nghe gọi bằng smartphone mọi nơi.':
    'All-in-one cloud contact center allowing agents to handle customer calls anywhere via smartphone or browser.',
  'MobiFone 3C (Cloud Contact Center) hợp nhất mọi kênh giao tiếp khách hàng từ Thoại di động, Số cố định, Hotline 1800/1900, Zalo OA, Facebook Messenger, Livechat và Email trên một màn hình duy nhất mà không cần đầu tư phần cứng tổng đài.':
    'MobiFone 3C unifies Mobile SIM Voice, 1800/1900 hotlines, Zalo OA, Facebook Messenger, Livechat, and Email in one unified agent desktop with zero PBX hardware.',
  'Nghe và gọi ra trực tiếp bằng sóng di động MobiFone hoặc WebRTC / App mà không lo rớt mạng Internet':
    'Take and place calls over MobiFone cellular voice or WebRTC/App reliably',
  'Định tuyến cuộc gọi thông minh (Smart ACD) tới đúng nhân viên phụ trách khách hàng đó':
    'Smart ACD call routing directly to the assigned account representative',
  'Hiển thị hồ sơ 360 độ và lịch sử tương tác của khách hàng ngay khi có cuộc gọi đến (Pop-up CRM)':
    'Instant 360-degree customer profile and history CRM Pop-up on incoming ring',
  'Giám sát thời gian thực (Real-time Dashboard), nghe xen, nhắc thầm và chấm điểm cuộc gọi bằng AI':
    'Real-time supervisor dashboard with whisper, barge-in, and AI call QA scoring',
  'Ghi âm 100% cuộc gọi và tự động chuyển đổi thành văn bản để tra cứu từ khóa':
    '100% call recording with automated speech-to-text keyword indexing',
  'Kênh hỗ trợ': 'Supported Channels',
  'Đầu số tích hợp': 'Supported Numbers',
  'Đầu số di động MobiFone, 1900, 1800, Số cố định':
    'MobiFone Mobile Numbers, 1900, 1800 & Landlines',
  'Thời gian triển khai': 'Provisioning Time',
  'Kích hoạt sử dụng ngay trong 2 giờ làm việc': 'Ready and active within 2 business hours',
  'Ghi âm lưu trữ': 'Recording Retention',
  'Mặc định 12 tháng (Mở rộng không giới hạn)': '12 months standard (Unlimited expansion)',

  // Product 11: Speech Platform
  'API chuyển đổi âm thanh và văn bản tiếng Việt độ chính xác cao':
    'High-Accuracy Vietnamese Text-to-Speech & Speech-to-Text API',
  'Cung cấp API Text-to-Speech truyền cảm và Speech-to-Text bóc băng âm thanh chuyên dụng cho lập trình viên và doanh nghiệp.':
    'Expressive Vietnamese TTS and multi-speaker meeting transcription STT APIs for developers and enterprises.',
  'Bộ công cụ AI Speech API của MobiFone cung cấp dịch vụ chuyển văn bản thành giọng nói (TTS) và bóc băng ghi âm cuộc họp, phiên tòa, tổng đài thành văn bản (STT) với khả năng phân tách người nói (Speaker Diarization) chính xác.':
    'MobiFone Speech Platform delivers natural Text-to-Speech synthesis and automated Speech-to-Text transcription with accurate Speaker Diarization for meetings, courts, and call centers.',
  'Hơn 15 giọng đọc AI cao cấp (Nam/Nữ, Bắc/Trung/Nam) phù hợp đọc báo, sách nói, thông báo tự động':
    '15+ studio-quality AI voices (Male/Female, North/Central/South) for media & announcements',
  'Bóc băng ghi âm cuộc họp tự động kèm phân tách từng người phát biểu (Speaker Identification)':
    'Automated meeting transcription with accurate Speaker Diarization',
  'Tùy chỉnh từ điển thuật ngữ chuyên ngành (Y tế, Ngân hàng, Pháp luật, Viễn thông)':
    'Custom domain vocabularies (Healthcare, Banking, Legal, Telecom)',
  'Hỗ trợ triển khai On-Premise đóng gói hoàn toàn trong mạng nội bộ cho các cơ quan bảo mật cao':
    'Supports full Air-Gapped On-Premise deployment for strict data confidentiality',
  'Tốc độ tổng hợp âm thanh Streaming thời gian thực': 'Real-time streaming audio synthesis',
  'Chuẩn âm thanh đầu ra': 'Output Audio Formats',
  'Tốc độ bóc băng': 'Transcription Speed',
  '1 giờ ghi âm xử lý trong 90 giây': '1 hour of audio transcribed in 90 seconds',
  'Triển khai On-Premise': 'On-Premise Packaging',
  'Hỗ trợ Docker / Kubernetes với GPU NVIDIA': 'Docker / Kubernetes with NVIDIA GPU acceleration',

  // Product 12: eKYC & AI OCR
  'Định danh khách hàng điện tử sinh trắc học & Bóc tách văn bản AI':
    'Biometric Digital Identity Verification (eKYC) & Intelligent Document OCR',
  'Xác thực danh tính khách hàng từ xa trong 3 giây với công nghệ nhận diện khuôn mặt Liveness Detection và đọc CCCD gắn chip.':
    'Verify customer identity remotely in 3 seconds with 3D Liveness Detection and NFC chip ID reading.',
  'MobiFone eKYC & AI OCR là nền tảng thị giác máy tính (Computer Vision) giúp ngân hàng, công ty chứng khoán, bảo hiểm và doanh nghiệp số hóa quy trình mở tài khoản trực tuyến, xác thực CCCD gắn chip và tự động bóc tách dữ liệu từ hàng trăm loại giấy tờ, biểu mẫu hành chính.':
    'Powered by advanced Computer Vision, MobiFone eKYC & AI OCR streamlines remote onboarding for banks, brokers, and insurers with NFC ID verification and >99.2% document extraction accuracy.',
  'Bóc tách thông tin CCCD/CMND, Hộ chiếu, Giấy phép lái xe, Đăng ký kinh doanh chính xác trên 99.2%':
    'Extracts fields from National ID, Passport, Driver License & Business License at >99.2% accuracy',
  'Công nghệ Face Matching & 3D Liveness Detection chống giả mạo bằng ảnh in, video phát lại hoặc mặt nạ 3D':
    'Face Matching & 3D Liveness Detection blocking photo, replay video, and 3D mask spoofing',
  'Hỗ trợ đọc và đối soát dữ liệu trực tiếp từ chip NFC trên Căn cước công dân gắn chip':
    'Direct NFC chip reading and cryptographic validation for Vietnam e-ID cards',
  'Cung cấp bộ SDK nhẹ và mượt mà cho iOS, Android, Flutter, React Native và Web':
    'Lightweight native SDKs for iOS, Android, Flutter, React Native, and Web',
  'Tự động phát hiện giấy tờ bị cắt góc, chỉnh sửa, photocopy hoặc chụp qua màn hình thiết bị khác':
    'Automated detection of cropped, tampered, photocopied, or screen-captured documents',
  'Thời gian xử lý eKYC': 'eKYC Turnaround',
  '< 1.8 giây cho toàn trình OCR + Face Match': '< 1.8 seconds end-to-end OCR + Face Match',
  'Chống giả mạo sinh trắc': 'Anti-Spoofing Standard',
  'Đạt chuẩn quốc tế ISO/IEC 30107-3 (PAD Level 2)': 'ISO/IEC 30107-3 (PAD Level 2) Certified',
  'Độ chính xác OCR tiếng Việt': 'Vietnamese OCR Accuracy',
  '99.2% - 99.6% trên chữ in và biểu mẫu': '99.2%–99.6% on printed documents & forms',
  'Tích hợp đa nền tảng': 'Cross-Platform Integration',

  // Product 13: SOC 24/7
  'Trung tâm giám sát và điều hành an toàn thông tin 24/7':
    '24/7 Managed Security Operations Center (SOC)',
  'Bảo vệ toàn diện hệ thống CNTT của doanh nghiệp với đội ngũ chuyên gia an ninh mạng hàng đầu và công nghệ SIEM/SOAR hiện đại.':
    'Round-the-clock enterprise IT security monitoring powered by SIEM/SOAR and certified cyber specialists.',
  'Dịch vụ Giám sát An toàn thông tin MobiFone SOC (Security Operations Center) giúp các cơ quan nhà nước, ngân hàng và doanh nghiệp phát hiện sớm, ngăn chặn kịp thời các cuộc tấn công có chủ đích (APT), mã độc tống tiền và lỗ hổng bảo mật 24/7/365.':
    'MobiFone SOC continuously detects and contains APT intrusions, ransomware, and vulnerabilities 24/7/365 for government agencies, banks, and enterprises.',
  'Thu thập và phân tích tương quan nhật ký (Log Correlation) trên nền tảng SIEM thế hệ mới':
    'High-speed Log Correlation & analytics on next-generation SIEM',
  'Tự động hóa phản ứng sự cố (SOAR) cô lập máy trạm bị nhiễm mã độc trong dưới 60 giây':
    'Automated SOAR incident response isolating compromised endpoints in under 60 seconds',
  'Giám sát trực chiến 24/7/365 bởi đội ngũ kỹ sư an toàn thông tin đạt chứng chỉ quốc tế (CISSP, CEH, OSCP)':
    '24/7/365 monitoring by CISSP, CEH & OSCP certified security engineers',
  'Rà quét lỗ hổng bảo mật định kỳ và kiểm thử xâm nhập (Pentest) cho ứng dụng Web/Mobile':
    'Scheduled vulnerability scanning and Web/Mobile penetration testing',
  'Kết nối chia sẻ dữ liệu mối đe dọa (Threat Intelligence) trực tiếp với Trung tâm Giám sát ATTT Quốc gia (NCSC)':
    'Direct Threat Intelligence synchronization with the National Cyber Security Center (NCSC)',
  'Thời gian phát hiện (MTTD)': 'Mean Time to Detect (MTTD)',
  '< 5 phút từ khi xuất hiện hành vi bất thường': '< 5 minutes from anomalous activity',
  'Thời gian phản ứng (MTTR)': 'Mean Time to Respond (MTTR)',
  '< 15 phút cô lập mối đe dọa': '< 15 minutes threat containment',
  'Kết nối NCSC': 'NCSC Connectivity',
  'Tích hợp sẵn chuẩn kết nối về Cục An toàn thông tin':
    'Pre-integrated reporting link to Authority of Information Security (AIS)',
  'Chứng nhận hệ thống': 'Compliance Level',
  'Đáp ứng Nghị định 85/2016/NĐ-CP (Cấp độ 3 & 4)':
    'Compliant with Decree 85/2016/ND-CP (Level 3 & 4)',

  // Product 14: Anti-DDoS CleanPipe
  'Lá chắn phòng vệ tấn công từ chối dịch vụ băng thông lớn':
    'High-Capacity Backbone DDoS Scrubbing Shield',
  'Bảo vệ website, cổng thanh toán và máy chủ doanh nghiệp trước các đợt tấn công bùng phát lên tới hàng trăm Gbps.':
    'Shield websites, payment gateways, and servers from multi-hundred-Gbps volumetric DDoS floods.',
  'Tận dụng lợi thế nhà mạng viễn thông lớn với hệ thống Scrubbing Center đặt ngay tại cổng kết nối mạng lõi (Backbone), MobiFone Anti-DDoS lọc sạch lưu lượng tấn công ngay từ biên mạng trước khi chạm tới hạ tầng của doanh nghiệp.':
    'Leveraging Scrubbing Centers embedded directly in MobiFone core telecommunications backbone, Anti-DDoS CleanPipe neutralizes malicious floods before they reach your network.',
  'Ngăn chặn toàn diện tấn công DDoS ở cả tầng Mạng (L3/L4) và tầng Ứng dụng (L7 HTTP/HTTPS Flood)':
    'Full-spectrum L3/L4 network & L7 HTTP/HTTPS application DDoS mitigation',
  'Lọc sạch lưu lượng độc hại (CleanPipe) ngay tại mạng lõi MobiFone mà không gây nghẽn đường truyền doanh nghiệp':
    'CleanPipe traffic scrubbing at MobiFone core backbone preventing link saturation',
  'Tự động học thói quen lưu lượng (Behavioral AI) để phân biệt người dùng thật và mạng Botnet':
    'Behavioral AI profiling accurately separating genuine traffic from botnets',
  'Cổng theo dõi lưu lượng tấn công trực quan theo thời gian thực':
    'Real-time DDoS attack telemetry & mitigation dashboard',
  'Không cần thay đổi kiến trúc mạng hay lắp đặt thiết bị phần cứng tại chỗ':
    'Zero hardware appliance installation or topology overhaul needed',
  'Năng lực lọc tấn công': 'Mitigation Capacity',
  'Lên tới 500+ Gbps tại Scrubbing Center nội địa':
    'Up to 500+ Gbps across domestic Scrubbing Centers',
  'Thời gian kích hoạt lọc': 'Mitigation Trigger',
  'Tự động dưới 3 giây khi phát hiện ngập lụt': 'Automatic under 3 seconds upon flood detection',
  'Lớp bảo vệ': 'Protection Layers',
  'Độ trễ tăng thêm': 'Added Latency',
  '< 1ms trong quá trình lọc lưu lượng': '< 1ms during active scrubbing',

  // Product 15: Cloud WAF
  'Tường lửa ứng dụng web và bảo vệ giao diện lập trình API':
    'Web Application Firewall & API Security Gateway',
  'Ngăn chặn tin tặc khai thác lỗ hổng website, đánh cắp dữ liệu khách hàng và tấn công bot độc hại.':
    'Block website exploits, customer data exfiltration, OWASP Top 10 attacks, and malicious scrapers.',
  'MobiFone Cloud WAF bảo vệ các cổng thông tin điện tử, ứng dụng thương mại điện tử và hệ thống Mobile App API khỏi Top 10 lỗ hổng bảo mật nghiêm trọng nhất theo OWASP (SQL Injection, XSS, CSRF, RCE) và vá lỗi ảo tức thì.':
    'MobiFone Cloud WAF defends web portals, e-commerce sites, and Mobile APIs against OWASP Top 10 vulnerabilities (SQLi, XSS, CSRF, RCE) with instant virtual patching.',
  'Bảo vệ toàn diện trước danh sách lỗ hổng OWASP Top 10 và các lỗ hổng Zero-day mới phát sinh':
    'Comprehensive defense against OWASP Top 10 and emerging Zero-Day vulnerabilities',
  'Bảo vệ chuyên sâu cho cổng giao tiếp API (REST/GraphQL) chống cào dữ liệu và tấn công vét cạn mật khẩu':
    'Deep REST/GraphQL API protection against credential stuffing and automated scraping',
  'Cơ chế Vá lỗi ảo (Virtual Patching) giúp bảo vệ ứng dụng ngay cả khi chưa kịp sửa mã nguồn':
    'Instant Virtual Patching shields apps before source-code hotfixes are deployed',
  'Tích hợp mạng phân phối nội dung (CDN) giúp tăng tốc độ tải trang web trên toàn quốc':
    'Built-in Edge CDN accelerates nationwide web & API response speed',
  'Quản lý chứng chỉ bảo mật SSL/TLS tự động và hỗ trợ chuẩn HTTP/3 mới nhất':
    'Automated SSL/TLS certificate lifecycle management and HTTP/3 support',
  'Chuẩn bảo vệ': 'Security Coverage',
  'Cập nhật tập luật': 'Ruleset Updates',
  'Tự động cập nhật Zero-day Rules từ MobiFone Threat Lab':
    'Automated Zero-day rules pushed by MobiFone Threat Lab',
  'Chứng chỉ SSL/TLS': 'SSL/TLS Certificates',
  'Miễn phí Auto-renew SSL hoặc Custom EV SSL': 'Free Auto-renew SSL or Custom EV SSL',
  'Tích hợp triển khai': 'Onboarding',
  'Chuyển đổi DNS trong 5 phút, không cần cài đặt': '5-minute DNS onboarding, zero agent setup',

  // Product 16: Endpoint Security (EDR)
  'Bảo vệ máy trạm & Máy chủ chống mã độc tống tiền bằng AI':
    'AI-Powered Endpoint Detection, Response & Ransomware Rollback',
  'Phát hiện, cô lập tức thì mã độc Ransomware, tấn công không tập tin (Fileless Malware) trên toàn bộ máy tính nhân viên và máy chủ.':
    'Detect and isolate Ransomware and fileless malware instantaneously across workstations and servers.',
  'MobiFone Endpoint Security (EDR) là giải pháp phòng vệ điểm cuối thế hệ mới thay thế các phần mềm Antivirus truyền thống. Bằng cách phân tích hành vi bằng trí tuệ nhân tạo (Behavioral AI) và kết nối trực tiếp với MobiFone SOC 24/7, hệ thống ngăn chặn hiệu quả các cuộc tấn công mã hóa dữ liệu tống tiền và tự động khôi phục tệp tin bị xâm hại.':
    'Replacing legacy antivirus, MobiFone EDR leverages Behavioral AI and live MobiFone SOC telemetry to halt ransomware encryption and automatically roll back affected files.',
  'Phát hiện mã độc thế hệ mới và Ransomware dựa trên phân tích hành vi AI (không phụ thuộc mẫu chữ ký cũ)':
    'Behavioral AI threat detection stopping zero-day & fileless Ransomware without signature lag',
  'Tự động cô lập máy tính bị tấn công khỏi mạng nội bộ chỉ với 1 cú nhấp chuột để chống lây lan ngang':
    '1-click network isolation quarantines compromised hosts to prevent lateral spread',
  'Cơ chế Ransomware Rollback tự động khôi phục các file tài liệu vừa bị mã độc tống tiền can thiệp':
    'Automated Ransomware Rollback restores tampered documents to clean state',
  'Kiểm soát thiết bị ngoại vi (USB, ổ cứng rời) và ngăn chặn thất thoát dữ liệu nhạy cảm (DLP cơ bản)':
    'Peripheral USB/drive control and baseline Data Loss Prevention (DLP)',
  'Agent siêu nhẹ (< 1.5% CPU), quản trị tập trung hàng nghìn máy trạm trên bảng điều khiển đám mây':
    'Ultra-lightweight agent (< 1.5% CPU) centrally managed from a single cloud console',
  'Hệ điều hành hỗ trợ': 'Supported OS',
  'Tài nguyên tiêu thụ': 'Resource Footprint',
  '< 80 MB RAM & < 1.5% CPU trên máy trạm': '< 80 MB RAM & < 1.5% CPU overhead',
  'Thời gian cô lập mạng': 'Host Isolation Time',
  'Tức thì (< 3 giây) khi phát hiện hành vi mã hóa file':
    'Instant (< 3 seconds) upon anomalous encryption behavior',
  'Liên kết giám sát': 'SOC Integration',
  'Đồng bộ cảnh báo trực tiếp về MobiFone SOC 24/7':
    'Real-time alert telemetry synced to MobiFone SOC 24/7',

  // ==========================================
  // 14. PRODUCT DETAIL EXTENDED META & USE CASES
  // ==========================================
  // Common departments & industries
  'Khối CNTT & Vận hành': 'IT & Operations Division',
  'Khối Kinh doanh số': 'Digital Business Division',
  'Trung tâm Phát triển phần mềm': 'Software Engineering Center',
  'Tài chính - Ngân hàng': 'Banking & Finance',
  'Thương mại điện tử': 'E-Commerce',
  'Sản xuất công nghiệp': 'Industrial Manufacturing',
  'Cơ quan Nhà nước': 'Government Agencies',
  'Khối An toàn thông tin & Hạ tầng': 'Infosec & Infrastructure Division',
  'Ban Công nghệ thông tin': 'IT Governance Board',
  'Tập đoàn đa ngành': 'Multi-Industry Conglomerate',
  'Ngân hàng & Chứng khoán': 'Banking & Securities',
  'Bảo hiểm': 'Insurance',
  'Tập đoàn Đa quốc gia': 'Multinational Corporations',
  'Bộ Ban Ngành': 'Ministries & Public Sector',
  'Bộ phận Quản trị hệ thống': 'System Administration Team',
  'Khối Công nghệ & Quản trị rủi ro': 'Technology & Risk Management',
  'Đội ngũ DBA & System Admin': 'DBA & System Admin Team',
  'Y tế & Bệnh viện': 'Healthcare & Hospitals',
  'Tài chính - Kế toán': 'Finance & Accounting',
  'Sản xuất & Logistics': 'Manufacturing & Logistics',
  'Giáo dục & Đào tạo': 'Education & Training',
  'Khối Công nghệ & Lưu trữ số': 'Technology & Digital Archiving',
  'Đội ngũ Phát triển sản phẩm số': 'Digital Product Engineering',
  'Trung tâm Dữ liệu & AI': 'Data & AI Center',
  'Truyền thông & OTT': 'Media & OTT',
  'Y tế & Chẩn đoán hình ảnh': 'Healthcare & Medical Imaging',
  'Giáo dục trực tuyến': 'Online Education (EdTech)',
  'Khối Kinh doanh & Mua sắm': 'Sales & Procurement',
  'Phòng Nhân sự (HR)': 'Human Resources (HR)',
  'Ban Pháp chế & Ban Giám đốc': 'Legal & Executive Board',
  'Bất động sản & Xây dựng': 'Real Estate & Construction',
  'Tài chính - Bảo hiểm': 'Finance & Insurance',
  'Chuỗi Bán lẻ & Phân phối': 'Retail & Distribution Chains',
  'Dịch vụ & Nhân sự': 'Services & HR',
  'Phòng Tài chính - Kế toán': 'Finance & Accounting Dept.',
  'Khối Vận hành Chuỗi cửa hàng': 'Retail Chain Operations',
  'Khối CNTT & Kế toán trưởng': 'IT & Chief Accountant Office',
  'Bán lẻ & Siêu thị': 'Retail & Supermarkets',
  'Nhà hàng & Khách sạn': 'Hospitality & F&B',
  'Xăng dầu & Năng lượng': 'Oil, Gas & Energy',
  'Doanh nghiệp SME & Tập đoàn': 'SMEs & Large Enterprises',
  'Ban Giám đốc & Lãnh đạo': 'Executive Leadership',
  'Phòng Kế toán & Hành chính': 'Accounting & Administration',
  'Khối Ngân hàng số & Y tế số': 'Digital Banking & e-Health',
  'Mọi loại hình Doanh nghiệp': 'All Enterprise Types',
  'Bệnh viện (Bệnh án điện tử)': 'Hospitals (EMR / e-Medical Records)',
  'Cá nhân & Hộ kinh doanh': 'Individuals & Household Businesses',
  'Khối Kinh doanh & Telesales': 'Sales & Telesales Division',
  'Trung tâm Chăm sóc khách hàng': 'Customer Care Center',
  'Khối Marketing & Pháp chế': 'Marketing & Compliance Division',
  'Ngân hàng & Tài chính': 'Banking & Financial Services',
  'Bất động sản': 'Real Estate',
  'Giáo dục & Tuyển sinh': 'Education & Admissions',
  'Bệnh viện & Thẩm mỹ viện': 'Hospitals & Clinics',
  'Khối Vận hành & Tài chính': 'Operations & Finance',
  'Trung tâm CSKH (Call Center)': 'Customer Contact Center',
  'Khối Chăm sóc khách hàng & Marketing': 'Customer Care & Marketing',
  'Thương mại điện tử & Logistics': 'E-Commerce & Logistics',
  'Y tế & Bảo hiểm': 'Healthcare & Insurance',
  'Viễn thông & Điện lực': 'Telecom & Power Utilities',
  'Đội ngũ Sales & CSKH': 'Sales & Customer Support',
  'Trung tâm Dịch vụ khách hàng': 'Customer Service Hub',
  'Quản lý Call Center & QA': 'Call Center Management & QA',
  'Bán lẻ & Chuỗi cửa hàng': 'Retail & Store Chains',
  'Bất động sản & Du lịch': 'Real Estate & Hospitality',
  'Logistics & Giao nhận': 'Logistics & Delivery',
  'Giáo dục & Y tế': 'Education & Healthcare',
  'Văn phòng UBND, Tòa án & Tập đoàn': 'Government Offices, Courts & Enterprises',
  'Tòa soạn báo, Đài truyền thanh & Nội dung số': 'Newsrooms, Broadcasters & Digital Media',
  'Khối Cơ quan Nhà nước & CNTT': 'Public Sector & IT Teams',
  'Cơ quan Nhà nước & Hành chính': 'Government & Public Administration',
  'Báo chí & Xuất bản': 'Press & Publishing',
  'Ngân hàng & Tổng đài': 'Banking & Contact Centers',
  'Phát triển Phần mềm': 'Software Development',
  'Khối Ngân hàng số & Fintech': 'Digital Banking & Fintech',
  'Bộ phận Quản trị rủi ro & Tuân thủ': 'Risk & Compliance Department',
  'Khối Vận hành & Chuyển đổi số': 'Operations & Digital Transformation',
  'Chứng khoán & Bảo hiểm': 'Securities & Insurance',
  'Viễn thông': 'Telecommunications',
  'Dịch vụ công & Hành chính': 'Public Services & Administration',
  'Khối An toàn thông tin & CNTT': 'Infosec & IT Division',
  'Sở TT&TT, Bộ ngành & Tập đoàn': 'Provincial ICT Depts, Ministries & Conglomerates',
  'Ban Quản trị rủi ro & Vận hành hệ thống': 'Risk Governance & System Ops',
  'Cơ quan Nhà nước & Chính phủ số': 'Government & Digital Public Sector',
  'Năng lượng & Hạ tầng trọng yếu': 'Energy & Critical Infrastructure',
  'Tập đoàn lớn': 'Large Conglomerates',
  'Khối Hạ tầng mạng & Ngân hàng số': 'Network Infra & Digital Banking',
  'Đội ngũ Quản trị Mạng & Bảo mật': 'Network & Security Operations',
  'Ngân hàng & Fintech': 'Banking & Fintech',
  'Cổng Dịch vụ công': 'Public Service Portals',
  'Game, Truyền thông & Giải trí': 'Gaming, Media & Entertainment',
  'Đội ngũ Phát triển Web/App & Bảo mật': 'Web/App Engineering & Security',
  'Khối Công nghệ & Sản phẩm số': 'Technology & Digital Products',
  'Bộ phận DevSecOps & Vận hành': 'DevSecOps & Operations',
  'Tài chính - Ngân hàng (PCI-DSS)': 'Banking & Finance (PCI-DSS)',
  'Cổng thông tin Cơ quan Nhà nước': 'Government Web Portals',
  'Doanh nghiệp SaaS': 'SaaS Enterprises',
  'Bộ phận Quản trị CNTT & Hỗ trợ người dùng': 'IT Admin & End-User Support',
  'Khối An toàn thông tin': 'Information Security Division',
  'Ban Giám đốc CNTT (CIO / CISO)': 'CIO / CISO Executive Office',
  'Ngân hàng & Bảo hiểm': 'Banking & Insurance',
  'Tập đoàn nhiều chi nhánh': 'Multi-Branch Corporations',
  'Sản xuất & Khu công nghiệp': 'Manufacturing & Industrial Parks',
  'Cơ quan Hành chính': 'Government Agencies',

  // Purpose summaries, use cases & preview panels (ProductDetailView)
  'Dùng để khởi tạo và vận hành hệ thống máy chủ ảo (Cloud Server), cụm Kubernetes, cơ sở dữ liệu và ứng dụng lõi của doanh nghiệp trên hạ tầng Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3 (MobiFone Node 3) mà không cần đầu tư máy chủ vật lý.':
    'Provision and operate Cloud Virtual Servers, Kubernetes clusters, databases, and core enterprise apps on MobiFone ANSI/TIA-942 Rated 3 infrastructure without upfront physical hardware CAPEX.',
  'Dùng để khởi tạo và vận hành hệ thống máy chủ ảo (Cloud Server), cụm Kubernetes, cơ sở dữ liệu và ứng dụng lõi của doanh nghiệp trên hạ tầng Liên hệ để biết thêm mà không cần đầu tư máy chủ vật lý.':
    'Provision and operate Cloud Virtual Servers, Kubernetes clusters, databases, and core enterprise apps on MobiFone Tier-3 Cloud infrastructure without upfront physical hardware CAPEX.',
  'Vận hành hệ thống ERP, CRM & Core Banking': 'Run Mission-Critical ERP, CRM & Core Banking',
  'Đảm bảo ứng dụng quản trị doanh nghiệp hoạt động liên tục 24/7 với ổ cứng 100% Enterprise NVMe SSD tốc độ truy xuất cực cao.':
    'Keep enterprise core applications online 24/7 powered by ultra-low-latency 100% Enterprise NVMe SSD storage.',
  'Mở rộng tự động cho Thương mại điện tử & Cổng dịch vụ công': 'Auto-Scaling for E-Commerce & Public Portals',
  'Tự động tăng vCPU/RAM (Auto-Scaling) trong các khung giờ cao điểm truy cập và thu hồi tài nguyên khi hết tải để tiết kiệm chi phí.':
    'Automatically scale vCPU/RAM during traffic spikes and scale down off-peak to optimize cloud spend.',
  'Triển khai kiến trúc Microservices & Container': 'Deploy Microservices & Container Workloads',
  'Cung cấp môi trường MobiFone Kubernetes Engine sẵn sàng cho đội ngũ phát triển phần mềm CI/CD.':
    'Managed MobiFone Kubernetes Engine ready for agile CI/CD software delivery pipelines.',
  'Hiệu năng ổ cứng': 'Storage Performance',
  '100% NVMe Enterprise': '100% NVMe Enterprise',
  'Băng thông nội địa': 'Domestic Bandwidth',
  'Trực tiếp mạng lõi MobiFone': 'Direct MobiFone Core Backbone',
  'Thời gian khởi tạo VM': 'VM Provisioning Time',
  '< 30 Giây': '< 30 Seconds',
  'Auto-Scaling tức thì': 'Instant Auto-Scaling',
  'Chống tấn công lớp mạng & Cô lập VLAN': 'Network-layer DDoS shield & VLAN isolation',

  'Dùng để thiết lập một trung tâm dữ liệu ảo dùng riêng (Virtual Private Cloud) có lớp mạng cô lập hoàn toàn, kết nối trực tiếp với trụ sở doanh nghiệp qua đường truyền riêng MPLS/Leased Line.':
    'Establish a dedicated Virtual Private Cloud with full network isolation connected directly to corporate HQ via private MPLS/Leased Line.',
  'Cô lập dữ liệu nhạy cảm cho Ngân hàng & Tổ chức Tài chính': 'Isolate Sensitive Data for Banks & Financial Institutions',
  'Tách biệt hoàn toàn lớp mạng VLAN/VXLAN, tường lửa và dải IP tĩnh riêng cho các hệ thống giao dịch tài chính.':
    'Completely segregate VLAN/VXLAN segments, firewalls, and dedicated static IP ranges for financial transaction workloads.',
  'Mô hình Đám mây Lai (Hybrid Cloud) kết nối On-Premise': 'Hybrid Cloud Linked to On-Premise Data Centers',
  'Mở rộng tài nguyên từ phòng máy chủ vật lý tại trụ sở lên đám mây MobiFone qua kết nối VPN IPSec / MPLS tốc độ 10 Gbps.':
    'Extend on-premise server rooms into MobiFone Cloud over 10 Gbps IPSec VPN or dedicated MPLS links.',
  'Quản trị phân quyền đa chi nhánh / Tập đoàn': 'Multi-Branch & Conglomerate Governance',
  'Thiết lập Subnet, bảng định tuyến (Routing Table) và phân quyền IAM chặt chẽ cho từng công ty thành viên.':
    'Configure subnets, custom routing tables, and fine-grained IAM access roles across subsidiaries.',
  'Băng thông Hybrid': 'Hybrid Bandwidth',
  'Kết nối MPLS / Leased Line': 'MPLS / Leased Line Link',
  'Cô lập lớp mạng': 'Network Isolation',
  'Chịu tải hàng triệu kết nối': 'Handles millions of sessions',
  '10.240.10.0/24 · Không mở cổng Internet trực tiếp': '10.240.10.0/24 · Zero direct Internet exposure',
  'Kết nối thẳng về Data Center trụ sở chính': 'Direct tunnel back to HQ Data Center',
  'SSL Offloading & Phân tải đa vùng khả dụng': 'SSL Offloading & multi-zone traffic distribution',

  'Dùng để sao lưu tự động và phục hồi thảm họa (Backup & Disaster Recovery) cho máy chủ, cơ sở dữ liệu, đảm bảo không mất dữ liệu khi xảy ra sự cố phần cứng, thiên tai hoặc bị mã độc Ransomware tấn công.':
    'Automate backup and disaster recovery for servers and databases, safeguarding data continuity against hardware failure, disasters, or Ransomware.',
  'Phòng chống mã độc tống tiền (Immutable Backup)': 'Ransomware-Proof Immutable Backups',
  'Lưu trữ bản sao lưu ở chế độ bất biến (chỉ đọc), ngăn chặn hoàn toàn hacker hoặc mã độc xóa hay mã hóa bản sao lưu.':
    'Store immutable read-only recovery snapshots that attackers and ransomware cannot alter, encrypt, or purge.',
  'Phục hồi sau thảm họa đa miền (Geo-Redundant DR)': 'Geo-Redundant Multi-Region Disaster Recovery',
  'Nhân bản dữ liệu theo thời gian thực giữa các Data Center Bắc - Trung - Nam, kích hoạt chạy dự phòng dưới 15 phút.':
    'Replicate workloads in real time across North–Central–South data centers for sub-15-minute failover.',
  'Sao lưu máy chủ VMware, Hyper-V & Database tự động': 'Automated VMware, Hyper-V & Database Backups',
  'Lập lịch sao lưu định kỳ cho SQL Server, Oracle, SAP HANA mà không làm giảm hiệu năng hệ thống đang chạy.':
    'Schedule hot backups for SQL Server, Oracle, and SAP HANA with zero production performance impact.',
  'Thời gian khôi phục (RTO)': 'Recovery Time (RTO)',
  '< 15 Phút': '< 15 Mins',
  'Số bản sao dự phòng': 'Backup Replicas',
  '3 Bản sao': '3 Replicas',
  'Lưu trữ 2 miền Bắc - Nam': 'Stored across North & South',
  'Đồng bộ liên tục qua đường trục Backbone': 'Continuous sync over core Backbone',
  'Chống xóa & chống ghi đè bởi Ransomware': 'Protected from deletion or Ransomware overwrite',
  'Kiểm thử khôi phục máy chủ tự động định kỳ': 'Scheduled automated DR recovery drills',

  'Dùng để lưu trữ dữ liệu phi cấu trúc quy mô lớn (tài liệu số hóa, video, hình ảnh y tế, dữ liệu Big Data, bản sao lưu dài hạn) theo chuẩn giao thức Amazon S3 kết hợp mạng phân phối nội dung CDN toàn quốc.':
    'Store massive unstructured data (archives, video, medical imaging, Big Data, long-term backups) using S3 protocol paired with nationwide Edge CDN.',
  'Kho lưu trữ hồ sơ số hóa, video & hình ảnh y tế PACS': 'Digital Archives, Video & Medical PACS Vault',
  'Lưu trữ từ hàng Terabyte đến hàng Petabyte dữ liệu với độ bền 99.999999999% (11 số 9) và chi phí tối ưu.':
    'Scale smoothly from Terabytes to Petabytes with 99.999999999% (11-nines) durability and predictable pricing.',
  'Phân phối nội dung tốc độ cao qua MobiFone CDN': 'High-Speed Content Delivery via MobiFone CDN',
  'Tăng tốc tải ảnh, video, tài liệu tĩnh cho Website, Mobile App và cổng học tập trực tuyến trên toàn lãnh thổ Việt Nam.':
    'Accelerate images, video streams, and static assets for web portals, mobile apps, and e-learning across Vietnam.',
  'Data Lake cho phân tích Dữ liệu lớn (Big Data & AI)': 'Data Lake for Big Data Analytics & AI Training',
  'Tương thích 100% chuẩn S3 RESTful API, kết nối trực tiếp với các công cụ phân tích dữ liệu và huấn luyện mô hình AI.':
    '100% S3 RESTful API compatible, plugging straight into analytics pipelines and AI training clusters.',
  'Erasure Coding đa ổ đĩa': 'Multi-disk Erasure Coding',
  'Tương thích giao thức': 'Protocol Support',
  'Tích hợp SDK tiêu chuẩn': 'Standard SDK ready',
  'Băng thông nội mạng': 'Internal Bandwidth',
  'Miễn phí': 'Free',
  'Tích hợp MobiFone CDN': 'Integrated MobiFone CDN',
  'Tự động tối ưu chi phí lưu trữ dài hạn': 'Automated long-term tier cost optimization',
  'Phân phối nội dung độ trễ thấp 63 tỉnh thành': 'Low-latency delivery across all 63 provinces',

  'Dùng để số hóa 100% quy trình khởi tạo, đàm phán, phê duyệt và ký kết hợp đồng điện tử giữa doanh nghiệp với khách hàng, đối tác và người lao động, được chứng thực dấu thời gian bởi trục CeCA Bộ Công Thương.':
    'Digitize 100% of contract drafting, review, approval, and e-signing with MOIT CeCA national timestamp certification.',
  'Ký kết hợp đồng thương mại B2B & Hợp đồng đại lý từ xa': 'Remote B2B Commercial & Distributor Contract Signing',
  'Rút ngắn thời gian trình ký từ 5-7 ngày xuống còn vài phút, ký mọi lúc mọi nơi mà không cần in ấn hay chuyển phát nhanh.':
    'Cut contract turnaround from 5–7 days to minutes anywhere without printing or physical couriers.',
  'Ký hợp đồng lao động điện tử hàng loạt': 'Batch Digital Employment Contract Signing',
  'Tự động trộn dữ liệu nhân sự và ký hàng nghìn hợp đồng lao động, phụ lục hợp đồng cùng lúc qua HSM/Smart CA.':
    'Mail-merge HR records and batch-sign thousands of employment contracts and addenda via HSM/Smart CA.',
  'Chứng thực hợp đồng tích xanh CeCA Bộ Công Thương': 'Verified MOIT CeCA Contract Certification',
  'Đảm bảo giá trị pháp lý cao nhất theo Luật Giao dịch điện tử 2023, chống chối bỏ và chống chỉnh sửa sau khi ký.':
    'Guaranteed legal enforceability under the 2023 Electronic Transactions Law with tamper-proof cryptographic integrity.',
  'CECA BỘ CÔNG THƯƠNG CẤP PHÉP': 'MOIT CECA LICENSED',
  'Thời gian hoàn tất ký': 'Signing Turnaround',
  '< 3 Phút': '< 3 Mins',
  'Giảm 90% thời gian chờ': '90% faster turnaround',
  'Tiết kiệm chi phí': 'Cost Savings',
  'So với in ấn & chuyển phát': 'vs. printing & couriers',
  'Tốc độ ký lô HSM': 'HSM Batch Rate',
  '5.000 VB/phút': '5,000 docs/min',
  'Ký tự động hàng loạt': 'Automated batch signing',
  'Pháp chế duyệt · Giám đốc ký số Smart CA': 'Legal review · Executive signing via Smart CA',
  'Gắn dấu thời gian Timestamp Bộ Công Thương': 'Stamped with National MOIT TSA Timestamp',
  'Lưu trữ tối thiểu 10 năm trên MobiFone Cloud': 'Minimum 10-year archive on MobiFone Cloud',

  'Dùng để khởi tạo, ký số, phát hành, lưu trữ và truyền nhận dữ liệu Hóa đơn điện tử có mã hoặc không mã trực tiếp với Tổng cục Thuế theo đúng Nghị định 123/2020/NĐ-CP và Thông tư 78/2021/TT-BTC.':
    'Create, sign, issue, archive, and exchange e-invoices directly with the General Department of Taxation per Decree 123 & Circular 78.',
  'Phát hành hóa đơn điện tử kết nối trực tiếp Tổng cục Thuế': 'Issue Tax-Compliant e-Invoices with Direct Authority Sync',
  'Tự động cấp mã của cơ quan thuế ngay lập tức và gửi hóa đơn cho khách hàng qua Email, SMS hoặc tra cứu Portal.':
    'Obtain instant tax authority approval codes and automatically deliver invoices via Email, SMS, or customer portal.',
  'Hóa đơn điện tử khởi tạo từ máy tính tiền (POS)': 'Point-of-Sale (POS) Instant e-Invoices',
  'Đáp ứng quy định xuất hóa đơn tức thì tại quầy cho chuỗi bán lẻ, siêu thị, nhà hàng, dược phẩm và trạm xăng dầu.':
    'Meet instant counter invoicing mandates for retail chains, supermarkets, restaurants, pharmacies, and fuel stations.',
  'Tích hợp 2 chiều với phần mềm Kế toán & ERP': 'Two-Way ERP & Accounting Software Sync',
  'Đồng bộ tự động dữ liệu đơn hàng từ SAP, Oracle, MISA, FAST, Bravo sang xuất hóa đơn hàng loạt mà không cần nhập lại.':
    'Sync order data seamlessly from SAP, Oracle, MISA, FAST & Bravo for automated batch invoicing.',
  'CHUẨN THÔNG TƯ 78 / NGHỊ ĐỊNH 123': 'CIRCULAR 78 / DECREE 123 COMPLIANT',
  'Hiệu năng phát hành': 'Issuance Speed',
  '10.000 HĐ/phút': '10,000 inv/min',
  'Ký số tốc độ cao HSM': 'High-speed HSM signing',
  'Kết nối Tổng cục Thuế': 'Tax Authority Sync',
  'Trực tiếp 24/7': 'Direct 24/7',
  'Tổ chức truyền nhận chuẩn': 'Accredited transmission hub',
  '10 Năm': '10 Years',
  'Miễn phí trên MobiFone Cloud': 'Free retention on MobiFone Cloud',
  'Chuẩn XML Tổng cục Thuế · Ký số HSM/SmartCA': 'Official Tax XML format · HSM/SmartCA signing',
  'Kết nối chuỗi cửa hàng, siêu thị thời gian thực': 'Real-time multi-store retail POS sync',
  'Tự động đối soát doanh thu & tờ khai thuế': 'Automated revenue reconciliation & tax returns',

  'Dùng để ký số từ xa (Remote Signing) ngay trên điện thoại di động hoặc máy tính bảng thông qua xác thực FaceID/Vân tay mà không cần mang theo hay cắm thiết bị phần cứng USB Token.':
    'Remote digital signing directly on smartphone or tablet with FaceID/Fingerprint authentication—zero USB hardware tokens required.',
  'Lãnh đạo phê duyệt & ký số từ xa mọi lúc mọi nơi': 'Executive Remote Approval & Signing Anywhere',
  'Giám đốc đi công tác vẫn có thể ký hợp đồng, chứng từ ngân hàng, tờ khai thuế ngay trên Smartphone trong 5 giây.':
    'Directors can sign contracts, banking authorizations, and tax returns on their phone in 5 seconds from anywhere.',
  'Kê khai Thuế, Bảo hiểm xã hội, Hải quan & Dịch vụ công': 'Tax, Social Security, Customs & e-Gov Filings',
  'Tương thích hoàn toàn với Cổng Dịch vụ công Quốc gia, Thuế điện tử, Hải quan điện tử và các phần mềm hóa đơn số.':
    'Fully compatible with National Public Service Portal, e-Tax, e-Customs, and e-Invoicing platforms.',
  'Tích hợp ký số vào ứng dụng Ngân hàng, Chứng khoán & Bệnh án điện tử': 'Embed eIDAS Signing in Banking, Brokerage & EMR Apps',
  'Cung cấp API cho phép khách hàng hoặc bác sĩ ký xác nhận giao dịch, hồ sơ bệnh án điện tử chuẩn pháp lý eIDAS.':
    'Provide APIs for banking authorizations, brokerage trades, or physician e-signatures on medical records.',
  'CHUẨN CHÂU ÂU eIDAS · FIPS 140-2 L3': 'EUROPEAN eIDAS · FIPS 140-2 L3',
  'Thiết bị phần cứng': 'Token Hardware',
  'Không cần USB': 'No USB Required',
  '100% Ký trên Smartphone': '100% Smartphone Signing',
  'Xác thực người ký': 'Signer Verification',
  'Chống chiếm quyền tuyệt đối': 'Zero key-hijacking risk',
  'Khóa bí mật lưu trong HSM đạt chuẩn EAL4+': 'Private keys sealed inside EAL4+ Cloud HSM',
  'Xác thực sinh trắc học vân tay / khuôn mặt': 'Biometric fingerprint & FaceID verification',
  'Đáp ứng Nghị định 130/2018/NĐ-CP & TT 16': 'Compliant with Decree 130 & Circular 16',

  'Dùng để hiển thị tên thương hiệu của doanh nghiệp (Brandname) ngay trên màn hình điện thoại của khách hàng khi gọi đến, xóa bỏ tâm lý e ngại số lạ và nâng tỷ lệ bắt máy lên tới 85% - 92%.':
    'Display your company Brandname on customer screens when calling, eliminating unknown-number reluctance and lifting pickup rates up to 85%–92%.',
  'Tăng tỷ lệ bắt máy cho Telesales & Tư vấn dịch vụ': 'Skyrocket Answer Rates for Telesales & Advisory',
  'Khách hàng nhìn thấy ngay tên thương hiệu uy tín trên màn hình cuộc gọi đến, giúp tăng hiệu suất tiếp cận khách hàng gấp 3 lần.':
    'Customers immediately recognize your trusted brand on incoming rings, tripling outreach effectiveness.',
  'Chăm sóc khách hàng, xác nhận đơn hàng & nhắc lịch hẹn': 'Customer Care, Delivery & Appointment Confirmations',
  'Tạo dựng niềm tin tuyệt đối khi gọi thông báo giao hàng, nhắc lịch khám bệnh, nhắc hạn thanh toán tín dụng.':
    'Build instant caller credibility for delivery updates, clinic reminders, and payment notifications.',
  'Tuân thủ Nghị định chống cuộc gọi rác của Nhà nước': 'Full Compliance with Anti-Spam Call Regulations',
  'Hỗ trợ trọn gói thủ tục cấp Giấy chứng nhận tên định danh quốc gia từ Cục An toàn thông tin.':
    'Turnkey filing support for official National Caller Identifier registration.',
  'ĐỊNH DANH CUỘC GỌI THƯƠNG HIỆU': 'VERIFIED BRANDED CALLER ID',
  'Tỷ lệ khách bắt máy': 'Call Pickup Rate',
  'Tăng gấp 3 lần số thường': '3x vs. standard numbers',
  'Hiển thị ngay khi đổ chuông': 'Appears instantly on ring',
  'Tối đa 11 ký tự': 'Up to 11 chars',
  'Chuẩn Cục ATTT cấp phép': 'Licensed by AIS Vietnam',
  'Hiển thị tên thương hiệu trực tiếp từ mạng lõi': 'Native core-network Brandname injection',
  'Tích hợp sẵn với MobiFone 3C & tổng đài IP': 'Seamless MobiFone 3C & IP PBX sync',
  'Thống kê tỷ lệ bắt máy & lưu lượng theo chiến dịch': 'Real-time pickup rates & campaign traffic reports',

  'Dùng để tự động hóa hàng chục nghìn cuộc gọi ra (Outbound) và gọi vào (Inbound) cùng lúc bằng trợ lý ảo AI giọng nói tiếng Việt tự nhiên 3 miền, giúp doanh nghiệp tiết kiệm tới 65% nhân sự trực tổng đài.':
    'Automate tens of thousands of simultaneous inbound/outbound calls with natural 3-region Vietnamese AI voices, saving up to 65% staffing effort.',
  'Dùng để tự động hóa hàng chục nghìn cuộc gọi ra (Outbound) và gọi vào (Inbound) cùng lúc bằng trợ lý ảo AI giọng nói tiếng Việt tự nhiên 3 miền, giúp doanh nghiệp tiết kiệm tới Liên hệ để biết thêm nhân sự trực tổng đài.':
    'Automate tens of thousands of simultaneous inbound and outbound calls with natural 3-region Vietnamese AI voices.',
  'Chiến dịch gọi tự động nhắc lịch, thu hồi nợ & khảo sát (Outbound)': 'Automated Outbound Reminders, Collections & Surveys',
  'Thực hiện đồng thời 10.000+ cuộc gọi thông báo cước, xác nhận đơn hàng, nhắc lịch tái khám với ngữ điệu tự nhiên như người thật.':
    'Run 10,000+ concurrent billing, delivery, and follow-up calls with lifelike conversational intonation.',
  'Trực tổng đài giải đáp tự động 24/7 (Inbound)': '24/7 Automated Inbound Support Hotline',
  'Tiếp nhận cuộc gọi của khách hàng bất kể ngày đêm, tự động hiểu ý định (Intent) và trả lời chính xác hoặc chuyển tiếp cho nhân viên.':
    'Answer customer calls round-the-clock, accurately classify intent, resolve FAQs, or escalate smoothly.',
  'Thiết kế kịch bản hội thoại No-Code nhanh chóng': 'Rapid No-Code Dialog Flow Builder',
  'Bộ phận nghiệp vụ dễ dàng kéo thả sơ đồ hội thoại và kết nối API với CRM để cá nhân hóa từng câu chào khách hàng.':
    'Business teams drag-and-drop conversation scripts and connect CRM APIs for personalized greetings.',
  'Độ chính xác nhận diện': 'Recognition Accuracy',
  'Tiếng Việt 3 miền Bắc-Trung-Nam': 'Northern, Central & Southern dialects',
  'Tương tác 2 chiều tự nhiên': 'Natural two-way dialogue',
  'Tối ưu chi phí nhân sự': 'Staff Cost Optimization',
  'Tự động hóa trực 24/7': '24/7 automated handling',
  'Hiểu ngữ cảnh, từ lóng và cảm xúc khách hàng': 'Understands context, slang & sentiment',
  'Giọng đọc AI Hà Nội, Huế, Sài Gòn tự nhiên': 'Expressive Hanoi, Hue & Saigon neural voices',
  'Chuyển mượt cuộc gọi sang điện thoại viên khi cần': 'Seamless warm handoff to live agents',

  'Dùng để xây dựng hệ thống tổng đài chăm sóc khách hàng đa kênh (Thoại di động/SIP, Hotline 1800/1900, Zalo OA, Facebook, Livechat) trên đám mây, cho phép nhân viên nghe gọi ngay trên Smartphone và tích hợp sẵn màn hình CRM.':
    'Launch an omnichannel cloud contact center (Mobile SIM/SIP, 1800/1900, Zalo OA, Facebook, Livechat) with smartphone agent apps and built-in CRM.',
  'Tổng đài di động không cần đầu tư phần cứng (Cloud PBX)': 'Zero-Hardware Mobile Cloud PBX',
  'Kích hoạt hệ thống tổng đài trong 2 giờ, nhân viên sales và CSKH nghe gọi trực tiếp bằng sóng di động MobiFone hoặc ứng dụng App/Web.':
    'Go live in 2 hours—sales and support agents make/receive calls via MobiFone cellular voice, mobile app, or web.',
  'Hợp nhất đa kênh Omnichannel & Pop-up hồ sơ khách hàng': 'Omnichannel Inbox & Instant CRM Screen Pop',
  'Hiển thị toàn bộ lịch sử mua hàng, ghi chú và phiếu yêu cầu (Ticket) của khách ngay khi điện thoại đổ chuông.':
    'Surface full order history, notes, and tickets automatically the moment a call arrives.',
  'Giám sát chất lượng tổng đài viên bằng AI': 'AI-Powered Agent Quality Monitoring',
  'Ghi âm 100% cuộc gọi, hỗ trợ quản lý nghe xen, nhắc thầm và tự động bóc băng chấm điểm thái độ phục vụ.':
    '100% call recording, live whisper/barge coaching, and automated speech-to-text sentiment QA scoring.',
  'Thời gian kích hoạt': 'Activation Time',
  '2 Giờ': '2 Hours',
  '0đ chi phí phần cứng tổng đài': 'Zero PBX hardware CAPEX',
  'Kênh hợp nhất': 'Unified Channels',
  '5+ Kênh': '5+ Channels',
  'Độ ổn định thoại': 'Voice Reliability',
  'Chạy trên sóng di động MobiFone': 'Backed by MobiFone cellular network',
  'Định tuyến cuộc gọi tới đúng nhân viên phụ trách': 'Routes callers to their dedicated representative',
  'Tự động mở hồ sơ khách hàng khi có cuộc gọi đến': 'Auto-opens customer profile on incoming ring',
  'Giám sát trực tiếp, nghe xen & lưu trữ ghi âm': 'Live monitoring, whisper & archived recordings',

  'Dùng để cung cấp API chuyển đổi văn bản thành giọng nói truyền cảm (Text-to-Speech) và chuyển đổi file ghi âm cuộc họp, tổng đài thành văn bản (Speech-to-Text) với khả năng phân tách từng người phát biểu.':
    'Deliver expressive Text-to-Speech and high-accuracy Speech-to-Text APIs with automated speaker diarization for meetings and call centers.',
  'Bóc băng ghi âm cuộc họp, hội nghị & phiên tòa tự động (STT)': 'Automated Meeting, Conference & Courtroom Transcription',
  'Chuyển đổi 1 giờ ghi âm cuộc họp thành văn bản biên bản chỉ trong 90 giây, tự động tách riêng từng người phát biểu.':
    'Convert 1 hour of meeting audio into structured minutes in 90 seconds with automatic speaker separation.',
  'Thuyết minh tự động cho Báo điện tử, Sách nói & Truyền thanh (TTS)': 'Automated Audio Narration for Press, Audiobooks & Radio',
  'Cung cấp hơn 15 giọng đọc AI Nam/Nữ 3 miền truyền cảm để tự động hóa phát thanh thông báo và đọc tin tức.':
    'Offer 15+ lifelike male/female regional AI voices for news audio and automated public broadcasts.',
  'Triển khai đóng gói On-Premise trong mạng nội bộ bảo mật': 'Self-Hosted Air-Gapped On-Premise Deployment',
  'Hỗ trợ cài đặt hoàn toàn trên máy chủ nội bộ (Air-Gapped) cho các cơ quan nhà nước, quốc phòng yêu cầu bảo mật tuyệt đối.':
    'Deploy completely inside private air-gapped networks for government and defense security mandates.',
  '90 Giây / 1 Giờ': '90 Secs / 1 Hr Audio',
  'Phân tách người nói tự động': 'Automated speaker diarization',
  'Kho giọng đọc AI': 'AI Voice Library',
  '15+ Giọng': '15+ Voices',
  'Nam/Nữ Bắc - Trung - Nam': 'Male/Female North–Central–South',
  'Hỗ trợ mạng nội bộ Air-Gapped': 'Air-Gapped private LAN supported',
  'Bóc băng họp & nhận diện từ vựng chuyên ngành': 'Meeting transcription with domain vocabulary',
  'Tổng hợp âm thanh WAV/MP3 thời gian thực': 'Real-time WAV/MP3 streaming audio synthesis',
  'Đóng gói độc lập trong trung tâm dữ liệu khách hàng': 'Containerized inside your own data center',

  'Dùng để định danh khách hàng điện tử từ xa (eKYC) trong 3 giây bằng trí tuệ nhân tạo: tự động đọc thông tin CCCD gắn chip/Hộ chiếu (AI OCR), kết hợp nhận diện khuôn mặt người thật (3D Liveness Detection) chống giả mạo.':
    'Verify customer identity remotely in 3 seconds using AI OCR for chip ID/Passports paired with ISO-certified 3D Liveness Detection.',
  'Mở tài khoản trực tuyến (Onboarding) cho Ngân hàng, Chứng khoán, Ví điện tử': 'Digital Account Onboarding for Banks, Brokers & e-Wallets',
  'Khách hàng tự định danh trên ứng dụng di động trong dưới 2 giây mà không cần ra quầy giao dịch, đạt chuẩn bảo mật sinh trắc học quốc tế.':
    'Customers verify themselves in-app in under 2 seconds without branch visits, meeting strict biometric compliance.',
  'Đối soát dữ liệu chip NFC trên CCCD gắn chip': 'Direct NFC Chip Verification for Vietnam e-ID',
  'Đọc trực tiếp thông tin lưu trong chip NFC của Căn cước công dân để xác thực tính toàn vẹn và chống giấy tờ giả 100%.':
    'Read and cryptographically verify data directly from National ID NFC chips to eliminate forged documents.',
  'Số hóa hồ sơ hành chính, hóa đơn, hợp đồng bằng AI OCR': 'Digitize Forms, Invoices & Contracts with AI OCR',
  'Tự động bóc tách trường thông tin từ giấy đăng ký kinh doanh, giấy phép lái xe, biểu mẫu hành chính với độ chính xác trên 99.2%.':
    'Extract structured fields from business licenses, driver licenses, and forms at over 99.2% accuracy.',
  'Thời gian định danh': 'eKYC Time',
  '< 1.8 Giây': '< 1.8 Secs',
  'Toàn trình OCR + Face Match': 'End-to-end OCR + Face Match',
  'Độ chính xác OCR': 'OCR Accuracy',
  'CCCD, Hộ chiếu, ĐKKD': 'National ID, Passport, Biz License',
  'Chống giả mạo 3D': '3D Anti-Spoofing',
  'Chặn ảnh in, video, mặt nạ': 'Blocks photos, replay videos & masks',
  'Phát hiện giấy tờ cắt góc, chỉnh sửa, chụp màn hình': 'Detects cropped, tampered or screen-captured IDs',
  'Xác thực thực thể sống đạt chuẩn quốc tế PAD L2': 'Certified PAD Level 2 liveness check',
  'Đọc và xác thực chữ ký số trong chip CCCD': 'Reads & validates cryptographic chip signatures',

  'Dùng để giám sát, phát hiện sớm và ứng cứu sự cố an toàn thông tin 24/7/365 cho toàn bộ hệ thống CNTT của tổ chức, kết hợp nền tảng SIEM/SOAR tự động cô lập mã độc với đội ngũ chuyên gia an ninh mạng MobiFone.':
    'Provide 24/7/365 security monitoring, threat hunting, and automated SIEM/SOAR incident containment staffed by certified MobiFone cyber specialists.',
  'Giám sát an ninh mạng 24/7 và chống tấn công có chủ đích (APT)': '24/7 Security Monitoring & APT Intrusion Defense',
  'Thu thập và phân tích nhật ký (Log) từ máy chủ, tường lửa, ứng dụng để phát hiện hành vi xâm nhập chỉ trong dưới 5 phút.':
    'Correlate telemetry logs from servers, firewalls, and apps to pinpoint intrusions in under 5 minutes.',
  'Tuân thủ Nghị định 85/2016/NĐ-CP & Kết nối NCSC Quốc gia': 'Decree 85 Compliance & National NCSC Synchronization',
  'Đáp ứng đầy đủ tiêu chuẩn an toàn thông tin Cấp độ 3, Cấp độ 4 và tích hợp chia sẻ dữ liệu giám sát với Cục An toàn thông tin.':
    'Meet Level-3/Level-4 regulatory security standards with direct AIS/NCSC telemetry integration.',
  'Tự động cô lập sự cố (SOAR) & Kiểm thử xâm nhập (Pentest)': 'SOAR Auto-Containment & Scheduled Pentesting',
  'Kịch bản tự động cô lập máy trạm bị nhiễm mã độc trong 60 giây kèm dịch vụ rà quét lỗ hổng định kỳ cho Website/App.':
    'SOAR playbooks quarantine compromised endpoints within 60 seconds alongside periodic Web/App vulnerability audits.',
  '24/7 SIEM + SOAR · CẤP ĐỘ 4 ATTT': '24/7 SIEM + SOAR · LEVEL-4 SECURITY',
  'Phát hiện mối đe dọa (MTTD)': 'Threat Detection (MTTD)',
  '< 5 Phút': '< 5 Mins',
  'Cô lập sự cố (MTTR)': 'Containment (MTTR)',
  'Tự động hóa phản ứng SOAR': 'Automated SOAR response',
  'Kết nối giám sát': 'Regulatory Sync',
  'Chuẩn NCSC': 'NCSC Standard',
  'Cục An toàn thông tin': 'Authority of Info Security',
  'Phân tích hàng trăm nghìn sự kiện bảo mật / giây': 'Correlates hundreds of thousands of events/sec',
  'Tự động khóa IP tấn công & cô lập máy trạm nhiễm độc': 'Auto-blocks hostile IPs & isolates compromised hosts',
  'Rà quét lỗ hổng định kỳ bởi chuyên gia CISSP/CEH': 'Periodic audits led by CISSP/CEH experts',

  'Dùng để lọc sạch các đợt tấn công từ chối dịch vụ phân tán (DDoS) băng thông lớn ngay tại cổng mạng lõi (Backbone Scrubbing Center) của MobiFone trước khi lưu lượng độc hại kịp làm nghẽn đường truyền của doanh nghiệp.':
    'Scrub large-scale volumetric and application DDoS floods directly at MobiFone core Backbone Scrubbing Centers before congestion hits your link.',
  'Bảo vệ Cổng thanh toán, Ngân hàng số & Sàn giao dịch không gián đoạn': 'Keep Payment Gateways, Digital Banks & Exchanges Online',
  'Ngăn chặn các cuộc tấn công ngập lụt băng thông hàng trăm Gbps nhắm vào hệ thống giao dịch trực tuyến trọng yếu.':
    'Deflect multi-hundred-Gbps volumetric attacks targeting critical digital transaction portals.',
  'Chống tấn công DDoS đa lớp (Layer 3, Layer 4 & Layer 7)': 'Multi-Layer DDoS Defense (L3, L4 & L7)',
  'Lọc tự động cả tấn công làm nghẽn băng thông (SYN/UDP Flood) lẫn tấn công giả lập truy cập ứng dụng (HTTP/HTTPS/DNS Flood).':
    'Automatically mitigate both network volumetric floods (SYN/UDP) and Layer-7 HTTP/HTTPS/DNS floods.',
  'Kích hoạt tức thì không cần lắp đặt phần cứng tại chỗ': 'Instant Activation Without On-Premise Appliances',
  'Bảo vệ trực tiếp trên đường truyền Internet/Data Center với thời gian tự động kích hoạt chế độ lọc dưới 3 giây.':
    'Zero hardware needed—inline cloud/backbone mitigation engages automatically in under 3 seconds.',
  'Ngay tại mạng lõi MobiFone': 'At MobiFone Core Backbone',
  '< 3 Giây': '< 3 Secs',
  'Không ảnh hưởng người dùng thật': 'Zero impact on legitimate traffic',
  'Loại bỏ SYN/UDP/ICMP Flood tại biên mạng lõi': 'Drops SYN/UDP/ICMP floods at backbone edge',
  'Phân biệt chính xác người dùng thật và mạng Botnet': 'Behavioral AI separates real users from botnets',
  'Chỉ chuyển lưu lượng hợp lệ về máy chủ doanh nghiệp': 'Delivers only clean, verified traffic downstream',

  'Dùng để bảo vệ Website, Cổng thông tin điện tử và hệ thống API (Mobile App/Web) khỏi các cuộc tấn công khai thác lỗ hổng ứng dụng (SQL Injection, XSS, RCE), đánh cắp dữ liệu và bot cào dữ liệu trái phép.':
    'Protect websites, portals, and Mobile/Web APIs from OWASP Top 10 exploits (SQLi, XSS, RCE), data exfiltration, and malicious bots.',
  'Chống tấn công khai thác lỗ hổng OWASP Top 10 & Zero-day': 'Block OWASP Top 10 & Zero-Day Exploits',
  'Ngăn chặn tin tặc chèn mã độc, thay đổi giao diện (Deface) hoặc đánh cắp cơ sở dữ liệu khách hàng qua lỗ hổng web.':
    'Stop code injection, website defacement, and database theft through web application vulnerabilities.',
  'Bảo vệ cổng giao tiếp API (REST / GraphQL) cho Mobile App': 'Protect Mobile App REST & GraphQL API Gateways',
  'Chống tấn công vét cạn mật khẩu (Brute-force), kiểm soát tần suất gọi API (Rate Limiting) và chặn Bot tự động.':
    'Defend against brute-force logins, enforce intelligent API rate limiting, and stop automated scrapers.',
  'Vá lỗi ảo tức thì (Virtual Patching) & Tăng tốc CDN': 'Instant Virtual Patching & Integrated CDN Speed',
  'Bảo vệ ứng dụng ngay lập tức ở tầng tường lửa khi có lỗ hổng mới mà chưa cần dừng hệ thống để sửa mã nguồn.':
    'Shield vulnerable applications immediately at the WAF edge before source code hotfixes ship.',
  'Chuẩn bảo vệ Web/API': 'Web/API Standard',
  'Chặn SQLi, XSS, CSRF, RCE': 'Blocks SQLi, XSS, CSRF, RCE',
  'Triển khai qua DNS': 'DNS Onboarding',
  '5 Phút': '5 Mins',
  'Không cần cài đặt phần cứng': 'No hardware required',
  'Chứng chỉ bảo mật': 'Compliance',
  'Auto-renew SSL & HTTP/3': 'Auto-renew SSL & HTTP/3',
  'Cập nhật tập luật tự động từ MobiFone Threat Lab': 'Auto-updated rules from MobiFone Threat Lab',
  'Bảo vệ REST/GraphQL API & chống cào dữ liệu': 'REST/GraphQL API defense & anti-scraping',
  'Tăng tốc tải trang & mã hóa TLS 1.3 toàn trình': 'Edge caching & end-to-end TLS 1.3 encryption',

  'Dùng để bảo vệ toàn bộ máy tính nhân viên (Laptop/PC) và máy chủ (Windows/Linux Server) trước mã độc tống tiền Ransomware, tấn công không tập tin (Fileless Malware) và tự động cô lập thiết bị nhiễm độc khỏi mạng nội bộ.':
    'Protect employee laptops, PCs, and Windows/Linux servers from Ransomware and fileless malware with automated quarantine and rollback.',
  'Phát hiện sớm & Khôi phục tức thì khi bị Ransomware tấn công': 'Early Detection & Instant Ransomware Rollback',
  'Nhận diện hành vi mã hóa file bất thường bằng AI, tự động chặn tiến trình độc hại và khôi phục (Rollback) nguyên trạng file dữ liệu.':
    'Identify anomalous encryption via AI, kill malicious processes instantly, and restore affected files.',
  'Tự động cô lập máy trạm nhiễm độc chống lây lan ngang': 'Instant Host Isolation Stopping Lateral Spread',
  'Ngắt kết nối mạng của máy tính bị xâm nhập trong dưới 3 giây để bảo vệ các máy chủ và máy tính khác trong cùng mạng LAN.':
    'Sever compromised endpoint connectivity in under 3 seconds to safeguard your corporate LAN.',
  'Quản lý tập trung hàng nghìn thiết bị & Kiểm soát USB/DLP': 'Fleet-Wide Console & USB/DLP Device Governance',
  'Kiểm soát việc cắm USB/ổ cứng rời trái phép, theo dõi toàn bộ máy trạm làm việc từ xa trên một bảng điều khiển đám mây duy nhất.':
    'Enforce removable drive policies and monitor remote fleets from one cloud dashboard.',
  'Tiêu thụ tài nguyên': 'Resource Usage',
  'Agent siêu nhẹ < 80MB RAM': 'Lightweight < 80MB RAM agent',
  'Cô lập máy nhiễm độc': 'Host Isolation',
  'Chống lây lan mạng LAN': 'Stops LAN lateral spread',
  'Kiểm định quốc tế': 'Certification',
  'Đồng bộ MobiFone SOC 24/7': 'Synced to MobiFone SOC 24/7',
  'Phát hiện mã độc mới không cần mẫu chữ ký cũ': 'Zero-day detection without legacy signature lag',
  'Tự động khôi phục tệp tin bị mã độc can thiệp': 'Automatically rolls back ransomware-modified files',
  'Kiểm soát ngoại vi & cô lập thiết bị từ xa 1-Click': 'USB control & 1-click remote host isolation',

  // AuthView missing error/label strings & UI tooltips
  'Cập nhật mật khẩu': 'Update Password',
  'Ẩn mật khẩu': 'Hide password',
  'Hiện mật khẩu': 'Show password',
  'Ẩn mật khẩu nhập lại': 'Hide confirm password',
  'Hiện mật khẩu nhập lại': 'Show confirm password',
  'Mở rộng thanh bên': 'Expand sidebar',
  'Thu gọn thanh bên': 'Collapse sidebar',
  'Tích hợp trục chứng thực hợp đồng điện tử Quốc gia (tích xanh CeCA của Bộ Công Thương)':
    'Integrated with the National e-Contract Authentication Axis (MOIT CeCA)',
};

export const EN_DYNAMIC_RULES: Array<[RegExp, string]> = [
  [/^Mã:\s*(.+)$/i, 'Code: $1'],
  [/^Mô hình:\s*(.+)\s*·\s*Bảo mật Cấp độ 4$/i, 'Model: $1 · Level-4 Security'],
  [/^So sánh giải pháp \((\d+)\)$/i, 'Compare Solutions ($1)'],
  [/^So sánh giải pháp \((\d+)\/(\d+)\):$/i, 'Compare Solutions ($1/$2):'],
  [/^Chọn tất cả \((\d+)\)$/i, 'Select All ($1)'],
  [/^Đã chọn:\s*(\d+)$/i, 'Selected: $1'],
  [/^ĐÃ CHỌN:\s*(\d+)\s*GIẢI PHÁP$/i, 'SELECTED: $1 SOLUTIONS'],
  [/^(\d+)\s*giải pháp$/i, '$1 solutions'],
  [/^(\d+)\s*giải pháp đã chọn$/i, '$1 solutions selected'],
  [/^Gói Giải Pháp Đã Chọn \((\d+)\)$/i, 'Selected Solution Bundle ($1)'],
  [/^Các gói giải pháp đăng ký \((\d+)\):$/i, 'Registered Solutions ($1):'],
  [/^Gửi yêu cầu tư vấn & báo giá \((\d+) giải pháp\)$/i, 'Submit Consultation & Quote ($1 solutions)'],
  [/^Tùy chỉnh các thành phần trong gói \((\d+)\/(\d+) đã chọn\):$/i, 'Customize bundle components ($1/$2 selected):'],
  [/^Bài toán trọng tâm — (.+)$/i, 'Core Challenge — $1'],
  [/^Ưu đãi Combo -(\d+)%$/i, 'Bundle Discount -$1%'],
  [/^Tổng đơn giá niêm yết \((\d+) giải pháp\):$/i, 'List Price Total ($1 solutions):'],
  [/^Các giải pháp trong gói \((\d+)\):$/i, 'Selected Solutions in Bundle ($1):'],
  [/^(\d+) \/ 4 Trụ cột$/i, '$1 / 4 Pillars'],
  [/^(\d+) \/ (\d+) sản phẩm$/i, '$1 / $2 products'],
  [/^Bước (\d+) \/ (\d+)$/i, 'Step $1 / $2'],
  [/^Đề xuất #(\d+) · (.+)$/i, 'Match #$1 · $2'],
  [/^Độ phù hợp:\s*(\d+)%$/i, 'Match: $1%'],
  [/^Tính năng #(\d+):\s*(.+)$/i, 'Feature #$1: $2'],
  [/^Danh sách tính năng cốt lõi \((\d+) tính năng\)$/i, 'Core Capabilities ($1 features)'],
  [/^Được tích hợp sẵn trong hệ sinh thái (.+) và quản trị tập trung trên cổng Portal MobiFone\.$/i, 'Built directly into the $1 ecosystem with unified management on MobiFone Portal.'],
  [/^Bao gồm toàn bộ tính năng Gói Tiêu chuẩn \(nhân 3 định mức tài nguyên\)$/i, 'Includes all Standard features (3x resource quota)'],
  [/^Đáp ứng đầy đủ chứng chỉ (.+)$/i, 'Fully compliant with $1'],
  [/^Cam kết chất lượng vận hành SLA (.+)$/i, 'Guaranteed operational SLA $1'],
  [/^Gợi ý kết hợp #(\d+)$/i, 'Recommended Add-on #$1'],
  [/^Lọc theo nhóm\s+(.+)$/i, 'Filter by $1'],
  [/^Bảng giá & Gói cước\s+(.+)$/i, 'Pricing & Plans — $1'],
  [/^Bảng giá & Các gói cước\s+(.+)$/i, 'Pricing & Service Packages — $1'],
  [/^(.+)\s+dùng để làm gì trong doanh nghiệp\?$/i, 'What is $1 used for in enterprises?'],
  [/^Hệ sinh thái\s+(.+)$/i, '$1 Ecosystem'],
  [/^1\. MobiFone Smart Cloud \((.+)\)$/i, '1. MobiFone Smart Cloud ($1)'],
  [/^2\. Hợp đồng số e-Contract \(([\d.,]+)\s*văn bản\/năm\)$/i, '2. e-Contract Signing ($1 docs/yr)'],
  [/^3\. Trợ lý AI Voicebot \(([\d.,]+)\s*phút\/tháng\)$/i, '3. AI Voicebot ($1 mins/mo)'],
  [/^4\. Giám sát ATTT SOC 24\/7 \((.+)\)$/i, '4. 24/7 SOC Monitoring ($1)'],
  [/^([\d.,]+)\s*văn bản\s*\/\s*năm$/i, '$1 docs / year'],
  [/^([\d.,]+)\s*phút\s*\/\s*tháng$/i, '$1 mins / month'],
  [/^Từ\s+(.+)\s+VNĐ\s*\/\s*tháng$/i, 'From $1 VND / month'],
  [/^Từ\s+(.+)\s*VNĐ$/i, 'From $1 VND'],
  [/^Từ\s+(.+)$/i, 'From $1'],
  [/^Sau đó:\s*(.+)$/i, 'Then: $1'],
  [/^Tạm khóa \((\d+)s\)$/i, 'Locked ($1s)'],
  [/^(\d+) ngày$/i, '$1 days'],
  [/^([\d.,]+)\s*đơn$/i, '$1 orders'],
  [/^Trang (\d+) \/ (\d+)$/i, 'Page $1 / $2'],
  [/^(\d+) \/ trang$/i, '$1 / page'],
  [/^Đơn hàng mới \((.+)\)$/i, 'New Order ($1)'],
  [/^(\d+) chờ duyệt$/i, '$1 pending'],
  [/^(\d+) đơn chờ duyệt$/i, '$1 pending orders'],
  [/^Cam kết vận hành SLA (.+)$/i, 'Guaranteed operational SLA $1'],
  [/^Tiết kiệm (.+) \/ năm$/i, 'Save $1 / year'],
  [/^(.+) VNĐ$/i, '$1 VND'],
  [/^([\d.,]+)đ$/i, '$1 VND'],
  [/^VNĐ\s*\/\s*tháng$/i, 'VND / month'],
  [/^VNĐ\s*\/\s*năm$/i, 'VND / year'],
  [/^\s*Phút$/i, ' Mins'],
  [/^\s*VNĐ$/i, ' VND'],
  [/^© (\d+) MobiFone Digital Solutions\. Bản quyền thuộc Tổng công ty Viễn thông MobiFone\.$/i, '© $1 MobiFone Digital Solutions. All rights reserved by MobiFone Telecommunications Corporation.'],
];

export const EN_PLACEHOLDER_DICTIONARY: Record<string, string> = {
  'Tìm giải pháp hoặc mã sản phẩm...': 'Search solutions or product codes...',
  'Lọc nhanh tên sản phẩm, tính năng...': 'Filter by product name or feature...',
  'Nhập tên sản phẩm, tính năng, mã giải pháp (VD: Cloud, e-Contract, SOC, Hóa đơn, eKYC...)':
    'Enter product name, feature, or code (e.g., Cloud, e-Contract, SOC, e-Invoice, eKYC...)',
  'Ví dụ: ký hợp đồng từ xa, chặn DDoS, gọi tự động AI...':
    'e.g., remote contract signing, DDoS protection, AI voicebot...',
  'Công ty Cổ phần / Tập đoàn...': 'Corporation / Enterprise Name...',
  'VD: Công ty Cổ phần Công nghệ An Phú': 'e.g., An Phu Technology JSC',
  'Công ty TNHH ABC': 'ABC Co., Ltd',
  'Nguyễn Văn A': 'Full Name',
  'Giám đốc CNTT / Trưởng phòng...': 'CIO / Head of IT / Manager...',
  'ten@gmail.com': 'name@company.com',
  'Tối thiểu 8 ký tự': 'Minimum 8 characters',
  'Nhập lại mật khẩu': 'Re-enter password',
  'VD: Cần triển khai cho 150 nhân sự trong tháng này...':
    'e.g., Need deployment for 150 staff this month...',
  'Ví dụ: Cần tích hợp với hệ thống ERP hiện tại, kiểm thử chịu tải hoặc hỗ trợ cài đặt trên hạ tầng riêng...':
    'e.g., Need ERP integration, load testing, or private infrastructure deployment...',
  'Tìm mã đơn, công ty, email, sản phẩm...': 'Search ticket ID, company, email, or product...',
  'Nhập lý do từ chối hoặc ghi chú phê duyệt (tùy chọn)...':
    'Enter rejection reason or approval note (optional)...',
};
