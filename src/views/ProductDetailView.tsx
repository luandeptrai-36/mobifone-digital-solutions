import React, { useState, useRef } from 'react';
import { ProductItem, ViewMode, ProductCategory } from '../types';
import { PRODUCTS_DATA } from '../data/productsData';
import { FACTS, isTextUnverified } from '../data/facts';
import { ScrollReveal } from '../components/ScrollReveal';
import {
  SplitText,
  BlurText,
  ShinyText,
  SpotlightCard,
  UnverifiedDot,
  Magnet,
  useBatchScrollReveal
} from '../components/react-bits';
import { useLanguage, translateTextValue } from '../context/LanguageContext';
import {
  ArrowLeft,
  Check,
  ShieldCheck,
  Calculator,
  Sparkles,
  Server,
  Cloud,
  Bot,
  Shield,
  Layers,
  Cpu,
  FileSignature,
  CheckCircle2,
  ArrowRight,
  Zap,
  ChevronRight
} from 'lucide-react';

interface ProductDetailViewProps {
  product: ProductItem;
  onBackToProducts: () => void;
  onNavigateCategory: (cat: ProductCategory) => void;
  onSelectProduct: (product: ProductItem) => void;
  onRequestTrial: (productName: string) => void;
  onCalculatePricing: (product: ProductItem) => void;
  onNavigate: (view: ViewMode) => void;
}

interface ProductExtendedMeta {
  purposeSummary: string;
  useCases: {
    title: string;
    desc: string;
    targetDept: string;
  }[];
  industries: string[];
  visualPreview: {
    badge: string;
    consoleTitle: string;
    statusText: string;
    metrics: { label: string; value: string; trend: string }[];
    modules: { name: string; state: string; detail: string }[];
  };
  pricingTiers: {
    name: string;
    subtitle: string;
    price: string;
    unit: string;
    isRecommended?: boolean;
    highlights: string[];
  }[];
}

const getProductExtendedMeta = (
  product: ProductItem,
  language: 'vi' | 'en'
): ProductExtendedMeta => {
  const basePriceNum = parseInt(product.startingPrice.replace(/\./g, ''), 10) || 350000;
  const formatPrice = (num: number) => num.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN');

  const metaByProductId: Record<string, Omit<ProductExtendedMeta, 'pricingTiers'>> = {
    'mobifone-smart-cloud': {
      purposeSummary:
        language === 'en'
          ? `Used to provision and operate virtual servers (Cloud Server), Kubernetes clusters, databases, and core enterprise applications on ${FACTS.dataCenterStandard.valueEn} infrastructure without investing in physical servers.`
          : `Dùng để khởi tạo và vận hành hệ thống máy chủ ảo (Cloud Server), cụm Kubernetes, cơ sở dữ liệu và ứng dụng lõi của doanh nghiệp trên hạ tầng ${FACTS.dataCenterStandard.valueVi} mà không cần đầu tư máy chủ vật lý.`,
      useCases: [
        {
          title: 'Vận hành hệ thống ERP, CRM & Core Banking',
          desc: 'Đảm bảo ứng dụng quản trị doanh nghiệp hoạt động liên tục 24/7 với ổ cứng 100% Enterprise NVMe SSD tốc độ truy xuất cực cao.',
          targetDept: 'Khối CNTT & Vận hành'
        },
        {
          title: 'Mở rộng tự động cho Thương mại điện tử & Cổng dịch vụ công',
          desc: 'Tự động tăng vCPU/RAM (Auto-Scaling) trong các khung giờ cao điểm truy cập và thu hồi tài nguyên khi hết tải để tiết kiệm chi phí.',
          targetDept: 'Khối Kinh doanh số'
        },
        {
          title: 'Triển khai kiến trúc Microservices & Container',
          desc: 'Cung cấp môi trường MobiFone Kubernetes Engine sẵn sàng cho đội ngũ phát triển phần mềm CI/CD.',
          targetDept: 'Trung tâm Phát triển phần mềm'
        }
      ],
      industries: ['Tài chính - Ngân hàng', 'Thương mại điện tử', 'Sản xuất công nghiệp', 'Cơ quan Nhà nước'],
      visualPreview: {
        badge: `${language === 'en' ? FACTS.dataCenterStandardShort.valueEn : FACTS.dataCenterStandardShort.valueVi} · CLOUD IAAS`,
        consoleTitle: 'MobiFone Smart Cloud — Virtual Infrastructure Console',
        statusText: `CLUSTER HEALTHY (${product.sla})`,
        metrics: [
          {
            label: 'Hiệu năng ổ cứng',
            value: language === 'en' ? FACTS.storageIops.valueEn : FACTS.storageIops.valueVi,
            trend: '100% NVMe Enterprise'
          },
          {
            label: 'Băng thông nội địa',
            value: language === 'en' ? FACTS.backboneBandwidth.valueEn : FACTS.backboneBandwidth.valueVi,
            trend: 'Trực tiếp mạng lõi MobiFone'
          },
          { label: 'Thời gian khởi tạo VM', value: '< 30 Giây', trend: 'Auto-Scaling tức thì' }
        ],
        modules: [
          { name: 'Compute Cluster (Intel Xeon Platinum)', state: 'Active', detail: '32 vCPU · 128 GB ECC RAM · High Availability' },
          { name: 'MobiFone Kubernetes Engine (MKE)', state: 'Running', detail: 'Auto-healing nodes · Load Balancer L4/L7' },
          { name: 'Virtual Firewall & DDoS Shield', state: 'Protected', detail: 'Chống tấn công lớp mạng & Cô lập VLAN' }
        ]
      }
    },
    'mobifone-vpc': {
      purposeSummary:
        'Dùng để thiết lập một trung tâm dữ liệu ảo dùng riêng (Virtual Private Cloud) có lớp mạng cô lập hoàn toàn, kết nối trực tiếp với trụ sở doanh nghiệp qua đường truyền riêng MPLS/Leased Line.',
      useCases: [
        {
          title: 'Cô lập dữ liệu nhạy cảm cho Ngân hàng & Tổ chức Tài chính',
          desc: 'Tách biệt hoàn toàn lớp mạng VLAN/VXLAN, tường lửa và dải IP tĩnh riêng cho các hệ thống giao dịch tài chính.',
          targetDept: 'Khối An toàn thông tin & Hạ tầng'
        },
        {
          title: 'Mô hình Đám mây Lai (Hybrid Cloud) kết nối On-Premise',
          desc: 'Mở rộng tài nguyên từ phòng máy chủ vật lý tại trụ sở lên đám mây MobiFone qua kết nối VPN IPSec / MPLS tốc độ 10 Gbps.',
          targetDept: 'Ban Công nghệ thông tin'
        },
        {
          title: 'Quản trị phân quyền đa chi nhánh / Tập đoàn',
          desc: 'Thiết lập Subnet, bảng định tuyến (Routing Table) và phân quyền IAM chặt chẽ cho từng công ty thành viên.',
          targetDept: 'Tập đoàn đa ngành'
        }
      ],
      industries: ['Ngân hàng & Chứng khoán', 'Bảo hiểm', 'Tập đoàn Đa quốc gia', 'Bộ Ban Ngành'],
      visualPreview: {
        badge: 'ISOLATED HYBRID NETWORK',
        consoleTitle: 'MobiFone VPC — Software-Defined Network Topology',
        statusText: 'MPLS TUNNEL ENCRYPTED',
        metrics: [
          { label: 'Băng thông Hybrid', value: '10 Gbps', trend: 'Kết nối MPLS / Leased Line' },
          { label: 'Cô lập lớp mạng', value: '100% VLAN', trend: 'Dedicated Virtual Router' },
          { label: 'Cân bằng tải', value: 'Active-Active', trend: 'Chịu tải hàng triệu kết nối' }
        ],
        modules: [
          { name: 'Private Subnet (Core Database Tier)', state: 'Isolated', detail: '10.240.10.0/24 · Không mở cổng Internet trực tiếp' },
          { name: 'Site-to-Site IPSec / MPLS Gateway', state: 'Connected', detail: 'Kết nối thẳng về Data Center trụ sở chính' },
          { name: 'Enterprise Load Balancer L7', state: 'Active', detail: 'SSL Offloading & Phân tải đa vùng khả dụng' }
        ]
      }
    },
    'mobifone-cloud-backup': {
      purposeSummary:
        'Dùng để sao lưu tự động và phục hồi thảm họa (Backup & Disaster Recovery) cho máy chủ, cơ sở dữ liệu, đảm bảo không mất dữ liệu khi xảy ra sự cố phần cứng, thiên tai hoặc bị mã độc Ransomware tấn công.',
      useCases: [
        {
          title: 'Phòng chống mã độc tống tiền (Immutable Backup)',
          desc: 'Lưu trữ bản sao lưu ở chế độ bất biến (chỉ đọc), ngăn chặn hoàn toàn hacker hoặc mã độc xóa hay mã hóa bản sao lưu.',
          targetDept: 'Bộ phận Quản trị hệ thống'
        },
        {
          title: 'Phục hồi sau thảm họa đa miền (Geo-Redundant DR)',
          desc: 'Nhân bản dữ liệu theo thời gian thực giữa các Data Center Bắc - Trung - Nam, kích hoạt chạy dự phòng dưới 15 phút.',
          targetDept: 'Khối Công nghệ & Quản trị rủi ro'
        },
        {
          title: 'Sao lưu máy chủ VMware, Hyper-V & Database tự động',
          desc: 'Lập lịch sao lưu định kỳ cho SQL Server, Oracle, SAP HANA mà không làm giảm hiệu năng hệ thống đang chạy.',
          targetDept: 'Đội ngũ DBA & System Admin'
        }
      ],
      industries: ['Y tế & Bệnh viện', 'Tài chính - Kế toán', 'Sản xuất & Logistics', 'Giáo dục & Đào tạo'],
      visualPreview: {
        badge: 'IMMUTABLE BACKUP & DR',
        consoleTitle: 'MobiFone Backup & DR — Geo-Replication Monitor',
        statusText: 'RPO/RTO COMPLIANT',
        metrics: [
          { label: 'Thời gian khôi phục (RTO)', value: '< 15 Phút', trend: 'Instant VM Recovery' },
          { label: 'Số bản sao dự phòng', value: '3 Bản sao', trend: 'Lưu trữ 2 miền Bắc - Nam' },
          { label: 'Chuẩn mã hóa', value: 'AES-256', trend: 'Immutable Ransomware Lock' }
        ],
        modules: [
          { name: 'Primary DC (Hà Nội) → DR Site (TP.HCM)', state: 'Synced', detail: 'Đồng bộ liên tục qua đường trục Backbone' },
          { name: 'Immutable Vault (Kho lưu trữ bất biến)', state: 'Locked', detail: 'Chống xóa & chống ghi đè bởi Ransomware' },
          { name: 'Automated Recovery Drill', state: 'Ready', detail: 'Kiểm thử khôi phục máy chủ tự động định kỳ' }
        ]
      }
    },
    'mobifone-object-storage': {
      purposeSummary:
        'Dùng để lưu trữ dữ liệu phi cấu trúc quy mô lớn (tài liệu số hóa, video, hình ảnh y tế, dữ liệu Big Data, bản sao lưu dài hạn) theo chuẩn giao thức Amazon S3 kết hợp mạng phân phối nội dung CDN toàn quốc.',
      useCases: [
        {
          title: 'Kho lưu trữ hồ sơ số hóa, video & hình ảnh y tế PACS',
          desc: 'Lưu trữ từ hàng Terabyte đến hàng Petabyte dữ liệu với độ bền 99.999999999% (11 số 9) và chi phí tối ưu.',
          targetDept: 'Khối Công nghệ & Lưu trữ số'
        },
        {
          title: 'Phân phối nội dung tốc độ cao qua MobiFone CDN',
          desc: 'Tăng tốc tải ảnh, video, tài liệu tĩnh cho Website, Mobile App và cổng học tập trực tuyến trên toàn lãnh thổ Việt Nam.',
          targetDept: 'Đội ngũ Phát triển sản phẩm số'
        },
        {
          title: 'Data Lake cho phân tích Dữ liệu lớn (Big Data & AI)',
          desc: 'Tương thích 100% chuẩn S3 RESTful API, kết nối trực tiếp với các công cụ phân tích dữ liệu và huấn luyện mô hình AI.',
          targetDept: 'Trung tâm Dữ liệu & AI'
        }
      ],
      industries: ['Truyền thông & OTT', 'Y tế & Chẩn đoán hình ảnh', 'Thương mại điện tử', 'Giáo dục trực tuyến'],
      visualPreview: {
        badge: 'S3 COMPATIBLE + CDN',
        consoleTitle: 'MobiFone Object Storage S3 — Bucket & CDN Manager',
        statusText: '11-NINES DURABILITY',
        metrics: [
          { label: 'Độ bền dữ liệu', value: '99.999999999%', trend: 'Erasure Coding đa ổ đĩa' },
          { label: 'Tương thích giao thức', value: '100% S3 API', trend: 'Tích hợp SDK tiêu chuẩn' },
          { label: 'Băng thông nội mạng', value: 'Miễn phí', trend: 'Tích hợp MobiFone CDN' }
        ],
        modules: [
          { name: 'Enterprise Document & Media Bucket', state: 'Active', detail: 'Object Versioning · WORM Object Lock' },
          { name: 'Smart Lifecycle Tiering (Hot → Cold)', state: 'Automated', detail: 'Tự động tối ưu chi phí lưu trữ dài hạn' },
          { name: 'MobiFone Edge CDN Acceleration', state: 'Caching', detail: 'Phân phối nội dung độ trễ thấp 63 tỉnh thành' }
        ]
      }
    },
    'mobifone-econtract': {
      purposeSummary:
        'Dùng để số hóa 100% quy trình khởi tạo, đàm phán, phê duyệt và ký kết hợp đồng điện tử giữa doanh nghiệp với khách hàng, đối tác và người lao động, được chứng thực dấu thời gian bởi trục CeCA Bộ Công Thương.',
      useCases: [
        {
          title: 'Ký kết hợp đồng thương mại B2B & Hợp đồng đại lý từ xa',
          desc: 'Rút ngắn thời gian trình ký từ 5-7 ngày xuống còn vài phút, ký mọi lúc mọi nơi mà không cần in ấn hay chuyển phát nhanh.',
          targetDept: 'Khối Kinh doanh & Mua sắm'
        },
        {
          title: 'Ký hợp đồng lao động điện tử hàng loạt',
          desc: 'Tự động trộn dữ liệu nhân sự và ký hàng nghìn hợp đồng lao động, phụ lục hợp đồng cùng lúc qua HSM/Smart CA.',
          targetDept: 'Phòng Nhân sự (HR)'
        },
        {
          title: 'Chứng thực hợp đồng tích xanh CeCA Bộ Công Thương',
          desc: 'Đảm bảo giá trị pháp lý cao nhất theo Luật Giao dịch điện tử 2023, chống chối bỏ và chống chỉnh sửa sau khi ký.',
          targetDept: 'Ban Pháp chế & Ban Giám đốc'
        }
      ],
      industries: ['Bất động sản & Xây dựng', 'Tài chính - Bảo hiểm', 'Chuỗi Bán lẻ & Phân phối', 'Dịch vụ & Nhân sự'],
      visualPreview: {
        badge: 'CeCA BỘ CÔNG THƯƠNG CẤP PHÉP',
        consoleTitle: 'MobiFone e-Contract — Trục Chứng Thực Hợp Đồng Số',
        statusText: 'LEGAL TIMESTAMP VERIFIED',
        metrics: [
          { label: 'Thời gian hoàn tất ký', value: '< 3 Phút', trend: 'Giảm 90% thời gian chờ' },
          { label: 'Tiết kiệm chi phí', value: '85%', trend: 'So với in ấn & chuyển phát' },
          { label: 'Tốc độ ký lô HSM', value: '5.000 VB/phút', trend: 'Ký tự động hàng loạt' }
        ],
        modules: [
          { name: 'Luồng trình ký đa cấp (Review → Sign)', state: 'Completed', detail: 'Pháp chế duyệt · Giám đốc ký số Smart CA' },
          { name: 'Trục chứng thực Quốc gia (Tích xanh CeCA)', state: 'Verified', detail: 'Gắn dấu thời gian Timestamp Bộ Công Thương' },
          { name: 'Lưu trữ mã hóa & Định danh eKYC', state: 'Secured', detail: 'Lưu trữ tối thiểu 10 năm trên MobiFone Cloud' }
        ]
      }
    },
    'mobifone-einvoice': {
      purposeSummary:
        'Dùng để khởi tạo, ký số, phát hành, lưu trữ và truyền nhận dữ liệu Hóa đơn điện tử có mã hoặc không mã trực tiếp với Tổng cục Thuế theo đúng Nghị định 123/2020/NĐ-CP và Thông tư 78/2021/TT-BTC.',
      useCases: [
        {
          title: 'Phát hành hóa đơn điện tử kết nối trực tiếp Tổng cục Thuế',
          desc: 'Tự động cấp mã của cơ quan thuế ngay lập tức và gửi hóa đơn cho khách hàng qua Email, SMS hoặc tra cứu Portal.',
          targetDept: 'Phòng Tài chính - Kế toán'
        },
        {
          title: 'Hóa đơn điện tử khởi tạo từ máy tính tiền (POS)',
          desc: 'Đáp ứng quy định xuất hóa đơn tức thì tại quầy cho chuỗi bán lẻ, siêu thị, nhà hàng, dược phẩm và trạm xăng dầu.',
          targetDept: 'Khối Vận hành Chuỗi cửa hàng'
        },
        {
          title: 'Tích hợp 2 chiều với phần mềm Kế toán & ERP',
          desc: 'Đồng bộ tự động dữ liệu đơn hàng từ SAP, Oracle, MISA, FAST, Bravo sang xuất hóa đơn hàng loạt mà không cần nhập lại.',
          targetDept: 'Khối CNTT & Kế toán trưởng'
        }
      ],
      industries: ['Bán lẻ & Siêu thị', 'Nhà hàng & Khách sạn', 'Xăng dầu & Năng lượng', 'Doanh nghiệp SME & Tập đoàn'],
      visualPreview: {
        badge: 'CHUẨN THÔNG TƯ 78 / NGHỊ ĐỊNH 123',
        consoleTitle: 'MobiFone e-Invoice — Cổng Truyền Nhận Tổng Cục Thuế',
        statusText: 'TAX GATEWAY ONLINE 24/7',
        metrics: [
          { label: 'Hiệu năng phát hành', value: '10.000 HĐ/phút', trend: 'Ký số tốc độ cao HSM' },
          { label: 'Kết nối Tổng cục Thuế', value: 'Trực tiếp 24/7', trend: 'Tổ chức truyền nhận chuẩn' },
          { label: 'Thời hạn lưu trữ', value: '10 Năm', trend: 'Miễn phí trên MobiFone Cloud' }
        ],
        modules: [
          { name: 'Phát hành & Cấp mã Cơ quan Thuế tự động', state: 'Active', detail: 'Chuẩn XML Tổng cục Thuế · Ký số HSM/SmartCA' },
          { name: 'Module Hóa đơn Máy tính tiền (POS)', state: 'Ready', detail: 'Kết nối chuỗi cửa hàng, siêu thị thời gian thực' },
          { name: 'Cổng đồng bộ ERP / Kế toán (MISA, SAP, FAST)', state: 'Synced', detail: 'Tự động đối soát doanh thu & tờ khai thuế' }
        ]
      }
    },
    'mobifone-smart-ca': {
      purposeSummary:
        'Dùng để ký số từ xa (Remote Signing) ngay trên điện thoại di động hoặc máy tính bảng thông qua xác thực FaceID/Vân tay mà không cần mang theo hay cắm thiết bị phần cứng USB Token.',
      useCases: [
        {
          title: 'Lãnh đạo phê duyệt & ký số từ xa mọi lúc mọi nơi',
          desc: 'Giám đốc đi công tác vẫn có thể ký hợp đồng, chứng từ ngân hàng, tờ khai thuế ngay trên Smartphone trong 5 giây.',
          targetDept: 'Ban Giám đốc & Lãnh đạo'
        },
        {
          title: 'Kê khai Thuế, Bảo hiểm xã hội, Hải quan & Dịch vụ công',
          desc: 'Tương thích hoàn toàn với Cổng Dịch vụ công Quốc gia, Thuế điện tử, Hải quan điện tử và các phần mềm hóa đơn số.',
          targetDept: 'Phòng Kế toán & Hành chính'
        },
        {
          title: 'Tích hợp ký số vào ứng dụng Ngân hàng, Chứng khoán & Bệnh án điện tử',
          desc: 'Cung cấp API cho phép khách hàng hoặc bác sĩ ký xác nhận giao dịch, hồ sơ bệnh án điện tử chuẩn pháp lý eIDAS.',
          targetDept: 'Khối Ngân hàng số & Y tế số'
        }
      ],
      industries: ['Mọi loại hình Doanh nghiệp', 'Ngân hàng & Chứng khoán', 'Bệnh viện (Bệnh án điện tử)', 'Cá nhân & Hộ kinh doanh'],
      visualPreview: {
        badge: 'CHUẨN CHÂU ÂU eIDAS · FIPS 140-2 L3',
        consoleTitle: 'MobiFone Smart CA — Remote Digital Signing Engine',
        statusText: 'HSM KEY VAULT SECURED',
        metrics: [
          { label: 'Thiết bị phần cứng', value: 'Không cần USB', trend: '100% Ký trên Smartphone' },
          { label: 'Bảo mật khóa HSM', value: 'FIPS 140-2 L3', trend: 'Chuẩn Châu Âu eIDAS' },
          { label: 'Xác thực người ký', value: 'FaceID / 2FA', trend: 'Chống chiếm quyền tuyệt đối' }
        ],
        modules: [
          { name: 'Cloud HSM Key Management', state: 'Protected', detail: 'Khóa bí mật lưu trong HSM đạt chuẩn EAL4+' },
          { name: 'Mobile App Authenticator (iOS / Android)', state: 'Verified', detail: 'Xác thực sinh trắc học vân tay / khuôn mặt' },
          { name: 'Cổng tích hợp Thuế, BHXH, Hải quan, e-Contract', state: 'Ready', detail: 'Đáp ứng Nghị định 130/2018/NĐ-CP & TT 16' }
        ]
      }
    },
    'mobifone-voice-brandname': {
      purposeSummary:
        'Dùng để hiển thị tên thương hiệu của doanh nghiệp (Brandname) ngay trên màn hình điện thoại của khách hàng khi gọi đến, xóa bỏ tâm lý e ngại số lạ và nâng tỷ lệ bắt máy lên tới 85% - 92%.',
      useCases: [
        {
          title: 'Tăng tỷ lệ bắt máy cho Telesales & Tư vấn dịch vụ',
          desc: 'Khách hàng nhìn thấy ngay tên thương hiệu uy tín trên màn hình cuộc gọi đến, giúp tăng hiệu suất tiếp cận khách hàng gấp 3 lần.',
          targetDept: 'Khối Kinh doanh & Telesales'
        },
        {
          title: 'Chăm sóc khách hàng, xác nhận đơn hàng & nhắc lịch hẹn',
          desc: 'Tạo dựng niềm tin tuyệt đối khi gọi thông báo giao hàng, nhắc lịch khám bệnh, nhắc hạn thanh toán tín dụng.',
          targetDept: 'Trung tâm Chăm sóc khách hàng'
        },
        {
          title: 'Tuân thủ Nghị định chống cuộc gọi rác của Nhà nước',
          desc: 'Hỗ trợ trọn gói thủ tục cấp Giấy chứng nhận tên định danh quốc gia từ Cục An toàn thông tin.',
          targetDept: 'Khối Marketing & Pháp chế'
        }
      ],
      industries: ['Ngân hàng & Tài chính', 'Bất động sản', 'Giáo dục & Tuyển sinh', 'Bệnh viện & Thẩm mỹ viện'],
      visualPreview: {
        badge: 'ĐỊNH DANH CUỘC GỌI THƯƠNG HIỆU',
        consoleTitle: 'MobiFone Voice Brandname — SIP Trunking & Caller ID',
        statusText: 'BRANDNAME ACTIVE ON CORE NET',
        metrics: [
          { label: 'Tỷ lệ khách bắt máy', value: '85% - 92%', trend: 'Tăng gấp 3 lần số thường' },
          { label: 'Độ trễ hiển thị', value: '0 ms', trend: 'Hiển thị ngay khi đổ chuông' },
          { label: 'Độ dài thương hiệu', value: 'Tối đa 11 ký tự', trend: 'Chuẩn Cục ATTT cấp phép' }
        ],
        modules: [
          { name: 'Core Network Brandname Injection', state: 'Active', detail: 'Hiển thị tên thương hiệu trực tiếp từ mạng lõi' },
          { name: 'SIP Trunking / Cloud PBX Connector', state: 'Connected', detail: 'Tích hợp sẵn với MobiFone 3C & tổng đài IP' },
          { name: 'Real-time Call Analytics Dashboard', state: 'Monitoring', detail: 'Thống kê tỷ lệ bắt máy & lưu lượng theo chiến dịch' }
        ]
      }
    },
    'mobifone-ai-voice': {
      purposeSummary:
        language === 'en'
          ? `Used to automate tens of thousands of simultaneous outbound and inbound calls using natural 3-region Vietnamese voice AI virtual assistants, saving up to ${FACTS.callCenterStaffSaving.valueEn} in call center staffing.`
          : `Dùng để tự động hóa hàng chục nghìn cuộc gọi ra (Outbound) và gọi vào (Inbound) cùng lúc bằng trợ lý ảo AI giọng nói tiếng Việt tự nhiên 3 miền, giúp doanh nghiệp tiết kiệm tới ${FACTS.callCenterStaffSaving.valueVi} nhân sự trực tổng đài.`,
      useCases: [
        {
          title: 'Chiến dịch gọi tự động nhắc lịch, thu hồi nợ & khảo sát (Outbound)',
          desc: 'Thực hiện đồng thời 10.000+ cuộc gọi thông báo cước, xác nhận đơn hàng, nhắc lịch tái khám với ngữ điệu tự nhiên như người thật.',
          targetDept: 'Khối Vận hành & Tài chính'
        },
        {
          title: 'Trực tổng đài giải đáp tự động 24/7 (Inbound)',
          desc: 'Tiếp nhận cuộc gọi của khách hàng bất kể ngày đêm, tự động hiểu ý định (Intent) và trả lời chính xác hoặc chuyển tiếp cho nhân viên.',
          targetDept: 'Trung tâm CSKH (Call Center)'
        },
        {
          title: 'Thiết kế kịch bản hội thoại No-Code nhanh chóng',
          desc: 'Bộ phận nghiệp vụ dễ dàng kéo thả sơ đồ hội thoại và kết nối API với CRM để cá nhân hóa từng câu chào khách hàng.',
          targetDept: 'Khối Chăm sóc khách hàng & Marketing'
        }
      ],
      industries: ['Tài chính - Ngân hàng', 'Thương mại điện tử & Logistics', 'Y tế & Bảo hiểm', 'Viễn thông & Điện lực'],
      visualPreview: {
        badge: 'CONVERSATIONAL AI VOICEBOT',
        consoleTitle: 'MobiFone AI Voicebot — NLP & Dialog Flow Studio',
        statusText: '10,000+ CONCURRENT CALLS',
        metrics: [
          {
            label: 'Độ chính xác nhận diện',
            value: language === 'en' ? FACTS.sttAccuracy.valueEn : FACTS.sttAccuracy.valueVi,
            trend: 'Tiếng Việt 3 miền Bắc-Trung-Nam'
          },
          {
            label: 'Độ trễ phản hồi thoại',
            value: language === 'en' ? FACTS.voicebotLatency.valueEn : FACTS.voicebotLatency.valueVi,
            trend: 'Tương tác 2 chiều tự nhiên'
          },
          {
            label: 'Tối ưu chi phí nhân sự',
            value: language === 'en' ? `Save ${FACTS.callCenterStaffSaving.valueEn}` : `Tiết kiệm ${FACTS.callCenterStaffSaving.valueVi}`,
            trend: 'Tự động hóa trực 24/7'
          }
        ],
        modules: [
          { name: 'Vietnamese NLP & Intent Recognition', state: 'Active', detail: 'Hiểu ngữ cảnh, từ lóng và cảm xúc khách hàng' },
          { name: 'Multi-Region Neural TTS Engine', state: 'Streaming', detail: 'Giọng đọc AI Hà Nội, Huế, Sài Gòn tự nhiên' },
          { name: 'Smart Human Agent Handover', state: 'Ready', detail: 'Chuyển mượt cuộc gọi sang điện thoại viên khi cần' }
        ]
      }
    },
    'mobifone-3c': {
      purposeSummary:
        'Dùng để xây dựng hệ thống tổng đài chăm sóc khách hàng đa kênh (Thoại di động/SIP, Hotline 1800/1900, Zalo OA, Facebook, Livechat) trên đám mây, cho phép nhân viên nghe gọi ngay trên Smartphone và tích hợp sẵn màn hình CRM.',
      useCases: [
        {
          title: 'Tổng đài di động không cần đầu tư phần cứng (Cloud PBX)',
          desc: 'Kích hoạt hệ thống tổng đài trong 2 giờ, nhân viên sales và CSKH nghe gọi trực tiếp bằng sóng di động MobiFone hoặc ứng dụng App/Web.',
          targetDept: 'Đội ngũ Sales & CSKH'
        },
        {
          title: 'Hợp nhất đa kênh Omnichannel & Pop-up hồ sơ khách hàng',
          desc: 'Hiển thị toàn bộ lịch sử mua hàng, ghi chú và phiếu yêu cầu (Ticket) của khách ngay khi điện thoại đổ chuông.',
          targetDept: 'Trung tâm Dịch vụ khách hàng'
        },
        {
          title: 'Giám sát chất lượng tổng đài viên bằng AI',
          desc: 'Ghi âm 100% cuộc gọi, hỗ trợ quản lý nghe xen, nhắc thầm và tự động bóc băng chấm điểm thái độ phục vụ.',
          targetDept: 'Quản lý Call Center & QA'
        }
      ],
      industries: ['Bán lẻ & Chuỗi cửa hàng', 'Bất động sản & Du lịch', 'Logistics & Giao nhận', 'Giáo dục & Y tế'],
      visualPreview: {
        badge: 'OMNICHANNEL CLOUD CONTACT CENTER',
        consoleTitle: 'MobiFone 3C — Omnichannel Agent & CRM Workspace',
        statusText: 'ALL CHANNELS CONNECTED',
        metrics: [
          { label: 'Thời gian kích hoạt', value: '2 Giờ', trend: '0đ chi phí phần cứng tổng đài' },
          { label: 'Kênh hợp nhất', value: '5+ Kênh', trend: 'Voice, Zalo, FB, Webchat, Email' },
          { label: 'Độ ổn định thoại', value: '99.95%', trend: 'Chạy trên sóng di động MobiFone' }
        ],
        modules: [
          { name: 'Smart ACD Call Routing', state: 'Active', detail: 'Định tuyến cuộc gọi tới đúng nhân viên phụ trách' },
          { name: '360° Customer CRM Pop-up', state: 'Synced', detail: 'Tự động mở hồ sơ khách hàng khi có cuộc gọi đến' },
          { name: 'Real-time Supervisor & Call Recording', state: 'Recording', detail: 'Giám sát trực tiếp, nghe xen & lưu trữ ghi âm' }
        ]
      }
    },
    'mobifone-tts-api': {
      purposeSummary:
        'Dùng để cung cấp API chuyển đổi văn bản thành giọng nói truyền cảm (Text-to-Speech) và chuyển đổi file ghi âm cuộc họp, tổng đài thành văn bản (Speech-to-Text) với khả năng phân tách từng người phát biểu.',
      useCases: [
        {
          title: 'Bóc băng ghi âm cuộc họp, hội nghị & phiên tòa tự động (STT)',
          desc: 'Chuyển đổi 1 giờ ghi âm cuộc họp thành văn bản biên bản chỉ trong 90 giây, tự động tách riêng từng người phát biểu.',
          targetDept: 'Văn phòng UBND, Tòa án & Tập đoàn'
        },
        {
          title: 'Thuyết minh tự động cho Báo điện tử, Sách nói & Truyền thanh (TTS)',
          desc: 'Cung cấp hơn 15 giọng đọc AI Nam/Nữ 3 miền truyền cảm để tự động hóa phát thanh thông báo và đọc tin tức.',
          targetDept: 'Tòa soạn báo, Đài truyền thanh & Nội dung số'
        },
        {
          title: 'Triển khai đóng gói On-Premise trong mạng nội bộ bảo mật',
          desc: 'Hỗ trợ cài đặt hoàn toàn trên máy chủ nội bộ (Air-Gapped) cho các cơ quan nhà nước, quốc phòng yêu cầu bảo mật tuyệt đối.',
          targetDept: 'Khối Cơ quan Nhà nước & CNTT'
        }
      ],
      industries: ['Cơ quan Nhà nước & Hành chính', 'Báo chí & Xuất bản', 'Ngân hàng & Tổng đài', 'Phát triển Phần mềm'],
      visualPreview: {
        badge: 'SPEECH-TO-TEXT & TEXT-TO-SPEECH API',
        consoleTitle: 'MobiFone Speech Platform — Neural Audio Processing',
        statusText: 'GPU INFERENCE READY',
        metrics: [
          { label: 'Tốc độ bóc băng', value: '90 Giây / 1 Giờ', trend: 'Phân tách người nói tự động' },
          { label: 'Kho giọng đọc AI', value: '15+ Giọng', trend: 'Nam/Nữ Bắc - Trung - Nam' },
          { label: 'Mô hình triển khai', value: 'Cloud / On-Prem', trend: 'Hỗ trợ mạng nội bộ Air-Gapped' }
        ],
        modules: [
          { name: 'Automatic Speech Recognition (STT + Diarization)', state: 'Active', detail: 'Bóc băng họp & nhận diện từ vựng chuyên ngành' },
          { name: 'Neural Text-to-Speech Streaming API', state: 'Online', detail: 'Tổng hợp âm thanh WAV/MP3 thời gian thực' },
          { name: 'On-Premise Docker / GPU Engine', state: 'Supported', detail: 'Đóng gói độc lập trong trung tâm dữ liệu khách hàng' }
        ]
      }
    },
    'mobifone-ekyc-ocr': {
      purposeSummary:
        'Dùng để định danh khách hàng điện tử từ xa (eKYC) trong 3 giây bằng trí tuệ nhân tạo: tự động đọc thông tin CCCD gắn chip/Hộ chiếu (AI OCR), kết hợp nhận diện khuôn mặt người thật (3D Liveness Detection) chống giả mạo.',
      useCases: [
        {
          title: 'Mở tài khoản trực tuyến (Onboarding) cho Ngân hàng, Chứng khoán, Ví điện tử',
          desc: 'Khách hàng tự định danh trên ứng dụng di động trong dưới 2 giây mà không cần ra quầy giao dịch, đạt chuẩn bảo mật sinh trắc học quốc tế.',
          targetDept: 'Khối Ngân hàng số & Fintech'
        },
        {
          title: 'Đối soát dữ liệu chip NFC trên CCCD gắn chip',
          desc: 'Đọc trực tiếp thông tin lưu trong chip NFC của Căn cước công dân để xác thực tính toàn vẹn và chống giấy tờ giả 100%.',
          targetDept: 'Bộ phận Quản trị rủi ro & Tuân thủ'
        },
        {
          title: 'Số hóa hồ sơ hành chính, hóa đơn, hợp đồng bằng AI OCR',
          desc: 'Tự động bóc tách trường thông tin từ giấy đăng ký kinh doanh, giấy phép lái xe, biểu mẫu hành chính với độ chính xác trên 99.2%.',
          targetDept: 'Khối Vận hành & Chuyển đổi số'
        }
      ],
      industries: ['Ngân hàng & Tài chính', 'Chứng khoán & Bảo hiểm', 'Viễn thông', 'Dịch vụ công & Hành chính'],
      visualPreview: {
        badge: 'ISO/IEC 30107-3 BIOMETRICS · NFC CHIP',
        consoleTitle: 'MobiFone eKYC & AI OCR — Computer Vision Engine',
        statusText: 'PAD LEVEL 2 ANTI-SPOOFING',
        metrics: [
          { label: 'Thời gian định danh', value: '< 1.8 Giây', trend: 'Toàn trình OCR + Face Match' },
          { label: 'Độ chính xác OCR', value: '99.6%', trend: 'CCCD, Hộ chiếu, ĐKKD' },
          { label: 'Chống giả mạo 3D', value: 'ISO 30107-3', trend: 'Chặn ảnh in, video, mặt nạ' }
        ],
        modules: [
          { name: 'AI Document OCR & Forgery Detection', state: 'Verified', detail: 'Phát hiện giấy tờ cắt góc, chỉnh sửa, chụp màn hình' },
          { name: '3D Face Matching & Liveness Detection', state: 'Active', detail: 'Xác thực thực thể sống đạt chuẩn quốc tế PAD L2' },
          { name: 'NFC Chip Reader SDK (iOS / Android / Web)', state: 'Ready', detail: 'Đọc và xác thực chữ ký số trong chip CCCD' }
        ]
      }
    },
    'mobifone-cyber-soc': {
      purposeSummary:
        'Dùng để giám sát, phát hiện sớm và ứng cứu sự cố an toàn thông tin 24/7/365 cho toàn bộ hệ thống CNTT của tổ chức, kết hợp nền tảng SIEM/SOAR tự động cô lập mã độc với đội ngũ chuyên gia an ninh mạng MobiFone.',
      useCases: [
        {
          title: 'Giám sát an ninh mạng 24/7 và chống tấn công có chủ đích (APT)',
          desc: 'Thu thập và phân tích nhật ký (Log) từ máy chủ, tường lửa, ứng dụng để phát hiện hành vi xâm nhập chỉ trong dưới 5 phút.',
          targetDept: 'Khối An toàn thông tin & CNTT'
        },
        {
          title: 'Tuân thủ Nghị định 85/2016/NĐ-CP & Kết nối NCSC Quốc gia',
          desc: 'Đáp ứng đầy đủ tiêu chuẩn an toàn thông tin Cấp độ 3, Cấp độ 4 và tích hợp chia sẻ dữ liệu giám sát với Cục An toàn thông tin.',
          targetDept: 'Sở TT&TT, Bộ ngành & Tập đoàn'
        },
        {
          title: 'Tự động cô lập sự cố (SOAR) & Kiểm thử xâm nhập (Pentest)',
          desc: 'Kịch bản tự động cô lập máy trạm bị nhiễm mã độc trong 60 giây kèm dịch vụ rà quét lỗ hổng định kỳ cho Website/App.',
          targetDept: 'Ban Quản trị rủi ro & Vận hành hệ thống'
        }
      ],
      industries: ['Cơ quan Nhà nước & Chính phủ số', 'Ngân hàng & Tài chính', 'Năng lượng & Hạ tầng trọng yếu', 'Tập đoàn lớn'],
      visualPreview: {
        badge: '24/7 SIEM + SOAR · CẤP ĐỘ 4 ATTT',
        consoleTitle: 'MobiFone SOC 24/7 — Threat Intelligence & SIEM Center',
        statusText: 'DEFENSE SHIELD LEVEL 4',
        metrics: [
          { label: 'Phát hiện mối đe dọa (MTTD)', value: '< 5 Phút', trend: 'AI Log Correlation 24/7' },
          { label: 'Cô lập sự cố (MTTR)', value: '< 15 Phút', trend: 'Tự động hóa phản ứng SOAR' },
          { label: 'Kết nối giám sát', value: 'Chuẩn NCSC', trend: 'Cục An toàn thông tin' }
        ],
        modules: [
          { name: 'Next-Gen SIEM Log Correlation', state: 'Monitoring', detail: 'Phân tích hàng trăm nghìn sự kiện bảo mật / giây' },
          { name: 'SOAR Automated Incident Response', state: 'Armed', detail: 'Tự động khóa IP tấn công & cô lập máy trạm nhiễm độc' },
          { name: 'Red Team Pentest & Threat Hunting', state: 'Active', detail: 'Rà quét lỗ hổng định kỳ bởi chuyên gia CISSP/CEH' }
        ]
      }
    },
    'mobifone-anti-ddos': {
      purposeSummary:
        'Dùng để lọc sạch các đợt tấn công từ chối dịch vụ phân tán (DDoS) băng thông lớn ngay tại cổng mạng lõi (Backbone Scrubbing Center) của MobiFone trước khi lưu lượng độc hại kịp làm nghẽn đường truyền của doanh nghiệp.',
      useCases: [
        {
          title: 'Bảo vệ Cổng thanh toán, Ngân hàng số & Sàn giao dịch không gián đoạn',
          desc: 'Ngăn chặn các cuộc tấn công ngập lụt băng thông hàng trăm Gbps nhắm vào hệ thống giao dịch trực tuyến trọng yếu.',
          targetDept: 'Khối Hạ tầng mạng & Ngân hàng số'
        },
        {
          title: 'Chống tấn công DDoS đa lớp (Layer 3, Layer 4 & Layer 7)',
          desc: 'Lọc tự động cả tấn công làm nghẽn băng thông (SYN/UDP Flood) lẫn tấn công giả lập truy cập ứng dụng (HTTP/HTTPS/DNS Flood).',
          targetDept: 'Đội ngũ Quản trị Mạng & Bảo mật'
        },
        {
          title: 'Kích hoạt tức thì không cần lắp đặt phần cứng tại chỗ',
          desc: 'Bảo vệ trực tiếp trên đường truyền Internet/Data Center với thời gian tự động kích hoạt chế độ lọc dưới 3 giây.',
          targetDept: 'Ban Công nghệ thông tin'
        }
      ],
      industries: ['Ngân hàng & Fintech', 'Thương mại điện tử', 'Cổng Dịch vụ công', 'Game, Truyền thông & Giải trí'],
      visualPreview: {
        badge: '500+ GBPS CORE BACKBONE SCRUBBING',
        consoleTitle: 'MobiFone Anti-DDoS CleanPipe — Traffic Scrubbing Center',
        statusText: 'CLEANPIPE MITIGATION ACTIVE',
        metrics: [
          { label: 'Năng lực lọc tấn công', value: '500+ Gbps', trend: 'Ngay tại mạng lõi MobiFone' },
          { label: 'Thời gian kích hoạt', value: '< 3 Giây', trend: 'Behavioral AI Detection' },
          { label: 'Độ trễ tăng thêm', value: '< 1 ms', trend: 'Không ảnh hưởng người dùng thật' }
        ],
        modules: [
          { name: 'Volumetric L3/L4 Traffic Scrubbing', state: 'Filtering', detail: 'Loại bỏ SYN/UDP/ICMP Flood tại biên mạng lõi' },
          { name: 'Application L7 Behavioral AI Shield', state: 'Active', detail: 'Phân biệt chính xác người dùng thật và mạng Botnet' },
          { name: 'CleanPipe Direct Delivery', state: 'Clean 100%', detail: 'Chỉ chuyển lưu lượng hợp lệ về máy chủ doanh nghiệp' }
        ]
      }
    },
    'mobifone-waf': {
      purposeSummary:
        'Dùng để bảo vệ Website, Cổng thông tin điện tử và hệ thống API (Mobile App/Web) khỏi các cuộc tấn công khai thác lỗ hổng ứng dụng (SQL Injection, XSS, RCE), đánh cắp dữ liệu và bot cào dữ liệu trái phép.',
      useCases: [
        {
          title: 'Chống tấn công khai thác lỗ hổng OWASP Top 10 & Zero-day',
          desc: 'Ngăn chặn tin tặc chèn mã độc, thay đổi giao diện (Deface) hoặc đánh cắp cơ sở dữ liệu khách hàng qua lỗ hổng web.',
          targetDept: 'Đội ngũ Phát triển Web/App & Bảo mật'
        },
        {
          title: 'Bảo vệ cổng giao tiếp API (REST / GraphQL) cho Mobile App',
          desc: 'Chống tấn công vét cạn mật khẩu (Brute-force), kiểm soát tần suất gọi API (Rate Limiting) và chặn Bot tự động.',
          targetDept: 'Khối Công nghệ & Sản phẩm số'
        },
        {
          title: 'Vá lỗi ảo tức thì (Virtual Patching) & Tăng tốc CDN',
          desc: 'Bảo vệ ứng dụng ngay lập tức ở tầng tường lửa khi có lỗ hổng mới mà chưa cần dừng hệ thống để sửa mã nguồn.',
          targetDept: 'Bộ phận DevSecOps & Vận hành'
        }
      ],
      industries: ['Thương mại điện tử', 'Tài chính - Ngân hàng (PCI-DSS)', 'Cổng thông tin Cơ quan Nhà nước', 'Doanh nghiệp SaaS'],
      visualPreview: {
        badge: 'OWASP TOP 10 & API SECURITY',
        consoleTitle: 'MobiFone Cloud WAF — Web & API Protection Gateway',
        statusText: 'VIRTUAL PATCHING ENABLED',
        metrics: [
          { label: 'Chuẩn bảo vệ Web/API', value: 'OWASP Top 10', trend: 'Chặn SQLi, XSS, CSRF, RCE' },
          { label: 'Triển khai qua DNS', value: '5 Phút', trend: 'Không cần cài đặt phần cứng' },
          { label: 'Chứng chỉ bảo mật', value: 'PCI-DSS', trend: 'Auto-renew SSL & HTTP/3' }
        ],
        modules: [
          { name: 'OWASP Top 10 & Zero-Day Virtual Patch', state: 'Enforced', detail: 'Cập nhật tập luật tự động từ MobiFone Threat Lab' },
          { name: 'API Security & Anti-Bot Engine', state: 'Active', detail: 'Bảo vệ REST/GraphQL API & chống cào dữ liệu' },
          { name: 'Integrated Edge CDN & SSL Manager', state: 'Accelerated', detail: 'Tăng tốc tải trang & mã hóa TLS 1.3 toàn trình' }
        ]
      }
    },
    'mobifone-edr': {
      purposeSummary:
        'Dùng để bảo vệ toàn bộ máy tính nhân viên (Laptop/PC) và máy chủ (Windows/Linux Server) trước mã độc tống tiền Ransomware, tấn công không tập tin (Fileless Malware) và tự động cô lập thiết bị nhiễm độc khỏi mạng nội bộ.',
      useCases: [
        {
          title: 'Phát hiện sớm & Khôi phục tức thì khi bị Ransomware tấn công',
          desc: 'Nhận diện hành vi mã hóa file bất thường bằng AI, tự động chặn tiến trình độc hại và khôi phục (Rollback) nguyên trạng file dữ liệu.',
          targetDept: 'Bộ phận Quản trị CNTT & Hỗ trợ người dùng'
        },
        {
          title: 'Tự động cô lập máy trạm nhiễm độc chống lây lan ngang',
          desc: 'Ngắt kết nối mạng của máy tính bị xâm nhập trong dưới 3 giây để bảo vệ các máy chủ và máy tính khác trong cùng mạng LAN.',
          targetDept: 'Khối An toàn thông tin'
        },
        {
          title: 'Quản lý tập trung hàng nghìn thiết bị & Kiểm soát USB/DLP',
          desc: 'Kiểm soát việc cắm USB/ổ cứng rời trái phép, theo dõi toàn bộ máy trạm làm việc từ xa trên một bảng điều khiển đám mây duy nhất.',
          targetDept: 'Ban Giám đốc CNTT (CIO / CISO)'
        }
      ],
      industries: ['Ngân hàng & Bảo hiểm', 'Tập đoàn nhiều chi nhánh', 'Sản xuất & Khu công nghiệp', 'Cơ quan Hành chính'],
      visualPreview: {
        badge: 'AI ENDPOINT DETECTION & RESPONSE',
        consoleTitle: 'MobiFone Endpoint Security (EDR) — Fleet Protection',
        statusText: 'RANSOMWARE ROLLBACK ARMED',
        metrics: [
          { label: 'Tiêu thụ tài nguyên', value: '< 1.5% CPU', trend: 'Agent siêu nhẹ < 80MB RAM' },
          { label: 'Cô lập máy nhiễm độc', value: '< 3 Giây', trend: 'Chống lây lan mạng LAN' },
          { label: 'Kiểm định quốc tế', value: 'MITRE ATT&CK', trend: 'Đồng bộ MobiFone SOC 24/7' }
        ],
        modules: [
          { name: 'Behavioral AI & Fileless Malware Shield', state: 'Active', detail: 'Phát hiện mã độc mới không cần mẫu chữ ký cũ' },
          { name: 'Automated Ransomware Rollback', state: 'Protected', detail: 'Tự động khôi phục tệp tin bị mã độc can thiệp' },
          { name: 'USB Peripheral & Endpoint Isolation Control', state: 'Managed', detail: 'Kiểm soát ngoại vi & cô lập thiết bị từ xa 1-Click' }
        ]
      }
    }
  };

  const fallbackMeta = metaByProductId['mobifone-smart-cloud'];
  const selected = metaByProductId[product.id] || fallbackMeta;

  const localizedPricingUnit = language === 'en' ? translateTextValue(product.pricingUnit) : product.pricingUnit;

  // Build 3 realistic pricing tiers based on the product's startingPrice and features
  const pricingTiers: ProductExtendedMeta['pricingTiers'] = [
    {
      name: 'Gói Tiêu chuẩn (Standard)',
      subtitle: 'Phù hợp cho doanh nghiệp vừa và nhỏ (SME) hoặc khởi tạo nhanh',
      price: formatPrice(basePriceNum),
      unit: localizedPricingUnit,
      highlights: [
        product.features[0] || 'Triển khai nhanh trên hạ tầng MobiFone Cloud',
        product.features[1] || 'Giao diện quản trị Self-Service trực quan',
        language === 'en'
          ? `Operational SLA commitment ${product.sla}`
          : `Cam kết chất lượng vận hành SLA ${product.sla}`,
        'Hỗ trợ kỹ thuật tiêu chuẩn 24/7 qua Hotline & Ticket'
      ]
    },
    {
      name: 'Gói Chuyên nghiệp (Professional)',
      subtitle: 'Tối ưu cho doanh nghiệp đang tăng trưởng cần hiệu năng & mở rộng cao',
      price: formatPrice(Math.round(basePriceNum * 2.4)),
      unit: localizedPricingUnit,
      isRecommended: true,
      highlights: [
        'Bao gồm toàn bộ tính năng Gói Tiêu chuẩn (nhân 3 định mức tài nguyên)',
        product.features[2] || 'Tích hợp bảo mật nâng cao và sao lưu tự động',
        product.features[3] || 'Cung cấp đầy đủ RESTful API / Webhook tích hợp ERP & CRM',
        'Kỹ sư giải pháp MobiFone hỗ trợ cấu hình và tối ưu định kỳ'
      ]
    },
    {
      name: 'Gói Doanh nghiệp lớn (Enterprise VIP)',
      subtitle: 'Thiết kế riêng cho Tập đoàn, Ngân hàng, Cơ quan Nhà nước (B2G)',
      price: language === 'en' ? 'Custom Project Quote' : 'Báo giá theo dự án',
      unit: language === 'en' ? 'Custom architecture & dedicated SLA' : 'Thiết kế kiến trúc & SLA riêng biệt',
      highlights: [
        'Bao gồm toàn bộ tính năng nâng cao & Không giới hạn mở rộng quy mô',
        product.features[4] || 'Hỗ trợ triển khai Hybrid / On-Premise hoặc kênh truyền riêng MPLS',
        language === 'en'
          ? `Full compliance with ${product.compliance.join(', ')}`
          : `Đáp ứng đầy đủ chứng chỉ ${product.compliance.join(', ')}`,
        'Chuyên gia kỹ thuật MobiFone trực chiến 1-1 & Hỗ trợ nghiệm thu hồ sơ thầu'
      ]
    }
  ];

  return {
    ...selected,
    pricingTiers
  };
};

const getCategoryIcon = (category: ProductItem['category']) => {
  switch (category) {
    case 'cloud':
      return Cloud;
    case 'office':
      return FileSignature;
    case 'ai':
      return Bot;
    case 'security':
      return Shield;
    default:
      return Server;
  }
};

const getCrossSellSynergyNote = (
  currentProduct: ProductItem,
  relatedProduct: ProductItem,
  language: 'vi' | 'en'
): string => {
  if (language === 'en') {
    switch (relatedProduct.category) {
      case 'cloud':
        return `Integrates directly with ${currentProduct.name} on MobiFone's ${FACTS.dataCenterStandardShort.valueEn} core network, keeping latency < 1ms with free internal bandwidth.`;
      case 'office':
        return `Automatically syncs data with ${currentProduct.name}, standardizing 100% of approval workflows, legal digital signing, and electronic archiving.`;
      case 'ai':
        return `Adds voice AI and computer vision capabilities to ${currentProduct.name}, automating up to 70% of customer interaction workflows.`;
      case 'security':
        return `Strengthens Level-4 defense and 24/7 monitoring for ${currentProduct.name} infrastructure, strictly complying with ${FACTS.securityCert.valueEn}.`;
      default:
        return `Deploying alongside ${currentProduct.name} reduces operational overhead and centralizes governance on a single unified platform.`;
    }
  }
  switch (relatedProduct.category) {
    case 'cloud':
      return `Tích hợp trực tiếp với ${currentProduct.name} trên cùng mạng lõi ${FACTS.dataCenterStandardShort.valueVi} MobiFone giúp giảm độ trễ xuống < 1ms và miễn phí băng thông nội mạng.`;
    case 'office':
      return `Đồng bộ dữ liệu tự động với ${currentProduct.name}, giúp chuẩn hóa 100% quy trình phê duyệt, ký số pháp lý và lưu trữ chứng từ điện tử.`;
    case 'ai':
      return `Bổ sung trí tuệ nhân tạo giọng nói và thị giác máy tính cho hệ thống ${currentProduct.name}, giúp tự động hóa tới 70% tác vụ tương tác khách hàng.`;
    case 'security':
      return `Tăng cường lá chắn bảo mật cấp độ 4 và giám sát 24/7 cho hạ tầng ${currentProduct.name}, tuân thủ nghiêm ngặt tiêu chuẩn ${FACTS.securityCert.valueVi}.`;
    default:
      return `Triển khai đồng bộ cùng ${currentProduct.name} giúp tối ưu chi phí vận hành và quản trị tập trung trên một nền tảng duy nhất.`;
  }
};

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  onBackToProducts,
  onNavigateCategory,
  onSelectProduct,
  onRequestTrial,
  onCalculatePricing,
  onNavigate
}) => {
  const { language, t } = useLanguage();
  const pageRef = useRef<HTMLDivElement>(null);
  const [activeInfoTab, setActiveInfoTab] = useState<'overview' | 'features' | 'pricing'>('overview');
  const meta = getProductExtendedMeta(product, language);
  const CategoryIcon = getCategoryIcon(product.category);

  useBatchScrollReveal(pageRef, '.rb-batch-card', [product.id]);

  // Suggest the 3 other products from the same category
  const relatedProducts = PRODUCTS_DATA.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 3);

  return (
    <div ref={pageRef} className="w-full max-w-[1280px] mx-auto px-6 md:px-8 pt-28 md:pt-32 pb-24 relative">
      
      {/* Top Breadcrumb & Back Navigation */}
      <ScrollReveal delay={0.02} distance={12}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-[#E7E7E4]">
          <div className="flex items-center flex-wrap gap-2 text-xs text-[#6B6B6B]">
            <button
              onClick={() => onNavigate('home')}
              className="hover:text-[#0055A5] transition-colors font-medium"
            >
              Trang chủ
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#6B6B6B]/60" />
            <button
              onClick={onBackToProducts}
              className="hover:text-[#0055A5] transition-colors font-medium"
            >
              Danh mục sản phẩm
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#6B6B6B]/60" />
            <button
              onClick={() => onNavigateCategory(product.category)}
              className="hover:text-[#0055A5] transition-colors font-medium text-[#0055A5]"
            >
              {product.categoryName}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#6B6B6B]/60" />
            <span className="font-semibold text-[#111111] truncate max-w-[220px]">
              {product.name}
            </span>
          </div>

          <Magnet strength={0.25}>
            <button
              onClick={onBackToProducts}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#F3F2EF] text-[#111111] border border-[#E7E7E4] text-xs font-semibold transition-all shadow-2xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#0055A5]" />
              <span>Quay lại Danh mục giải pháp</span>
            </button>
          </Magnet>
        </div>
      </ScrollReveal>

      {/* HERO PRODUCT SHOWCASE: Split Layout (Left Info & Purpose / Right Visual Console Preview) */}
      <ScrollReveal delay={0.05} distance={18}>
        <div className="bg-white/90 backdrop-blur-xl border border-[#E7E7E4] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm mb-12 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-to-br from-[#0055A5]/10 via-sky-400/10 to-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
            
            {/* Left Column: Product Identity, Purpose Overview, Quick Pricing & CTAs */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0055A5]/10 text-[#0055A5]">
                    <CategoryIcon className="w-3.5 h-3.5" />
                    <span>{product.categoryName}</span>
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#F3F2EF] text-[#111111] border border-[#E7E7E4]">
                    {t('Mã:', 'Code:')} {product.codeName}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {product.deploymentMode}
                  </span>
                  {product.isPopular && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#ED1B24]/10 text-[#ED1B24]">
                      Giải pháp chủ lực
                    </span>
                  )}
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight text-[#111111] leading-tight">
                  <SplitText text={product.name} />
                </h1>
                <p className="text-base sm:text-lg font-semibold text-[#0055A5] mt-2">
                  <ShinyText text={product.tagline} />
                </p>

                <p className="text-sm text-[#4B5563] leading-relaxed mt-4">
                  <BlurText text={product.fullDesc} />
                  {isTextUnverified(product.fullDesc) && <UnverifiedDot />}
                </p>

                {/* Highlight Box: Sản phẩm dùng để làm gì */}
                <div className="mt-5 p-4 rounded-2xl bg-[#F8FAFC] border border-sky-200/80">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0055A5] mb-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Sản phẩm này dùng để làm gì?</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#111111] leading-relaxed font-medium">
                    {meta.purposeSummary}
                    {isTextUnverified(meta.purposeSummary) && <UnverifiedDot />}
                  </p>
                </div>
              </div>

              {/* Price Summary & Action Buttons */}
              <div className="mt-6 pt-6 border-t border-[#E7E7E4]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Miễn phí dùng thử POC 7 ngày · Chi phí tham chiếu:</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl font-bold text-[#111111]">
                        {t('Từ', 'From')} {product.startingPrice}
                        {isTextUnverified(product.startingPrice) && <UnverifiedDot />}
                      </span>
                      <span className="text-xs sm:text-sm text-[#6B6B6B]">
                        {language === 'en' ? translateTextValue(product.pricingUnit) : product.pricingUnit}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F3F2EF] border border-[#E7E7E4] shrink-0">
                    <ShieldCheck className="w-4 h-4 text-[#0055A5]" />
                    <div className="text-xs">
                      <span className="text-[#6B6B6B] block text-[10px]">Cam kết vận hành</span>
                      <strong className="text-[#111111]">
                        Uptime SLA {product.sla}
                        {isTextUnverified(product.sla) && <UnverifiedDot />}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Magnet strength={0.25} className="flex-1">
                    <button
                      onClick={() => onRequestTrial(product.name)}
                      className="w-full py-3.5 px-6 bg-[#0055A5] hover:bg-[#004182] text-white rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
                    >
                      <span>Đăng ký Dùng thử 7 ngày & Tư vấn 1-1</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </Magnet>
                  <Magnet strength={0.25}>
                    <button
                      onClick={() => onCalculatePricing(product)}
                      className="w-full py-3.5 px-6 bg-[#111111] hover:bg-[#222222] text-white rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all"
                    >
                      <Calculator className="w-4 h-4" />
                      <span>Dự toán chi phí chi tiết</span>
                    </button>
                  </Magnet>
                </div>
              </div>
            </div>

            {/* Right Column: High-Craft Product Visual (Interactive Architecture & Live Console Preview) */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-gradient-to-br from-[#0B192C] via-[#0F294A] to-[#0055A5] p-5 sm:p-6 text-white shadow-xl border border-sky-400/20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-15 pointer-events-none" />
                <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />

                {/* Top Window Bar */}
                <div className="relative z-10 flex items-center justify-between gap-2 pb-4 mb-4 border-b border-white/15">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ED1B24]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-[11px] font-mono text-sky-200 ml-2 truncate">
                      {meta.visualPreview.consoleTitle}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 shrink-0">
                    ● {meta.visualPreview.statusText}
                    {isTextUnverified(meta.visualPreview.statusText) && <UnverifiedDot />}
                  </span>
                </div>

                {/* Product Visual Header Card */}
                <div className="relative z-10 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 mb-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-[#0055A5] flex items-center justify-center text-white shadow-lg border border-white/25 shrink-0">
                      <CategoryIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-sky-300 block">
                        {meta.visualPreview.badge}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                        {product.name}
                      </h3>
                      <span className="text-xs text-sky-100/80">
                        {t('Mô hình:', 'Deployment:')} {product.deploymentMode} · {t('Bảo mật Cấp độ 4', 'Level-4 Security')}
                      </span>
                    </div>
                  </div>
                  <div className="hidden sm:flex flex-col items-end text-right shrink-0">
                    <span className="text-[10px] font-mono text-sky-200">UPTIME SLA</span>
                    <span className="text-xl font-bold text-emerald-300 font-mono">
                      {product.sla}
                      {isTextUnverified(product.sla) && <UnverifiedDot />}
                    </span>
                  </div>
                </div>

                {/* Metrics Grid inside Product Visual */}
                <div className="relative z-10 grid grid-cols-3 gap-2.5 mb-4">
                  {meta.visualPreview.metrics.map((m, idx) => (
                    <div
                      key={idx}
                      className="bg-white/8 backdrop-blur-xs border border-white/12 rounded-xl p-3"
                    >
                      <span className="text-[10px] text-sky-200/80 block truncate">{m.label}</span>
                      <span className="text-sm sm:text-base font-bold text-white font-mono mt-0.5 block">
                        {m.value}
                        {isTextUnverified(m.value) && <UnverifiedDot />}
                      </span>
                      <span className="text-[10px] text-emerald-300 font-medium mt-1 block truncate">
                        {m.trend}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Active Architecture Modules */}
                <div className="relative z-10 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-sky-200/80 px-1">
                    <span>Cấu trúc phân hệ & Trạng thái vận hành</span>
                    <span>MobiFone Core Backbone</span>
                  </div>
                  {meta.visualPreview.modules.map((mod, i) => (
                    <div
                      key={i}
                      className="bg-slate-950/45 border border-white/10 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {mod.name}
                          </div>
                          <div className="text-[11px] text-sky-200/75 truncate">
                            {mod.detail}
                          </div>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-sky-400/15 text-sky-200 border border-sky-300/20 shrink-0">
                        {mod.state}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Bottom Compliance Strip */}
                <div className="relative z-10 mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-sky-100/80">
                  <span>Tiêu chuẩn chứng nhận:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {product.compliance.map((c, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]"
                      >
                        {c}
                        {isTextUnverified(c) && <UnverifiedDot />}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </ScrollReveal>

      {/* QUICK SECTION SWITCHER TABS */}
      <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-[#E7E7E4] pb-4">
        <button
          onClick={() => {
            setActiveInfoTab('overview');
            document.getElementById('section-overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
            activeInfoTab === 'overview'
              ? 'bg-[#0055A5] text-white shadow-xs'
              : 'bg-white text-[#6B6B6B] hover:text-[#111111] border border-[#E7E7E4]'
          }`}
        >
          1. Sản phẩm dùng để làm gì & Ứng dụng thực tế
        </button>
        <button
          onClick={() => {
            setActiveInfoTab('features');
            document.getElementById('section-features')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
            activeInfoTab === 'features'
              ? 'bg-[#0055A5] text-white shadow-xs'
              : 'bg-white text-[#6B6B6B] hover:text-[#111111] border border-[#E7E7E4]'
          }`}
        >
          2. Tính năng kỹ thuật & Thông số
        </button>
        <button
          onClick={() => {
            setActiveInfoTab('pricing');
            document.getElementById('section-pricing')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
            activeInfoTab === 'pricing'
              ? 'bg-[#0055A5] text-white shadow-xs'
              : 'bg-white text-[#6B6B6B] hover:text-[#111111] border border-[#E7E7E4]'
          }`}
        >
          3. Bảng giá & Gói cước dịch vụ
        </button>
      </div>

      {/* SECTION 1: SẢN PHẨM DÙNG ĐỂ LÀM GÌ & KỊCH BẢN ỨNG DỤNG */}
      <section id="section-overview" className="mb-14 scroll-mt-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0055A5]">
              <ShinyText text="Mục đích sử dụng & Giá trị mang lại" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
              <BlurText text={`${product.name} dùng để làm gì trong doanh nghiệp?`} />
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6B6B] mt-1.5 max-w-2xl leading-relaxed">
              Tổng hợp các kịch bản ứng dụng thực tiễn, bài toán vận hành cốt lõi và những phòng ban hưởng lợi trực tiếp khi triển khai giải pháp.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {meta.industries.map((ind, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-white border border-[#E7E7E4] text-xs font-medium text-[#111111]"
              >
                {ind}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {meta.useCases.map((uc, idx) => (
            <div key={idx} className="rb-batch-card h-full">
              <SpotlightCard
                className="bg-white/90 border border-[#E7E7E4] rounded-3xl p-6 flex flex-col justify-between shadow-2xs hover:border-[#0055A5]/40 transition-all h-full"
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="w-9 h-9 rounded-2xl bg-[#0055A5]/10 text-[#0055A5] font-bold text-sm flex items-center justify-center">
                      0{idx + 1}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#F3F2EF] text-[11px] font-semibold text-[#111111]">
                      {uc.targetDept}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#111111] mb-2 leading-snug">
                    {uc.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6B6B6B] leading-relaxed">
                    {uc.desc}
                  </p>
                </div>

                <div className="relative z-10 mt-5 pt-4 border-t border-[#E7E7E4] flex items-center gap-2 text-xs font-semibold text-[#0055A5]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Triển khai sẵn sàng trên hạ tầng MobiFone</span>
                </div>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: TÍNH NĂNG NỔI BẬT & THÔNG SỐ KỸ THUẬT */}
      <section id="section-features" className="mb-14 scroll-mt-28">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0055A5]">
            <ShinyText text="Năng lực công nghệ & Cấu hình" />
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
            <BlurText text="Tính năng nổi bật & Thông số kỹ thuật" />
          </h2>
          <p className="text-xs sm:text-sm text-[#6B6B6B] mt-1.5 max-w-2xl leading-relaxed">
            Chi tiết các tính năng chuyên sâu, tiêu chuẩn bảo mật và thông số kiến trúc của giải pháp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Features List (7 cols) */}
          <div className="lg:col-span-7 bg-white/90 border border-[#E7E7E4] rounded-3xl p-6 sm:p-8 shadow-2xs">
            <h3 className="text-lg font-bold text-[#111111] mb-5 flex items-center gap-2.5">
              <Zap className="w-5 h-5 text-[#0055A5]" />
              <span>
                {language === 'en'
                  ? `Core Technical Features (${product.features.length} features)`
                  : `Danh sách tính năng cốt lõi (${product.features.length} tính năng)`}
              </span>
            </h3>

            <div className="space-y-4">
              {product.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#F7F7F5] border border-[#E7E7E4]/80 flex items-start gap-3.5"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#111111]">
                      {t('Tính năng', 'Feature')} #{idx + 1}: {language === 'en' ? translateTextValue(feat) : feat}
                      {isTextUnverified(feat) && <UnverifiedDot />}
                    </h4>
                    <p className="text-xs text-[#6B6B6B] mt-1">
                      {language === 'en'
                        ? `Natively integrated into the ${product.name} ecosystem with centralized governance on the MobiFone Portal.`
                        : `Được tích hợp sẵn trong hệ sinh thái ${product.name} và quản trị tập trung trên cổng Portal MobiFone.`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technical Specifications & Compliance (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-white/90 border border-[#E7E7E4] rounded-3xl p-6 sm:p-8 shadow-2xs">
              <h3 className="text-lg font-bold text-[#111111] mb-5 flex items-center gap-2.5">
                <Cpu className="w-5 h-5 text-[#0055A5]" />
                <span>Bảng thông số kỹ thuật</span>
              </h3>

              <div className="divide-y divide-[#E7E7E4]">
                <div className="py-3 flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-[#6B6B6B]">Mã định danh giải pháp</span>
                  <span className="font-mono font-bold text-[#111111]">{product.codeName}</span>
                </div>
                <div className="py-3 flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-[#6B6B6B]">Mô hình triển khai</span>
                  <span className="font-semibold text-[#0055A5]">{product.deploymentMode}</span>
                </div>
                <div className="py-3 flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-[#6B6B6B]">Cam kết Uptime SLA</span>
                  <span className="font-bold text-emerald-700">
                    {product.sla}
                    {isTextUnverified(product.sla) && <UnverifiedDot />}
                  </span>
                </div>
                {product.specs.map((spec, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
                    <span className="text-[#6B6B6B]">{spec.label}</span>
                    <span className="font-semibold text-[#111111] text-right">
                      {spec.value}
                      {isTextUnverified(spec.value) && <UnverifiedDot />}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/90 border border-[#E7E7E4] rounded-3xl p-6 sm:p-7 shadow-2xs">
              <h3 className="text-base font-bold text-[#111111] mb-3 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0055A5]" />
                <span>Chứng chỉ & Tuân thủ Pháp lý</span>
              </h3>
              <p className="text-xs text-[#6B6B6B] mb-4 leading-relaxed">
                Đáp ứng các tiêu chuẩn khắt khe nhất về an toàn thông tin và pháp lý tại Việt Nam:
              </p>
              <div className="flex flex-wrap gap-2">
                {product.compliance.map((std, index) => (
                  <span
                    key={index}
                    className="px-3 py-1.5 bg-[#F3F2EF] border border-[#E7E7E4] rounded-xl text-xs font-mono font-semibold text-[#111111]"
                  >
                    {std}
                    {isTextUnverified(std) && <UnverifiedDot />}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: BẢNG GIÁ & GÓI CƯỚC CHI TIẾT */}
      <section id="section-pricing" className="mb-16 scroll-mt-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0055A5]">
              <ShinyText text="Chính sách giá minh bạch & Linh hoạt" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
              <BlurText text={`Bảng giá & Gói cước ${product.name}`} />
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6B6B] mt-1">
              {language === 'en' ? (
                <>
                  All plans include a <strong>7-day free POC trial</strong> and up to 15% discount on annual contracts.
                </>
              ) : (
                <>
                  Mọi gói cước đều được hỗ trợ <strong>dùng thử miễn phí 7 ngày (POC)</strong> và chiết khấu tới 15% khi ký hợp đồng năm.
                </>
              )}
            </p>
          </div>

          <Magnet strength={0.25}>
            <button
              onClick={() => onCalculatePricing(product)}
              className="px-5 py-2.5 bg-[#111111] hover:bg-[#222222] text-white rounded-full text-xs font-semibold inline-flex items-center gap-2 shrink-0 transition-all"
            >
              <Calculator className="w-4 h-4" />
              <span>Mở công cụ tính toán cấu hình tùy chỉnh</span>
            </button>
          </Magnet>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {meta.pricingTiers.map((tier, idx) => (
            <div key={idx} className="rb-batch-card h-full">
              <SpotlightCard
                className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative transition-all h-full ${
                  tier.isRecommended
                    ? 'bg-white border-2 border-[#0055A5] shadow-md ring-4 ring-[#0055A5]/10'
                    : 'bg-white/90 border border-[#E7E7E4] shadow-2xs'
                }`}
              >
                {tier.isRecommended && (
                  <div className="relative z-10 mb-3 self-start px-3.5 py-1 rounded-full bg-[#0055A5] text-white text-[11px] font-bold uppercase tracking-wider shadow-xs">
                    Được lựa chọn nhiều nhất
                  </div>
                )}

                <div className="relative z-10">
                  <h3 className="text-lg font-bold text-[#111111]">{tier.name}</h3>
                  <p className="text-xs text-[#6B6B6B] mt-1 min-h-[32px]">{tier.subtitle}</p>

                  <div className="my-6 pb-6 border-b border-[#E7E7E4]">
                    <div className="text-2xl sm:text-3xl font-bold text-[#111111]">
                      {tier.price === 'Báo giá theo dự án' || tier.price === 'Custom Project Quote' ? (
                        tier.price
                      ) : (
                        <>
                          {tier.price}
                          <UnverifiedDot />
                        </>
                      )}
                    </div>
                    <span className="text-xs text-[#6B6B6B] block mt-1">{tier.unit}</span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {tier.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#111111]">
                        <Check className="w-4 h-4 text-[#0055A5] shrink-0 mt-0.5" />
                        <span>
                          {h}
                          {isTextUnverified(h) && <UnverifiedDot />}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 flex flex-col gap-2">
                  <Magnet strength={0.25} className="w-full">
                    <button
                      onClick={() => onRequestTrial(`${product.name} - ${tier.name}`)}
                      className={`w-full py-3 px-4 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                        tier.isRecommended
                          ? 'bg-[#0055A5] hover:bg-[#004182] text-white shadow-sm'
                          : 'bg-[#111111] hover:bg-[#222222] text-white'
                      }`}
                    >
                      Đăng ký gói này (Dùng thử 7 ngày)
                    </button>
                  </Magnet>
                  <button
                    onClick={() => onCalculatePricing(product)}
                    className="w-full py-2.5 px-4 rounded-full text-xs font-semibold text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F3F2EF] transition-colors"
                  >
                    Tùy chỉnh cấu hình & Dự toán
                  </button>
                </div>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: RELATED SOLUTIONS IN THE SAME CATEGORY */}
      {relatedProducts.length > 0 && (
        <section id="section-related" className="pt-10 border-t border-[#E7E7E4]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0055A5]/10 text-[#0055A5] text-xs font-bold uppercase tracking-wider mb-2">
                <Layers className="w-3.5 h-3.5" />
                <span>{t('Hệ sinh thái', 'Ecosystem:')} {language === 'en' ? translateTextValue(product.categoryName) : product.categoryName}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#111111]">
                <BlurText text="Các giải pháp liên quan cùng danh mục" />
              </h2>
              <p className="text-xs sm:text-sm text-[#6B6B6B] mt-1.5 max-w-2xl leading-relaxed">
                {language === 'en' ? (
                  <>
                    Direct complementary solutions in <strong>{translateTextValue(product.categoryName)}</strong> to help businesses complete a synchronized digital transformation architecture on MobiFone infrastructure.
                  </>
                ) : (
                  <>
                    Gợi ý các giải pháp bổ trợ trực tiếp trong nhóm <strong>{product.categoryName}</strong> giúp doanh nghiệp hoàn thiện kiến trúc chuyển đổi số đồng bộ trên hạ tầng MobiFone.
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Magnet strength={0.25}>
                <button
                  onClick={() => onNavigateCategory(product.category)}
                  className="px-4 py-2 rounded-full bg-white hover:bg-[#F3F2EF] border border-[#E7E7E4] text-xs font-semibold text-[#111111] transition-all"
                >
                  {t('Lọc theo nhóm', 'Filter by')} {language === 'en' ? translateTextValue(product.categoryName) : product.categoryName}
                </button>
              </Magnet>
              <Magnet strength={0.25}>
                <button
                  onClick={onBackToProducts}
                  className="px-4 py-2 rounded-full bg-[#0055A5]/10 hover:bg-[#0055A5]/15 text-xs font-semibold text-[#0055A5] flex items-center gap-1.5 transition-all"
                >
                  <span>Xem toàn bộ 16 giải pháp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Magnet>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((rel, index) => {
              const RelIcon = getCategoryIcon(rel.category);
              const synergyNote = getCrossSellSynergyNote(product, rel, language);

              return (
                <div key={rel.id} className="rb-batch-card h-full">
                  <SpotlightCard
                    onClick={() => onSelectProduct(rel)}
                    className="bg-white/95 border border-[#E7E7E4] hover:border-[#0055A5] rounded-3xl p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between group relative overflow-hidden h-full"
                  >
                    {/* Top Decorative Accent Bar */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0055A5] via-sky-400 to-indigo-500 opacity-75 group-hover:opacity-100 transition-opacity" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0055A5]/10 text-[#0055A5] text-[11px] font-semibold">
                          <RelIcon className="w-3 h-3" />
                          <span>{t('Gợi ý kết hợp', 'Synergy Pick')} #{index + 1}</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-mono font-semibold border border-emerald-200">
                            SLA {rel.sla}
                            {isTextUnverified(rel.sla) && <UnverifiedDot />}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#F3F2EF] text-[#6B6B6B] text-[10px] font-mono">
                            {rel.codeName}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-[#111111] group-hover:text-[#0055A5] transition-colors leading-snug">
                        <ShinyText text={rel.name} className="!text-[#111111] group-hover:!text-transparent" />
                      </h3>
                      <p className="text-xs font-semibold text-[#0055A5] mt-1">
                        {rel.tagline}
                      </p>
                      <p className="text-xs text-[#6B6B6B] mt-2.5 line-clamp-2 leading-relaxed">
                        {rel.shortDesc}
                      </p>

                      {/* Key Features Preview */}
                      <div className="mt-4 pt-3.5 border-t border-[#E7E7E4]/80 space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#111111] block">
                          Tính năng nổi bật:
                        </span>
                        {rel.features.slice(0, 2).map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-start gap-2 text-xs text-[#374151]">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span className="line-clamp-1">
                              {feat}
                              {isTextUnverified(feat) && <UnverifiedDot />}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Cross-sell Synergy Highlight Box */}
                      <div className="mt-4 p-3 rounded-2xl bg-[#F8FAFC] border border-sky-100 text-[11px] text-[#4B5563] leading-relaxed">
                        <strong className="text-[#0055A5] font-semibold">{t('Lợi ích khi kết hợp:', 'Synergy benefit:')} </strong>
                        {synergyNote}
                      </div>
                    </div>

                    <div className="relative z-10 mt-5 pt-4 border-t border-[#E7E7E4]">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <span className="text-[10px] text-[#6B6B6B] block">Chi phí tham chiếu</span>
                          <span className="text-sm font-bold text-[#111111]">
                            {t('Từ', 'From')} {rel.startingPrice}
                            {isTextUnverified(rel.startingPrice) && <UnverifiedDot />}
                          </span>
                          <span className="text-[10px] text-[#6B6B6B] ml-1">{language === 'en' ? translateTextValue(rel.pricingUnit) : rel.pricingUnit}</span>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#F3F2EF] text-[10px] font-semibold text-[#111111]">
                          {rel.deploymentMode}
                        </span>
                      </div>

                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => onSelectProduct(rel)}
                          className="flex-1 py-2.5 px-3 rounded-full bg-[#0055A5]/10 hover:bg-[#0055A5] text-[#0055A5] hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                        >
                          <span>Xem chi tiết</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onRequestTrial(rel.name)}
                          className="py-2.5 px-3.5 rounded-full bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold transition-all shrink-0"
                        >
                          Dùng thử
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
