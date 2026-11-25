import { ProductItem } from '../types';
import { FACTS, getFactText } from './facts';

export const PRODUCTS_DATA: ProductItem[] = [
  // ==========================================
  // 1. CLOUD INFRASTRUCTURE (4 PRODUCTS)
  // ==========================================
  {
    id: 'mobifone-smart-cloud',
    name: 'MobiFone Smart Cloud',
    codeName: 'CLOUD-IAAS-RATED3',
    category: 'cloud',
    categoryName: 'Điện toán đám mây',
    tagline: `Hạ tầng máy chủ ảo Cloud Server — ${FACTS.dataCenterStandard.valueVi}`,
    shortDesc: 'Cung cấp năng lực tính toán linh hoạt, độ trễ cực thấp trong nước, bảo mật cấp độ 4 và hỗ trợ kỹ thuật 24/7.',
    fullDesc: `MobiFone Smart Cloud được xây dựng trên hệ thống ${FACTS.dataCenterCount.valueVi} chuẩn ${FACTS.dataCenterStandardCode.valueVi} của MobiFone trải dài trên toàn quốc, giúp doanh nghiệp khởi tạo máy chủ ảo trong 30 giây, mở rộng tài nguyên tức thì và tối ưu tới 45% chi phí đầu tư phần cứng ban đầu.`,
    startingPrice: getFactText('pricingCloud'),
    pricingUnit: 'VNĐ / vCPU-RAM / tháng',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Cloud SaaS',
    isPopular: true,
    features: [
      'Khởi tạo và mở rộng nóng (Auto-Scaling) vCPU, RAM, NVMe SSD không gián đoạn dịch vụ',
      `Đường truyền Backbone nội địa tốc độ cao trực tiếp từ mạng lõi MobiFone (${getFactText('backboneBandwidth')})`,
      'Tích hợp sẵn tường lửa ảo (Virtual Firewall) và chống DDoS lớp mạng cơ bản',
      'Hỗ trợ Kubernetes Cluster (MobiFone Kubernetes Engine) cho kiến trúc Microservices',
      'Quản trị tập trung qua Self-Service Portal và RESTful API đầy đủ'
    ],
    specs: [
      { label: 'Vi xử lý (CPU)', value: 'Intel Xeon Gold / Platinum thế hệ mới nhất (3.2 GHz+)' },
      { label: 'Ổ cứng lưu trữ', value: `100% Enterprise NVMe SSD (IOPS lên tới ${getFactText('storageIops')})` },
      { label: 'Băng thông trong nước', value: '1 Gbps không giới hạn lưu lượng' },
      { label: 'Trung tâm dữ liệu', value: `${FACTS.dataCenterStandardCode.valueVi}` }
    ],
    compliance: [getFactText('securityCert'), FACTS.dataCenterStandardShort.valueVi, 'An toàn thông tin Cấp độ 4']
  },
  {
    id: 'mobifone-vpc',
    name: 'MobiFone Virtual Private Cloud',
    codeName: 'CLOUD-VPC-NET',
    category: 'cloud',
    categoryName: 'Điện toán đám mây',
    tagline: 'Đám mây dùng riêng cô lập an toàn tuyệt đối',
    shortDesc: 'Hạ tầng đám mây cô lập về mặt logic với tài nguyên mạng, tường lửa và địa chỉ IP chuyên biệt cho doanh nghiệp.',
    fullDesc: 'MobiFone VPC cho phép các tổ chức tài chính, ngân hàng, cơ quan nhà nước và tập đoàn lớn thiết lập một phân vùng mạng riêng ảo trên đám mây, kết nối trực tiếp với hệ thống On-Premise qua kênh truyền riêng MPLS/Leased Line của MobiFone.',
    startingPrice: getFactText('pricingVpc'),
    pricingUnit: 'VNĐ / cụm VPC / tháng',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Hybrid',
    features: [
      'Cô lập hoàn toàn lớp mạng VLAN/VXLAN riêng biệt cho từng tổ chức',
      'Kết nối Site-to-Site VPN IPSec hoặc đường truyền riêng MPLS trực tiếp về trụ sở',
      'Tích hợp cân bằng tải (Load Balancer L4/L7) chịu tải hàng triệu kết nối đồng thời',
      'Kiểm soát truy cập phân quyền đa cấp IAM cho đội ngũ quản trị viên CNTT',
      'Tùy chỉnh bảng định tuyến (Routing Table), Subnet và Network ACL chi tiết'
    ],
    specs: [
      { label: 'Kiến trúc mạng', value: 'SDN (Software-Defined Networking) cô lập phần cứng' },
      { label: 'Kết nối Hybrid', value: 'MPLS / Leased Line / IPSec VPN (Tối đa 10 Gbps)' },
      { label: 'IPv4 / IPv6 Public', value: 'Cấp phát dải IP tĩnh riêng biệt theo yêu cầu' },
      { label: 'Cân bằng tải', value: 'Active-Active High Availability Load Balancer' }
    ],
    compliance: [getFactText('securityCert'), 'ISO 27017', 'PCI-DSS Ready']
  },
  {
    id: 'mobifone-cloud-backup',
    name: 'MobiFone Backup & DR',
    codeName: 'CLOUD-BaaS-DR',
    category: 'cloud',
    categoryName: 'Điện toán đám mây',
    tagline: 'Sao lưu và phục hồi thảm họa tự động chuẩn RPO/RTO',
    shortDesc: 'Bảo vệ dữ liệu trọng yếu của doanh nghiệp trước mọi rủi ro mã độc Ransomware, lỗi phần cứng hoặc thảm họa thiên tai.',
    fullDesc: 'Giải pháp Sao lưu & Phục hồi sau thảm họa (Backup as a Service & Disaster Recovery) nhân bản dữ liệu theo thời gian thực giữa các Trung tâm dữ liệu khác miền địa lý (Bắc - Trung - Nam), đảm bảo khôi phục hệ thống chỉ trong vài phút.',
    startingPrice: getFactText('pricingBackup'),
    pricingUnit: 'VNĐ / 1 TB lưu trữ / tháng',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Cloud SaaS',
    features: [
      'Sao lưu tự động theo lịch trình với công nghệ chống trùng lặp dữ liệu (Deduplication)',
      'Kho lưu trữ bất biến (Immutable Backup) ngăn chặn hoàn toàn mã độc tống tiền xóa bản sao lưu',
      'Nhân bản dữ liệu đa vùng (Geo-Redundant) giữa các Data Center Hà Nội - Đà Nẵng - TP.HCM',
      'Khôi phục tức thì (Instant VM Recovery) cho VMware, Hyper-V và máy chủ vật lý',
      'Mã hóa dữ liệu đầu cuối AES-256 trên đường truyền và tại nơi lưu trữ'
    ],
    specs: [
      { label: 'Thời gian phục hồi (RTO)', value: '< 15 phút cho các hệ thống trọng yếu' },
      { label: 'Điểm khôi phục (RPO)', value: 'Linh hoạt từ Real-time đến 15 phút' },
      { label: 'Chuẩn mã hóa', value: 'AES-256 bit & TLS 1.3' },
      { label: 'Lưu trữ dự phòng', value: '3 bản sao trên 2 Trung tâm dữ liệu khác miền' }
    ],
    compliance: [getFactText('securityCert'), 'GDPR Compliant', FACTS.dataCenterStandardShort.valueVi]
  },
  {
    id: 'mobifone-object-storage',
    name: 'MobiFone Object Storage S3',
    codeName: 'CLOUD-S3-STORAGE',
    category: 'cloud',
    categoryName: 'Điện toán đám mây',
    tagline: 'Lưu trữ đám mây chuẩn S3 không giới hạn dung lượng & Tích hợp CDN',
    shortDesc: 'Lưu trữ dữ liệu phi cấu trúc, hồ sơ số, video, bản sao lưu với chuẩn giao thức S3 quốc tế và độ bền dữ liệu 99.999999999%.',
    fullDesc: 'MobiFone Object Storage S3 là nền tảng lưu trữ đối tượng hiệu năng cao dành cho dữ liệu lớn (Big Data), kho tài liệu số hóa, hình ảnh y tế PACS, video giám sát và phân phối nội dung tĩnh trên toàn quốc thông qua mạng lưới MobiFone CDN.',
    startingPrice: getFactText('pricingObjectStorage'),
    pricingUnit: 'VNĐ / 1 TB Object / tháng',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Cloud SaaS',
    features: [
      'Tương thích 100% giao thức Amazon S3 RESTful API, dễ dàng tích hợp vào mọi phần mềm',
      'Quản lý vòng đời dữ liệu tự động (Lifecycle Policy) giữa các tầng lưu trữ Hot và Cold',
      'Cơ chế Object Versioning và Object Lock (WORM) chống ghi đè hoặc xóa trái phép',
      'Tích hợp trực tiếp mạng phân phối nội dung MobiFone CDN tăng tốc tải file toàn quốc',
      'Miễn phí hoàn toàn băng thông truyền tải nội mạng MobiFone Cloud'
    ],
    specs: [
      { label: 'Giao thức kết nối', value: '100% S3 Compatible REST API / SDK' },
      { label: 'Độ bền dữ liệu', value: '99.999999999% (11 số 9 - Erasure Coding)' },
      { label: 'Khả năng mở rộng', value: 'Từ hàng Terabyte đến hàng chục Petabyte' },
      { label: 'Bảo mật lưu trữ', value: 'Server-Side Encryption (SSE-S3 / SSE-C)' }
    ],
    compliance: [getFactText('securityCert'), FACTS.dataCenterStandardShort.valueVi, 'S3 API Standard']
  },

  // ==========================================
  // 2. DIGITAL OFFICE & SIGNING (4 PRODUCTS)
  // ==========================================
  {
    id: 'mobifone-econtract',
    name: 'MobiFone e-Contract',
    codeName: 'OFFICE-ECONTRACT-CECA',
    category: 'office',
    categoryName: 'Văn phòng số & Ký số',
    tagline: 'Hợp đồng điện tử có tích hợp chứng thực dấu thời gian Quốc gia',
    shortDesc: 'Số hóa 100% quy trình ký kết hợp đồng, văn bản giữa doanh nghiệp với đối tác, khách hàng và người lao động.',
    fullDesc: 'MobiFone e-Contract là nền tảng giao kết hợp đồng điện tử đã được Bộ Công Thương cấp phép Tổ chức cung cấp dịch vụ chứng thực hợp đồng điện tử (CeCA). Hỗ trợ ký kết đa phương thức, rút ngắn 90% thời gian trình ký và tiết kiệm 85% chi phí in ấn, chuyển phát.',
    startingPrice: getFactText('pricingEContract'),
    pricingUnit: 'VNĐ / gói 100 hợp đồng',
    sla: '99.95%',
    deploymentMode: 'Cloud SaaS',
    isPopular: true,
    features: [
      'Hỗ trợ đầy đủ các loại chữ ký số: USB Token, SmartCA (Ký số từ xa), HSM, eKYC/OTP',
      'Tích hợp trục chứng thực hợp đồng điện tử Quốc gia (تích xanh CeCA của Bộ Công Thương)',
      'Thiết lập luồng duyệt đa cấp, ký đồng thời hoặc ký tuần tự hàng nghìn hợp đồng cùng lúc',
      'Định danh người ký bằng AI eKYC và chống giả mạo văn bản bằng công nghệ Blockchain/Hash',
      'Kết nối sẵn sàng với hệ thống ERP, HRM, CRM (SAP, Oracle, Odoo, Base...)'
    ],
    specs: [
      { label: 'Giá trị pháp lý', value: 'Luật Giao dịch điện tử 2023 & Nghị định 130/2018/NĐ-CP' },
      { label: 'Giấy phép CeCA', value: 'Bộ Công Thương cấp phép chính thức' },
      { label: 'Tốc độ ký hàng loạt', value: 'Lên tới 5.000 văn bản / phút qua HSM' },
      { label: 'Lưu trữ hợp đồng', value: 'Lưu trữ an toàn tối thiểu 10 năm trên MobiFone Cloud' }
    ],
    compliance: ['CeCA Bộ Công Thương', 'Luật Giao dịch điện tử 2023', getFactText('securityCert')]
  },
  {
    id: 'mobifone-einvoice',
    name: 'MobiFone e-Invoice',
    codeName: 'OFFICE-EINVOICE-TAX',
    category: 'office',
    categoryName: 'Văn phòng số & Ký số',
    tagline: 'Hóa đơn điện tử chuẩn Tổng cục Thuế kết nối trực tiếp kế toán & ERP',
    shortDesc: 'Phát hành, quản lý, lưu trữ và truyền nhận hóa đơn điện tử có mã/không mã của Cơ quan Thuế nhanh chóng, an toàn tuyệt đối.',
    fullDesc: 'MobiFone e-Invoice là giải pháp Hóa đơn điện tử đáp ứng đầy đủ Thông tư 78/2021/TT-BTC và Nghị định 123/2020/NĐ-CP. Là tổ chức truyền nhận dữ liệu hóa đơn điện tử trực tiếp với Tổng cục Thuế, hệ thống hỗ trợ xuất hàng triệu hóa đơn mỗi ngày và khởi tạo hóa đơn từ máy tính tiền.',
    startingPrice: getFactText('pricingEInvoice'),
    pricingUnit: 'VNĐ / gói 300 hóa đơn',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Cloud SaaS',
    isPopular: true,
    features: [
      'Kết nối truyền nhận dữ liệu trực tiếp 24/7 với cổng của Tổng cục Thuế',
      'Hỗ trợ hóa đơn khởi tạo từ máy tính tiền (POS) cho chuỗi bán lẻ, nhà hàng, siêu thị',
      'Phát hành và ký số tốc độ cao hàng chục nghìn hóa đơn cùng lúc bằng HSM / Smart CA',
      'Tích hợp hai chiều với các phần mềm kế toán phổ biến (MISA, FAST, Bravo, SAP, Oracle)',
      'Kho mẫu hóa đơn chuẩn đa ngành nghề, tự động gửi hóa đơn qua Email và SMS cho khách hàng'
    ],
    specs: [
      { label: 'Chuẩn pháp lý', value: 'Nghị định 123/2020/NĐ-CP & Thông tư 78/2021/TT-BTC' },
      { label: 'Vai trò tổ chức', value: 'Tổ chức cung cấp & truyền nhận dữ liệu HĐĐT được Tổng cục Thuế công nhận' },
      { label: 'Thời hạn lưu trữ', value: '10 năm miễn phí trên hạ tầng MobiFone Cloud' },
      { label: 'Hiệu năng ký xuất', value: 'Lên tới 10.000 hóa đơn / phút (Ký số HSM)' }
    ],
    compliance: ['Thông tư 78/2021/TT-BTC', 'Nghị định 123/2020/NĐ-CP', getFactText('securityCert')]
  },
  {
    id: 'mobifone-smart-ca',
    name: 'MobiFone Smart CA',
    codeName: 'OFFICE-REMOTE-CA',
    category: 'office',
    categoryName: 'Văn phòng số & Ký số',
    tagline: 'Dịch vụ chữ ký số từ xa không cần phần cứng USB Token',
    shortDesc: 'Ký số mọi lúc mọi nơi trên điện thoại di động, máy tính bảng với mức độ tin cậy và pháp lý cao nhất.',
    fullDesc: 'MobiFone Smart CA ứng dụng chuẩn ký số từ xa (Remote Signing) tiên tiến của Châu Âu (eIDAS). Lãnh đạo doanh nghiệp có thể phê duyệt và ký số trực tiếp trên ứng dụng di động qua xác thực sinh trắc học FaceID/Vân tay cho hóa đơn điện tử, thuế, bảo hiểm xã hội và hợp đồng.',
    startingPrice: getFactText('pricingSmartCa'),
    pricingUnit: 'VNĐ / năm / cá nhân / doanh nghiệp',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Cloud SaaS',
    features: [
      'Ký số trực tiếp trên Smartphone (iOS/Android) mà không cần cắm USB Token vào máy tính',
      'Quản lý khóa bí mật tập trung trên thiết bị phần cứng HSM đạt chuẩn FIPS 140-2 Level 3',
      'Xác thực hai nhân tố (2FA) kết hợp sinh trắc học FaceID / TouchID chống chiếm quyền',
      'Tích hợp sẵn với Cổng dịch vụ công Quốc gia, Thuế điện tử, Hải quan, BHXH và e-Invoice',
      'Hỗ trợ ký số tốc độ cao cho các giao dịch ngân hàng, chứng khoán và thương mại điện tử'
    ],
    specs: [
      { label: 'Tiêu chuẩn kỹ thuật', value: 'Thông tư 16/2019/TT-BTTTT & Chuẩn Châu Âu eIDAS' },
      { label: 'Bảo mật khóa HSM', value: 'FIPS 140-2 Level 3 / Common Criteria EAL4+' },
      { label: 'Thuật toán mã hóa', value: 'RSA 2048-bit / 4096-bit & SHA-256' },
      { label: 'Thiết bị hỗ trợ', value: 'iOS, Android, Windows, macOS, Web Browser' }
    ],
    compliance: ['Bộ TT&TT Cấp phép', 'eIDAS Standard', 'Nghị định 130/2018/NĐ-CP']
  },
  {
    id: 'mobifone-voice-brandname',
    name: 'MobiFone Voice Brandname',
    codeName: 'OFFICE-VOICE-ID',
    category: 'office',
    categoryName: 'Văn phòng số & Ký số',
    tagline: 'Cuộc gọi thương hiệu hiển thị tên doanh nghiệp trên màn hình',
    shortDesc: 'Xóa bỏ tình trạng số lạ gây phiền toái, tăng tỷ lệ tiếp nhận cuộc gọi chăm sóc và bán hàng lên trên 85%.',
    fullDesc: 'Giải pháp MobiFone Voice Brandname giúp hiển thị tên thương hiệu của doanh nghiệp hoặc cơ quan tổ chức ngay trên màn hình điện thoại của khách hàng khi gọi đến, khẳng định uy tín thương hiệu và tuân thủ nghiêm ngặt quy định chống cuộc gọi rác của Nhà nước.',
    startingPrice: getFactText('pricingVoiceBrandname'),
    pricingUnit: 'VNĐ / Brandname / tháng',
    sla: '99.95%',
    deploymentMode: 'Hybrid',
    features: [
      'Hiển thị chính xác tên thương hiệu đã đăng ký với Cục An toàn thông tin trên màn hình máy nhận',
      'Kết nối SIP Trunking dễ dàng với mọi hệ thống tổng đài IP PBX hoặc Cloud Contact Center',
      'Tăng tỷ lệ bắt máy của khách hàng từ 25% lên tới 85% - 92%',
      'Báo cáo thống kê chi tiết theo thời gian thực về lưu lượng, tỷ lệ kết nối thành công',
      'Hỗ trợ đăng ký trọn gói Giấy chứng nhận tên định danh quốc gia nhanh chóng'
    ],
    specs: [
      { label: 'Chuẩn kết nối', value: 'SIP Trunking / WebRTC / API tích hợp CRM' },
      { label: 'Mạng di động hỗ trợ', value: 'MobiFone và liên mạng nội địa Việt Nam' },
      { label: 'Độ dài Brandname', value: 'Tối đa 11 ký tự chữ và số chuẩn định danh' },
      { label: 'Độ trễ hiển thị', value: 'Tức thì (0ms) ngay khi đổ chuông' }
    ],
    compliance: ['Nghị định 91/2020/NĐ-CP Chống cuộc gọi rác', 'Bộ TT&TT']
  },

  // ==========================================
  // 3. AI VOICE & CONTACT CENTER (4 PRODUCTS)
  // ==========================================
  {
    id: 'mobifone-ai-voice',
    name: 'MobiFone AI Voicebot',
    codeName: 'AI-VOICEBOT-NLP',
    category: 'ai',
    categoryName: 'AI Voice & Tổng đài',
    tagline: 'Trợ lý ảo gọi tự động thông minh bằng giọng nói tự nhiên',
    shortDesc: 'Tự động hóa hàng triệu cuộc gọi đến và gọi đi với khả năng hiểu ngữ cảnh tiếng Việt và đối thoại 2 chiều mượt mà.',
    fullDesc: `MobiFone AI Voicebot sử dụng mô hình xử lý ngôn ngữ tự nhiên (NLP) và công nghệ tổng hợp tiếng nói (TTS) độc quyền do kỹ sư MobiFone phát triển, tối ưu cho ngữ điệu 3 miền Bắc - Trung - Nam, giúp doanh nghiệp tiết kiệm tới ${getFactText('callCenterStaffSaving')} nhân sự trực tổng đài.`,
    startingPrice: getFactText('pricingAiVoicebot'),
    pricingUnit: 'VNĐ / tháng (gồm 1.000 phút gọi AI)',
    sla: '99.9%',
    deploymentMode: 'Cloud SaaS',
    isPopular: true,
    features: [
      'Giọng nói AI tự nhiên đa vùng miền (Hà Nội, Huế, Sài Gòn), tự động ngắt nghỉ theo ngữ cảnh',
      'Xử lý đồng thời tới 10.000 cuộc gọi (Inbound & Outbound) cho các chiến dịch nhắc lịch, khảo sát, CSKH',
      `Nhận diện giọng nói tiếng Việt (STT) chính xác trên ${getFactText('sttAccuracy')} kể cả trong môi trường có tạp âm`,
      'Trình kéo thả kịch bản hội thoại No-Code trực quan cho bộ phận nghiệp vụ',
      'Tự động chuyển cuộc gọi mượt mà cho tổng đài viên con người khi gặp tình huống phức tạp'
    ],
    specs: [
      { label: 'Độ trễ phản hồi thoại', value: `${getFactText('voicebotLatency')} (Tương đương giao tiếp người thật)` },
      { label: 'Độ chính xác STT', value: `${getFactText('sttAccuracy')} đối với tiếng Việt 3 miền` },
      { label: 'Năng lực gọi đồng thời', value: '10.000+ Concurrent Calls' },
      { label: 'Tích hợp hệ thống', value: 'Webhook, REST API, Salesforce, HubSpot, Zoho' }
    ],
    compliance: [getFactText('securityCert'), 'Bảo vệ dữ liệu cá nhân Nghị định 13/2023/NĐ-CP']
  },
  {
    id: 'mobifone-3c',
    name: 'MobiFone 3C Contact Center',
    codeName: 'AI-3C-OMNICHANNEL',
    category: 'ai',
    categoryName: 'AI Voice & Tổng đài',
    tagline: 'Tổng đài đa kênh hợp nhất CRM và Hotline di động',
    shortDesc: 'Giải pháp tổng đài thông minh toàn diện trên nền tảng đám mây, nhân viên trực tổng đài nghe gọi bằng smartphone mọi nơi.',
    fullDesc: 'MobiFone 3C (Cloud Contact Center) hợp nhất mọi kênh giao tiếp khách hàng từ Thoại di động, Số cố định, Hotline 1800/1900, Zalo OA, Facebook Messenger, Livechat và Email trên một màn hình duy nhất mà không cần đầu tư phần cứng tổng đài.',
    startingPrice: getFactText('pricing3C'),
    pricingUnit: 'VNĐ / tổng đài viên / tháng',
    sla: '99.95%',
    deploymentMode: 'Cloud SaaS',
    features: [
      'Nghe và gọi ra trực tiếp bằng sóng di động MobiFone hoặc WebRTC / App mà không lo rớt mạng Internet',
      'Định tuyến cuộc gọi thông minh (Smart ACD) tới đúng nhân viên phụ trách khách hàng đó',
      'Hiển thị hồ sơ 360 độ và lịch sử tương tác của khách hàng ngay khi có cuộc gọi đến (Pop-up CRM)',
      'Giám sát thời gian thực (Real-time Dashboard), nghe xen, nhắc thầm và chấm điểm cuộc gọi bằng AI',
      'Ghi âm 100% cuộc gọi và tự động chuyển đổi thành văn bản để tra cứu từ khóa'
    ],
    specs: [
      { label: 'Kênh hỗ trợ', value: 'Voice (SIP/SIM), Zalo OA, Facebook, Email, Webchat' },
      { label: 'Đầu số tích hợp', value: 'Đầu số di động MobiFone, 1900, 1800, Số cố định' },
      { label: 'Thời gian triển khai', value: 'Kích hoạt sử dụng ngay trong 2 giờ làm việc' },
      { label: 'Ghi âm lưu trữ', value: 'Mặc định 12 tháng (Mở rộng không giới hạn)' }
    ],
    compliance: [getFactText('securityCert'), 'WebRTC Security']
  },
  {
    id: 'mobifone-tts-api',
    name: 'MobiFone Speech Platform',
    codeName: 'AI-SPEECH-API',
    category: 'ai',
    categoryName: 'AI Voice & Tổng đài',
    tagline: 'API chuyển đổi âm thanh và văn bản tiếng Việt độ chính xác cao',
    shortDesc: 'Cung cấp API Text-to-Speech truyền cảm và Speech-to-Text bóc băng âm thanh chuyên dụng cho lập trình viên và doanh nghiệp.',
    fullDesc: 'Bộ công cụ AI Speech API của MobiFone cung cấp dịch vụ chuyển văn bản thành giọng nói (TTS) và bóc băng ghi âm cuộc họp, phiên tòa, tổng đài thành văn bản (STT) với khả năng phân tách người nói (Speaker Diarization) chính xác.',
    startingPrice: getFactText('pricingSpeechApi'),
    pricingUnit: 'VNĐ / 1 triệu ký tự hoặc 10 giờ audio',
    sla: '99.9%',
    deploymentMode: 'On-Premise',
    features: [
      'Hơn 15 giọng đọc AI cao cấp (Nam/Nữ, Bắc/Trung/Nam) phù hợp đọc báo, sách nói, thông báo tự động',
      'Bóc băng ghi âm cuộc họp tự động kèm phân tách từng người phát biểu (Speaker Identification)',
      'Tùy chỉnh từ điển thuật ngữ chuyên ngành (Y tế, Ngân hàng, Pháp luật, Viễn thông)',
      'Hỗ trợ triển khai On-Premise đóng gói hoàn toàn trong mạng nội bộ cho các cơ quan bảo mật cao',
      'Tốc độ tổng hợp âm thanh Streaming thời gian thực'
    ],
    specs: [
      { label: 'Chuẩn âm thanh đầu ra', value: 'WAV, MP3, OGG, PCM (8kHz - 48kHz)' },
      { label: 'Giao thức kết nối', value: 'RESTful API & gRPC Streaming' },
      { label: 'Tốc độ bóc băng', value: '1 giờ ghi âm xử lý trong 90 giây' },
      { label: 'Triển khai On-Premise', value: 'Hỗ trợ Docker / Kubernetes với GPU NVIDIA' }
    ],
    compliance: [getFactText('securityCert'), 'On-Premise Air-Gapped Ready']
  },
  {
    id: 'mobifone-ekyc-ocr',
    name: 'MobiFone eKYC & AI OCR',
    codeName: 'AI-EKYC-VISION',
    category: 'ai',
    categoryName: 'AI Voice & Tổng đài',
    tagline: 'Định danh khách hàng điện tử sinh trắc học & Bóc tách văn bản AI',
    shortDesc: 'Xác thực danh tính khách hàng từ xa trong 3 giây với công nghệ nhận diện khuôn mặt Liveness Detection và đọc CCCD gắn chip.',
    fullDesc: 'MobiFone eKYC & AI OCR là nền tảng thị giác máy tính (Computer Vision) giúp ngân hàng, công ty chứng khoán, bảo hiểm và doanh nghiệp số hóa quy trình mở tài khoản trực tuyến, xác thực CCCD gắn chip và tự động bóc tách dữ liệu từ hàng trăm loại giấy tờ, biểu mẫu hành chính.',
    startingPrice: getFactText('pricingEKyc'),
    pricingUnit: 'VNĐ / gói 1.000 lượt xác thực',
    sla: '99.95%',
    deploymentMode: 'Hybrid',
    features: [
      'Bóc tách thông tin CCCD/CMND, Hộ chiếu, Giấy phép lái xe, Đăng ký kinh doanh chính xác trên 99.2%',
      'Công nghệ Face Matching & 3D Liveness Detection chống giả mạo bằng ảnh in, video phát lại hoặc mặt nạ 3D',
      'Hỗ trợ đọc và đối soát dữ liệu trực tiếp từ chip NFC trên Căn cước công dân gắn chip',
      'Cung cấp bộ SDK nhẹ và mượt mà cho iOS, Android, Flutter, React Native và Web',
      'Tự động phát hiện giấy tờ bị cắt góc, chỉnh sửa, photocopy hoặc chụp qua màn hình thiết bị khác'
    ],
    specs: [
      { label: 'Thời gian xử lý eKYC', value: '< 1.8 giây cho toàn trình OCR + Face Match' },
      { label: 'Chống giả mạo sinh trắc', value: 'Đạt chuẩn quốc tế ISO/IEC 30107-3 (PAD Level 2)' },
      { label: 'Độ chính xác OCR tiếng Việt', value: '99.2% - 99.6% trên chữ in và biểu mẫu' },
      { label: 'Tích hợp đa nền tảng', value: 'Mobile SDK (iOS/Android) & RESTful API' }
    ],
    compliance: ['ISO 30107-3 Biometrics', 'Nghị định 13/2023/NĐ-CP', getFactText('securityCert')]
  },

  // ==========================================
  // 4. CYBERSECURITY & SOC (4 PRODUCTS)
  // ==========================================
  {
    id: 'mobifone-cyber-soc',
    name: 'MobiFone SOC 24/7',
    codeName: 'SEC-SOC-SIEM',
    category: 'security',
    categoryName: 'An toàn thông tin',
    tagline: 'Trung tâm giám sát và điều hành an toàn thông tin 24/7',
    shortDesc: 'Bảo vệ toàn diện hệ thống CNTT của doanh nghiệp với đội ngũ chuyên gia an ninh mạng hàng đầu và công nghệ SIEM/SOAR hiện đại.',
    fullDesc: 'Dịch vụ Giám sát An toàn thông tin MobiFone SOC (Security Operations Center) giúp các cơ quan nhà nước, ngân hàng và doanh nghiệp phát hiện sớm, ngăn chặn kịp thời các cuộc tấn công có chủ đích (APT), mã độc tống tiền và lỗ hổng bảo mật 24/7/365.',
    startingPrice: getFactText('pricingSoc'),
    pricingUnit: 'VNĐ / hệ thống / tháng',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Hybrid',
    isPopular: true,
    features: [
      'Thu thập và phân tích tương quan nhật ký (Log Correlation) trên nền tảng SIEM thế hệ mới',
      'Tự động hóa phản ứng sự cố (SOAR) cô lập máy trạm bị nhiễm mã độc trong dưới 60 giây',
      'Giám sát trực chiến 24/7/365 bởi đội ngũ kỹ sư an toàn thông tin đạt chứng chỉ quốc tế (CISSP, CEH, OSCP)',
      'Rà quét lỗ hổng bảo mật định kỳ và kiểm thử xâm nhập (Pentest) cho ứng dụng Web/Mobile',
      'Kết nối chia sẻ dữ liệu mối đe dọa (Threat Intelligence) trực tiếp với Trung tâm Giám sát ATTT Quốc gia (NCSC)'
    ],
    specs: [
      { label: 'Thời gian phát hiện (MTTD)', value: '< 5 phút từ khi xuất hiện hành vi bất thường' },
      { label: 'Thời gian phản ứng (MTTR)', value: '< 15 phút cô lập mối đe dọa' },
      { label: 'Kết nối NCSC', value: 'Tích hợp sẵn chuẩn kết nối về Cục An toàn thông tin' },
      { label: 'Chứng nhận hệ thống', value: 'Đáp ứng Nghị định 85/2016/NĐ-CP (Cấp độ 3 & 4)' }
    ],
    compliance: [getFactText('securityCert'), 'Chỉ thị 14/CT-TTg', 'Nghị định 85/2016/NĐ-CP Cấp độ 4']
  },
  {
    id: 'mobifone-anti-ddos',
    name: 'MobiFone Anti-DDoS CleanPipe',
    codeName: 'SEC-DDOS-SCRUBBING',
    category: 'security',
    categoryName: 'An toàn thông tin',
    tagline: 'Lá chắn phòng vệ tấn công từ chối dịch vụ băng thông lớn',
    shortDesc: 'Bảo vệ website, cổng thanh toán và máy chủ doanh nghiệp trước các đợt tấn công bùng phát lên tới hàng trăm Gbps.',
    fullDesc: 'Tận dụng lợi thế nhà mạng viễn thông lớn với hệ thống Scrubbing Center đặt ngay tại cổng kết nối mạng lõi (Backbone), MobiFone Anti-DDoS lọc sạch lưu lượng tấn công ngay từ biên mạng trước khi chạm tới hạ tầng của doanh nghiệp.',
    startingPrice: getFactText('pricingAntiDdos'),
    pricingUnit: 'VNĐ / dải IP / tháng',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Cloud SaaS',
    features: [
      'Ngăn chặn toàn diện tấn công DDoS ở cả tầng Mạng (L3/L4) và tầng Ứng dụng (L7 HTTP/HTTPS Flood)',
      'Lọc sạch lưu lượng độc hại (CleanPipe) ngay tại mạng lõi MobiFone mà không gây nghẽn đường truyền doanh nghiệp',
      'Tự động học thói quen lưu lượng (Behavioral AI) để phân biệt người dùng thật và mạng Botnet',
      'Cổng theo dõi lưu lượng tấn công trực quan theo thời gian thực',
      'Không cần thay đổi kiến trúc mạng hay lắp đặt thiết bị phần cứng tại chỗ'
    ],
    specs: [
      { label: 'Năng lực lọc tấn công', value: 'Lên tới 500+ Gbps tại Scrubbing Center nội địa' },
      { label: 'Thời gian kích hoạt lọc', value: 'Tự động dưới 3 giây khi phát hiện ngập lụt' },
      { label: 'Lớp bảo vệ', value: 'Layer 3, Layer 4 (SYN/UDP Flood) & Layer 7 (HTTP/DNS)' },
      { label: 'Độ trễ tăng thêm', value: '< 1ms trong quá trình lọc lưu lượng' }
    ],
    compliance: [getFactText('securityCert'), 'MobiFone Core Backbone Scrubbing']
  },
  {
    id: 'mobifone-waf',
    name: 'MobiFone Cloud WAF',
    codeName: 'SEC-CLOUD-WAF',
    category: 'security',
    categoryName: 'An toàn thông tin',
    tagline: 'Tường lửa ứng dụng web và bảo vệ giao diện lập trình API',
    shortDesc: 'Ngăn chặn tin tặc khai thác lỗ hổng website, đánh cắp dữ liệu khách hàng và tấn công bot độc hại.',
    fullDesc: 'MobiFone Cloud WAF bảo vệ các cổng thông tin điện tử, ứng dụng thương mại điện tử và hệ thống Mobile App API khỏi Top 10 lỗ hổng bảo mật nghiêm trọng nhất theo OWASP (SQL Injection, XSS, CSRF, RCE) và vá lỗi ảo tức thì.',
    startingPrice: getFactText('pricingWaf'),
    pricingUnit: 'VNĐ / tên miền / tháng',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Cloud SaaS',
    features: [
      'Bảo vệ toàn diện trước danh sách lỗ hổng OWASP Top 10 và các lỗ hổng Zero-day mới phát sinh',
      'Bảo vệ chuyên sâu cho cổng giao tiếp API (REST/GraphQL) chống cào dữ liệu và tấn công vét cạn mật khẩu',
      'Cơ chế Vá lỗi ảo (Virtual Patching) giúp bảo vệ ứng dụng ngay cả khi chưa kịp sửa mã nguồn',
      'Tích hợp mạng phân phối nội dung (CDN) giúp tăng tốc độ tải trang web trên toàn quốc',
      'Quản lý chứng chỉ bảo mật SSL/TLS tự động và hỗ trợ chuẩn HTTP/3 mới nhất'
    ],
    specs: [
      { label: 'Chuẩn bảo vệ', value: 'OWASP Top 10 & API Security Top 10' },
      { label: 'Cập nhật tập luật', value: 'Tự động cập nhật Zero-day Rules từ MobiFone Threat Lab' },
      { label: 'Chứng chỉ SSL/TLS', value: 'Miễn phí Auto-renew SSL hoặc Custom EV SSL' },
      { label: 'Tích hợp triển khai', value: 'Chuyển đổi DNS trong 5 phút, không cần cài đặt' }
    ],
    compliance: ['PCI-DSS', 'OWASP Top 10 Protection', getFactText('securityCert')]
  },
  {
    id: 'mobifone-edr',
    name: 'MobiFone Endpoint Security (EDR)',
    codeName: 'SEC-ENDPOINT-EDR',
    category: 'security',
    categoryName: 'An toàn thông tin',
    tagline: 'Bảo vệ máy trạm & Máy chủ chống mã độc tống tiền bằng AI',
    shortDesc: 'Phát hiện, cô lập tức thì mã độc Ransomware, tấn công không tập tin (Fileless Malware) trên toàn bộ máy tính nhân viên và máy chủ.',
    fullDesc: 'MobiFone Endpoint Security (EDR) là giải pháp phòng vệ điểm cuối thế hệ mới thay thế các phần mềm Antivirus truyền thống. Bằng cách phân tích hành vi bằng trí tuệ nhân tạo (Behavioral AI) và kết nối trực tiếp với MobiFone SOC 24/7, hệ thống ngăn chặn hiệu quả các cuộc tấn công mã hóa dữ liệu tống tiền và tự động khôi phục tệp tin bị xâm hại.',
    startingPrice: getFactText('pricingEdr'),
    pricingUnit: 'VNĐ / thiết bị / tháng',
    sla: getFactText('uptimeSla'),
    deploymentMode: 'Cloud SaaS',
    features: [
      'Phát hiện mã độc thế hệ mới và Ransomware dựa trên phân tích hành vi AI (không phụ thuộc mẫu chữ ký cũ)',
      'Tự động cô lập máy tính bị tấn công khỏi mạng nội bộ chỉ với 1 cú nhấp chuột để chống lây lan ngang',
      'Cơ chế Ransomware Rollback tự động khôi phục các file tài liệu vừa bị mã độc tống tiền can thiệp',
      'Kiểm soát thiết bị ngoại vi (USB, ổ cứng rời) và ngăn chặn thất thoát dữ liệu nhạy cảm (DLP cơ bản)',
      'Agent siêu nhẹ (< 1.5% CPU), quản trị tập trung hàng nghìn máy trạm trên bảng điều khiển đám mây'
    ],
    specs: [
      { label: 'Hệ điều hành hỗ trợ', value: 'Windows, macOS, Linux Server (RHEL, Ubuntu, CentOS)' },
      { label: 'Tài nguyên tiêu thụ', value: '< 80 MB RAM & < 1.5% CPU trên máy trạm' },
      { label: 'Thời gian cô lập mạng', value: 'Tức thì (< 3 giây) khi phát hiện hành vi mã hóa file' },
      { label: 'Liên kết giám sát', value: 'Đồng bộ cảnh báo trực tiếp về MobiFone SOC 24/7' }
    ],
    compliance: [getFactText('securityCert'), 'MITRE ATT&CK Verified', 'Nghị định 85/2016/NĐ-CP']
  }
];

export const CLIENT_PARTNERS = [
  { name: 'EVN Quốc Gia', industry: 'Năng lượng & Điện lực' },
  { name: 'BIDV', industry: 'Tài chính - Ngân hàng' },
  { name: 'Vietcombank', industry: 'Tài chính - Ngân hàng' },
  { name: 'Petrolimex', industry: 'Dầu khí & Bán lẻ' },
  { name: 'Bộ Y Tế', industry: 'Khối Cơ quan Nhà nước' },
  { name: 'Viettel IDC', industry: 'Hạ tầng viễn thông' },
  { name: 'Tập đoàn Hòa Phát', industry: 'Sản xuất công nghiệp' },
  { name: 'Vinamilk', industry: 'Tiêu dùng nhanh' }
];

export const DEPARTMENT_STATS = [
  { label: 'Khách hàng Doanh nghiệp & Tổ chức', value: '38,500+' },
  { label: 'Trung tâm dữ liệu', value: getFactText('dataCenterCount') },
  { label: 'Độ phủ hạ tầng tỉnh thành', value: getFactText('provinceCoverage') },
  { label: 'Cam kết vận hành liên tục', value: getFactText('uptimeSla') }
];
