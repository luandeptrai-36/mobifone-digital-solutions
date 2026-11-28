-- ============================================================================
-- phpMyAdmin SQL Dump
-- Hệ thống Cổng Giải pháp Số Doanh nghiệp MobiFone (MobiFone Enterprise Solutions)
-- Tương thích: MySQL 5.7+, MySQL 8.0+, MariaDB 10.4+ (XAMPP / WAMP / Laragon / MAMP)
--
-- HƯỚNG DẪN SỬ DỤNG TRÊN PHPMYADMIN:
-- 1. Mở bảng điều khiển XAMPP / Laragon / WAMP và bật Apache + MySQL.
-- 2. Truy cập http://localhost/phpmyadmin trên trình duyệt.
-- 3. Nhấn vào tab "Import" (Nhập) ở thanh menu trên cùng.
-- 4. Chọn file `database/mobifone_enterprise.sql` này và nhấn nút "Import" (Thực hiện).
--    (File đã bao gồm lệnh tự động tạo Database `mobifone_enterprise`, bảng, khóa ngoại và dữ liệu mẫu).
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+07:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- ----------------------------------------------------------------------------
-- Tạo Cơ sở dữ liệu: `mobifone_enterprise`
-- ----------------------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS `mobifone_enterprise`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `mobifone_enterprise`;

-- ----------------------------------------------------------------------------
-- 1. Bảng `categories` - 4 Trụ cột Giải pháp Chuyển đổi số MobiFone
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `inquiry_products`;
DROP TABLE IF EXISTS `consultation_inquiries`;
DROP TABLE IF EXISTS `audit_logs`;
DROP TABLE IF EXISTS `product_specs`;
DROP TABLE IF EXISTS `product_features`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `categories` (
  `id` varchar(32) NOT NULL COMMENT 'Mã danh mục (cloud, ai, office, security)',
  `name` varchar(120) NOT NULL COMMENT 'Tên danh mục giải pháp',
  `description` text NOT NULL COMMENT 'Mô tả chi tiết danh mục',
  `display_order` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `categories` (`id`, `name`, `description`, `display_order`) VALUES
('cloud', 'Điện toán đám mây', 'Hạ tầng máy chủ ảo Cloud Server, mạng riêng ảo VPC và sao lưu dự phòng thảm họa chuẩn Tier 3 Quốc tế.', 1),
('ai', 'Trí tuệ nhân tạo', 'Trợ lý ảo tổng đài AI Voicebot, tổng đài đa kênh 3C và nền tảng chuyển đổi giọng nói Neural TTS/STT.', 2),
('office', 'Văn phòng số & Ký số', 'Hợp đồng điện tử MobiFone e-Contract chứng thực CeCA, chữ ký số từ xa Smart CA và Voice Brandname.', 3),
('security', 'An toàn bảo mật', 'Trung tâm giám sát an ninh mạng MobiFone SOC 24/7, lá chắn chống tấn công DDoS và tường lửa Cloud WAF.', 4);

-- ----------------------------------------------------------------------------
-- 2. Bảng `users` - Tài khoản Quản trị viên & Khách hàng Doanh nghiệp
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL COMMENT 'Mật khẩu mã hóa bcrypt — chỉ xác thực phía máy chủ (api/auth.php), không lưu trong code frontend',
  `company_name` varchar(255) NOT NULL,
  `tax_id` varchar(50) DEFAULT NULL,
  `contact_name` varchar(150) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `tier` enum('Standard','Enterprise VIP') NOT NULL DEFAULT 'Standard',
  `role` enum('customer','admin') NOT NULL DEFAULT 'customer',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tài khoản người dùng KHÔNG được seed trong file này để source code có thể
-- công khai an toàn (không lộ bất kỳ hash mật khẩu nào). Sau khi Import xong,
-- tạo tài khoản quản trị bằng 1 lệnh trong terminal (xem database/setup_admin.php):
--   php setup_admin.php admin@example.com 'mật khẩu của bạn'

-- ----------------------------------------------------------------------------
-- 2b. Bảng `password_resets` - OTP đặt lại mật khẩu ("Quên mật khẩu?")
-- ----------------------------------------------------------------------------
CREATE TABLE `password_resets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(150) NOT NULL,
  `otp_hash` varchar(255) NOT NULL COMMENT 'Hash bcrypt của mã OTP 6 chữ số — không lưu mã gốc',
  `expires_at` datetime NOT NULL COMMENT 'Thời điểm hết hạn (10 phút sau khi cấp)',
  `attempts` tinyint(4) NOT NULL DEFAULT 0 COMMENT 'Số lần nhập sai (tối đa 5)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `purpose` varchar(20) NOT NULL DEFAULT 'reset' COMMENT 'reset = quên mật khẩu, google_verify = xác nhận đăng nhập Google (bước 2)',
  PRIMARY KEY (`id`),
  KEY `idx_password_resets_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Bảng `products` - Danh mục Sản phẩm & Giải pháp Số MobiFone
-- ----------------------------------------------------------------------------
CREATE TABLE `products` (
  `id` varchar(80) NOT NULL COMMENT 'Slug định danh sản phẩm',
  `code_name` varchar(60) NOT NULL COMMENT 'Mã kỹ thuật nội bộ',
  `name` varchar(200) NOT NULL COMMENT 'Tên giải pháp thương mại',
  `tagline` varchar(255) NOT NULL COMMENT 'Thông điệp chính',
  `category_id` varchar(32) NOT NULL COMMENT 'Khóa ngoại trỏ tới bảng categories',
  `short_desc` text NOT NULL,
  `full_desc` text NOT NULL,
  `starting_price` varchar(50) NOT NULL COMMENT 'Giá khởi điểm định dạng VNĐ',
  `starting_price_numeric` bigint(20) NOT NULL DEFAULT 0 COMMENT 'Giá khởi điểm dạng số phục vụ tính toán',
  `pricing_unit` varchar(100) NOT NULL,
  `sla` varchar(50) NOT NULL DEFAULT '99.99%',
  `deployment_mode` enum('Cloud SaaS','On-Premise','Hybrid') NOT NULL DEFAULT 'Cloud SaaS',
  `compliance_badges` varchar(255) DEFAULT 'ISO 27001, Tier 3 IDC',
  `approval_status` enum('approved','pending','rejected') NOT NULL DEFAULT 'approved',
  `submitted_by` varchar(150) DEFAULT 'Hội đồng Sản phẩm MobiFone',
  `department` varchar(200) DEFAULT 'Trung tâm Giải pháp Doanh nghiệp MobiFone',
  `priority` enum('normal','high','urgent') NOT NULL DEFAULT 'normal',
  `reviewed_by` varchar(150) DEFAULT NULL,
  `reviewed_at` varchar(50) DEFAULT NULL,
  `review_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_status` (`approval_status`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `products` (
  `id`, `code_name`, `name`, `tagline`, `category_id`, `short_desc`, `full_desc`,
  `starting_price`, `starting_price_numeric`, `pricing_unit`, `sla`, `deployment_mode`,
  `compliance_badges`, `approval_status`, `submitted_by`, `department`, `priority`, `reviewed_by`, `reviewed_at`, `review_notes`
) VALUES
-- 12 Sản phẩm chính thức trên Cổng Giải pháp
('mobifone-smart-cloud', 'MBF-CLOUD-IaaS', 'MobiFone Smart Cloud', 'Hạ tầng máy chủ ảo đám mây tiêu chuẩn Tier 3 Quốc tế', 'cloud',
 'Cung cấp tài nguyên tính toán vCPU, RAM, ổ cứng NVMe Enterprise tốc độ cao với khả năng mở rộng tức thì trong 30 giây.',
 'MobiFone Smart Cloud là nền tảng điện toán đám mây IaaS thế hệ mới được đặt tại các Trung tâm dữ liệu (IDC) đạt chuẩn Tier 3 của MobiFone tại Hà Nội, Đà Nẵng và TP.HCM. Đáp ứng toàn diện các tiêu chuẩn khắt khe nhất của Bộ Thông tin & Truyền thông về an toàn thông tin cấp độ 4.',
 '280.000', 280000, 'VNĐ / tháng', '99.99%', 'Cloud SaaS', 'ISO/IEC 27001, ISO 27017, NĐ 53/2022/NĐ-CP',
 'approved', 'Hội đồng Kiến trúc Đám mây', 'MobiFone Cloud IDC', 'normal', 'Admin Hội đồng Thẩm định', '18/10/2026', 'Đạt đầy đủ tiêu chuẩn IDC Tier 3 và Nghị định 53. Cho phép phát hành thương mại toàn quốc.'),

('mobifone-vpc', 'MBF-VPC-NET', 'MobiFone Virtual Private Cloud (VPC)', 'Mạng riêng ảo cô lập hoàn toàn dành cho Tài chính & Ngân hàng', 'cloud',
 'Thiết lập không gian mạng riêng biệt trên đám mây MobiFone với kết nối kênh thuê riêng MPLS/Leased Line bảo mật tuyệt đối.',
 'Giải pháp MobiFone VPC cho phép các tập đoàn, tổ chức tài chính - ngân hàng và cơ quan nhà nước khởi tạo trung tâm dữ liệu ảo hoàn toàn cô lập về mặt logic, kết nối liền mạch với hạ tầng On-premise hiện hữu.',
 '1.450.000', 1450000, 'VNĐ / cụm VPC / tháng', '99.99%', 'Hybrid', 'PCI-DSS Ready, ISO 27001, ATTT Cấp độ 4',
 'approved', 'Ban Hạ tầng Mạng Lõi', 'MobiFone Cloud IDC', 'normal', 'Admin Hội đồng Thẩm định', '18/10/2026', 'Đạt chuẩn kết nối Hybrid Cloud cho khối Tài chính - Ngân hàng.'),

('mobifone-cloud-backup', 'MBF-DR-BACKUP', 'MobiFone Cloud Backup & Disaster Recovery', 'Sao lưu tự động & Phục hồi thảm họa tức thì đa vùng địa lý', 'cloud',
 'Bảo vệ dữ liệu doanh nghiệp trước mã độc tống tiền (Ransomware) với cơ chế sao lưu bất biến (Immutable Backup) Bắc - Nam.',
 'Giải pháp sao lưu và khôi phục thảm họa toàn diện cho máy chủ vật lý, máy ảo VMware/Hyper-V và cơ sở dữ liệu Oracle, SQL Server, PostgreSQL. Đảm bảo hoạt động kinh doanh liên tục ngay cả khi xảy ra sự cố nghiêm trọng.',
 '120.000', 120000, 'VNĐ / 100GB / tháng', '99.99%', 'Hybrid', 'ISO 27001, NIST Cybersecurity',
 'approved', 'Ban An toàn Dữ liệu', 'MobiFone Cloud IDC', 'normal', 'Admin Hội đồng Thẩm định', '19/10/2026', 'Đạt chuẩn sao lưu đa vùng Bắc - Nam.'),

('mobifone-econtract', 'MBF-ECONTRACT', 'MobiFone e-Contract', 'Hợp đồng điện tử có tích hợp dấu thời gian và chứng thực CeCA', 'office',
 'Số hóa 100% quy trình đàm phán, ký kết và lưu trữ hợp đồng thương mại trên nền tảng số, tiết kiệm 85% chi phí in ấn và chuyển phát.',
 'Được Bộ Công Thương cấp phép là Tổ chức cung cấp dịch vụ chứng thực hợp đồng điện tử (CeCA), MobiFone e-Contract đảm bảo tính pháp lý cao nhất cho mọi giao dịch B2B, B2C và hợp đồng lao động.',
 '450.000', 450000, 'VNĐ / gói 100 hợp đồng', '99.95%', 'Cloud SaaS', 'Trục CeCA Bộ Công Thương, Luật Giao dịch điện tử 2023',
 'approved', 'Ban Pháp chế & Dịch vụ Số', 'Trung tâm Chuyển đổi số Doanh nghiệp', 'normal', 'Admin Hội đồng Thẩm định', '09/10/2026', 'Được Bộ Công Thương cấp phép Tổ chức cung cấp dịch vụ chứng thực hợp đồng điện tử (CeCA).'),

('mobifone-smartca', 'MBF-SMART-CA', 'MobiFone Smart CA (Chữ ký số từ xa)', 'Ký số tốc độ cao ngay trên Smartphone không cần USB Token', 'office',
 'Giải pháp chữ ký số theo mô hình Remote Signing thế hệ mới, cho phép lãnh đạo phê duyệt văn bản, hóa đơn, tờ khai thuế mọi lúc mọi nơi.',
 'MobiFone Smart CA loại bỏ hoàn toàn sự bất tiện của USB Token truyền thống. Khóa bí mật được lưu trữ an toàn trên hệ thống HSM chuẩn FIPS 140-2 Level 3 tại trung tâm dữ liệu MobiFone.',
 '290.000', 290000, 'VNĐ / năm', '99.99%', 'Cloud SaaS', 'eIDAS Châu Âu, Thông tư 16/2019/TT-BTTTT, FIPS 140-2',
 'approved', 'Ban Pháp chế & Dịch vụ Số', 'Trung tâm Chuyển đổi số Doanh nghiệp', 'normal', 'Admin Hội đồng Thẩm định', '10/10/2026', 'Đạt chuẩn chữ ký số từ xa eIDAS và Bộ TT&TT.'),

('mobifone-voice-brandname', 'MBF-VOICE-BN', 'MobiFone Voice Brandname', 'Cuộc gọi hiển thị tên thương hiệu doanh nghiệp chống Spam tuyệt đối', 'office',
 'Hiển thị tên công ty/thương hiệu chính danh trên màn hình điện thoại khách hàng khi gọi đến, nâng tỷ lệ bắt máy lên tới 92%.',
 'Giải pháp định danh cuộc gọi chính thức trên mạng viễn thông MobiFone, giúp doanh nghiệp khẳng định uy tín thương hiệu trong các chiến dịch chăm sóc khách hàng, tư vấn tài chính, bất động sản, giáo dục và thông báo giao hàng.',
 '500.000', 500000, 'VNĐ / tháng (Phí duy trì Brandname)', '99.99%', 'Cloud SaaS', 'Nghị định 91/2020/NĐ-CP Chống cuộc gọi rác',
 'approved', 'Ban Dịch vụ Viễn thông Doanh nghiệp', 'Trung tâm Kinh doanh Giải pháp Số', 'normal', 'Admin Hội đồng Thẩm định', '11/10/2026', 'Đã kết nối trực tiếp mạng lõi viễn thông MobiFone.'),

('mobifone-ai-voicebot', 'MBF-AI-VOICE', 'MobiFone AI Voicebot & Call Center', 'Trợ lý ảo tổng đài AI tự nhiên 3 miền, xử lý 10.000 cuộc gọi đồng thời', 'ai',
 'Tự động hóa 80% tác vụ gọi ra (Outbound) và nghe máy (Inbound) 24/7 với giọng đọc AI biểu cảm tự nhiên như người thật.',
 'Nền tảng MobiFone AI Voicebot ứng dụng mô hình ngôn ngữ lớn tiếng Việt (Vietnamese LLM) kết hợp công nghệ xử lý ngôn ngữ tự nhiên (NLP) và tổng hợp tiếng nói thế hệ mới do đội ngũ kỹ sư AI MobiFone phát triển.',
 '1.200.000', 1200000, 'VNĐ / tháng', '99.95%', 'Cloud SaaS', 'ISO 27001, Bảo vệ dữ liệu cá nhân NĐ 13/2023',
 'approved', 'Đội ngũ Kỹ sư Âm thanh AI', 'Trung tâm AI MobiFone', 'normal', 'Admin Hội đồng Thẩm định', '12/10/2026', 'Mô hình giọng đọc tự nhiên đạt chuẩn nghiệm thu. Đã tích hợp tổng đài thông minh.'),

('mobifone-smart-contact-center', 'MBF-3C-OMNI', 'Tổng đài thông minh MobiFone 3C (Cloud Contact Center)', 'Hợp nhất nghe gọi di động, Zalo OA, Facebook & Livechat trên 1 màn hình', 'ai',
 'Giải pháp tổng đài đa kênh trên nền tảng đám mây sử dụng số di động MobiFone làm số Hotline, tiết kiệm 50% cước phí viễn thông hàng tháng.',
 'MobiFone 3C kết nối trực tiếp vào mạng lõi di động MobiFone, giúp chất lượng thoại ổn định vượt trội ngay cả khi nhân viên sử dụng sóng 4G/5G hoặc làm việc từ xa.',
 '150.000', 150000, 'VNĐ / máy nhánh / tháng', '99.99%', 'Cloud SaaS', 'ISO 27001, Chuẩn viễn thông Bộ TT&TT',
 'approved', 'Ban Giải pháp Tổng đài Số', 'Trung tâm AI MobiFone', 'normal', 'Admin Hội đồng Thẩm định', '14/10/2026', 'Đạt chuẩn kết nối đa kênh Omni-channel.'),

('mobifone-ai-tts-stt', 'MBF-AI-SPEECH', 'Nền tảng MobiFone AI Speech (TTS & STT Enterprise)', 'Chuyển đổi văn bản thành giọng nói & Bóc băng cuộc họp chính xác 99.8%', 'ai',
 'Cung cấp API tổng hợp giọng đọc nhân tạo truyền cảm và nhận diện giọng nói thành văn bản tức thì cho báo điện tử, ngân hàng và phòng họp không giấy tờ.',
 'Sở hữu kho dữ liệu âm thanh tiếng Việt bản địa phong phú, MobiFone AI Speech giải quyết triệt để bài toán nhận diện từ viết tắt, thuật ngữ chuyên ngành và phương ngữ địa phương.',
 '600.000', 600000, 'VNĐ / gói 1.000.000 ký tự', '99.95%', 'Hybrid', 'ISO 27001, ATTT Cấp độ 3',
 'approved', 'Đội ngũ Kỹ sư Âm thanh AI', 'Trung tâm AI MobiFone', 'normal', 'Admin Hội đồng Thẩm định', '15/10/2026', 'Đạt chuẩn độ trễ < 200ms và bóc băng tiếng Việt 99.8%.'),

('mobifone-soc', 'MBF-CYBER-SOC', 'Trung tâm Giám sát An toàn thông tin MobiFone SOC 24/7', 'Giám sát, săn tìm mối đe dọa và ứng cứu sự cố an ninh mạng 24/7/365', 'security',
 'Đội ngũ chuyên gia an toàn thông tin hàng đầu MobiFone kết hợp hệ thống SIEM/SOAR thế hệ mới bảo vệ toàn diện hạ tầng CNTT doanh nghiệp.',
 'MobiFone SOC giúp các tổ chức tài chính, cơ quan bộ ngành và doanh nghiệp lớn phát hiện sớm các cuộc tấn công có chủ đích (APT), lỗ hổng Zero-day và mã độc tống tiền trước khi gây thiệt hại.',
 '5.000.000', 5000000, 'VNĐ / gói tiêu chuẩn / tháng', '99.99%', 'Hybrid', 'Giấy phép Kinh doanh ATTT mạng, ISO 27001, Nghị định 85/2016/NĐ-CP',
 'approved', 'Trung tâm An toàn Thông tin MobiFone', 'Ban An ninh Mạng SOC', 'normal', 'Admin Hội đồng Thẩm định', '16/10/2026', 'Đạt chuẩn giám sát 24/7/365 và ứng cứu sự cố < 15 phút.'),

('mobifone-ddos-shield', 'MBF-ANTI-DDOS', 'MobiFone Anti-DDoS Clean Pipe', 'Lá chắn chống tấn công từ chối dịch vụ DDoS ngay trên đường truyền ISP', 'security',
 'Tự động phát hiện và lọc sạch lưu lượng tấn công DDoS băng thông lớn (Volumetric & Application Layer) trước khi chạm tới máy chủ của doanh nghiệp.',
 'Nhờ lợi thế sở hữu hạ tầng cổng kết nối Internet quốc tế và trong nước dung lượng cực lớn của nhà mạng MobiFone, giải pháp Anti-DDoS Clean Pipe chặn đứng các đợt tấn công quy mô hàng trăm Gbps mà không gây độ trễ cho người dùng hợp lệ.',
 '2.500.000', 2500000, 'VNĐ / đường truyền / tháng', '99.99%', 'Cloud SaaS', 'ISO 27001, ITU-T Security Standards',
 'approved', 'Trung tâm An toàn Thông tin MobiFone', 'Ban An ninh Mạng SOC', 'normal', 'Admin Hội đồng Thẩm định', '17/10/2026', 'Đạt chuẩn lọc lưu lượng Clean Pipe trên trục骨干 ISP.'),

('mobifone-waf', 'MBF-CLOUD-WAF', 'Tường lửa Ứng dụng Web MobiFone Cloud WAF', 'Bảo vệ Website, Cổng thông tin & API khỏi Top 10 lỗ hổng OWASP', 'security',
 'Ngăn chặn tấn công SQL Injection, XSS, chiếm quyền điều khiển phiên làm việc và rò rỉ dữ liệu khách hàng cho các ứng dụng Web và Mobile API.',
 'MobiFone Cloud WAF đóng vai trò lớp khiên thông minh đứng trước máy chủ ứng dụng của doanh nghiệp, kiểm tra sâu từng gói tin HTTP/HTTPS mà không cần thay đổi mã nguồn phần mềm.',
 '1.100.000', 1100000, 'VNĐ / tên miền / tháng', '99.99%', 'Cloud SaaS', 'PCI-DSS 4.0, ISO 27001, OWASP Top 10',
 'approved', 'Trung tâm An toàn Thông tin MobiFone', 'Ban An ninh Mạng SOC', 'normal', 'Admin Hội đồng Thẩm định', '17/10/2026', 'Đạt chuẩn PCI-DSS 4.0 và OWASP Top 10.'),

-- Các hồ sơ giải pháp đang chờ thẩm định (Pending) & Từ chối (Rejected) trong Cổng Admin
('mobifone-gpu-cloud', 'CLOUD-GPU-A100', 'MobiFone Cloud GPU A100 AI Cluster', 'Cụm siêu máy tính GPU NVIDIA A100/H100 phục vụ huấn luyện mô hình ngôn ngữ lớn', 'cloud',
 'Nền tảng tính toán hiệu năng cao (HPC) phục vụ huấn luyện và suy luận mô hình AI chuyên sâu cho doanh nghiệp và viện nghiên cứu.',
 'MobiFone Cloud GPU A100 cung cấp các node tính toán chuyên biệt trang bị card đồ họa NVIDIA SXM4 với băng thông liên kết NVLink 600GB/s. Giải pháp đáp ứng các bài toán huấn luyện Computer Vision, LLM tiếng Việt và phân tích dữ liệu lớn.',
 '28.500.000', 28500000, 'VNĐ / GPU Node / tháng', '99.99%', 'Cloud SaaS', 'ISO 27001, ISO 27017, Nghị định 53/2022/NĐ-CP',
 'pending', 'Nguyễn Văn Hải (Trưởng phòng AI Research)', 'Trung tâm Nghiên cứu & Phát triển Công nghệ Số MobiFone', 'high', NULL, NULL, NULL),

('mobifone-voice-kyc', 'AI-VOICE-KYC', 'MobiFone Voice Biometrics e-KYC', 'Định danh và xác thực sinh trắc học giọng nói theo tiêu chuẩn ngân hàng', 'ai',
 'Xác minh danh tính khách hàng trong 2 giây qua giọng nói tự nhiên, chống giả mạo Deepfake và ghi âm lặp.',
 'Giải pháp sinh trắc học giọng nói của MobiFone sử dụng mô hình Deep Neural Network trích xuất hơn 100 đặc trưng âm học độc bản. Độ chính xác 99.95%, tương thích hoàn toàn với các quy định an toàn xác thực của Ngân hàng Nhà nước.',
 '1.800', 1800, 'VNĐ / lượt xác thực sinh trắc', '99.9%', 'Hybrid', 'Thông tư 50/2024/TT-NHNN, ISO 27001',
 'pending', 'Trần Thị Mỹ Linh (Phó Giám đốc Sản phẩm AI)', 'Ban Viễn thông số & Dịch vụ Giá trị gia tăng', 'urgent', NULL, NULL, NULL),

('mobifone-einvoice-pos', 'OFFICE-EINVOICE-POS', 'MobiFone e-Invoice POS (Khởi tạo từ máy tính tiền)', 'Hóa đơn điện tử có mã của cơ quan thuế khởi tạo từ máy tính tiền', 'office',
 'Dành riêng cho chuỗi bán lẻ, nhà hàng, khách sạn và siêu thị theo Nghị định 123/2020/NĐ-CP và Thông tư 78.',
 'Giải pháp phát hành hóa đơn điện tử trực tiếp từ máy tính tiền kết nối dữ liệu tự động với Tổng cục Thuế. Hỗ trợ hàng triệu hóa đơn/ngày, tích hợp sẵn với hệ thống POS bán hàng và chữ ký số HSM tập trung.',
 '350', 350, 'VNĐ / hóa đơn phát hành', '99.99%', 'Cloud SaaS', 'Nghị định 123/2020/NĐ-CP, Thông tư 78/2021/TT-BTC',
 'pending', 'Lê Hoàng Nam (Trưởng bộ phận Giải pháp Tài chính số)', 'Trung tâm Kinh doanh Dịch vụ Số MobiFone', 'normal', NULL, NULL, NULL),

('mobifone-iot-fleet', 'IOT-FLEET-TRACK', 'MobiFone Smart IoT Fleet Tracking Pro', 'Giám sát và tối ưu hóa đoàn xe vận tải thông minh thời gian thực', 'cloud',
 'Định vị GPS độ chính xác cao kết hợp cảm biến tiêu hao nhiên liệu và camera AI giám sát tài xế.',
 'Nền tảng IoT Telematics phân tích hành vi lái xe, cảnh báo buồn ngủ, tính toán lộ trình tối ưu và phát hiện gian lận nhiên liệu.',
 '120.000', 120000, 'VNĐ / xe / tháng', '99.5%', 'Cloud SaaS', 'Nghị định 10/2020/NĐ-CP',
 'rejected', 'Phạm Minh Đức (Kỹ sư IoT)', 'Ban Công nghệ Hạ tầng', 'normal', 'Admin Hội đồng Thẩm định', '28/10/2026', 'Chưa hoàn thiện phương án bảo mật dữ liệu định vị theo Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.');

-- ----------------------------------------------------------------------------
-- 4. Bảng `product_features` - Tính năng nổi bật của từng Giải pháp
-- ----------------------------------------------------------------------------
CREATE TABLE `product_features` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` varchar(80) NOT NULL,
  `feature_text` varchar(500) NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_pf_product` (`product_id`),
  CONSTRAINT `fk_pf_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `product_features` (`product_id`, `feature_text`, `sort_order`) VALUES
('mobifone-smart-cloud', 'Khởi tạo máy chủ ảo (VM) linh hoạt chỉ trong 30 giây qua Self-Service Portal', 1),
('mobifone-smart-cloud', 'Hệ thống lưu trữ 100% ổ cứng Enterprise NVMe SSD IOPS lên tới 100.000+', 2),
('mobifone-smart-cloud', 'Tự động cân bằng tải (Auto-Scaling & Load Balancing) và sao lưu dự phòng hàng ngày', 3),
('mobifone-smart-cloud', 'Băng thông trong nước lên tới 10Gbps, miễn phí lưu lượng truyền tải nội vùng', 4),
('mobifone-vpc', 'Cô lập mạng hoàn toàn ở lớp L2/L3 với định tuyến tĩnh và động (BGP)', 1),
('mobifone-vpc', 'Kết nối VPN Site-to-Site mã hóa IPsec hoặc kênh truyền riêng MobiFone Leased Line', 2),
('mobifone-cloud-backup', 'Chống mã hóa tống tiền Ransomware với bản sao lưu khóa bất biến (Air-Gapped)', 1),
('mobifone-cloud-backup', 'Sao lưu tự động định kỳ theo giờ/ngày không làm gián đoạn ứng dụng đang chạy', 2),
('mobifone-econtract', 'Ký số đa phương thức: USB Token, MobiFone Smart CA (Remote Signing), HSM, OTP/eKYC', 1),
('mobifone-econtract', 'Tích hợp trục chứng thực hợp đồng điện tử Việt Nam (CeCA) của Bộ Công Thương', 2),
('mobifone-smartca', 'Ký số trực tiếp trên điện thoại di động thông qua xác thực sinh trắc học (FaceID / Vân tay)', 1),
('mobifone-smartca', 'Tốc độ ký hàng ngàn hóa đơn điện tử/giây khi tích hợp HSM cho doanh nghiệp', 2),
('mobifone-voice-brandname', 'Hiển thị chính xác tên thương hiệu (tối đa 11 ký tự) thay cho số điện thoại thông thường', 1),
('mobifone-voice-brandname', 'Loại bỏ hoàn toàn nguy cơ số hotline doanh nghiệp bị gắn nhãn Spam/Làm phiền', 2),
('mobifone-ai-voicebot', 'Tổng hợp giọng nói AI tiếng Việt tự nhiên, ngắt nghỉ và nhấn nhá theo ngữ cảnh', 1),
('mobifone-ai-voicebot', 'Thực hiện đồng thời hàng ngàn cuộc gọi nhắc lịch hẹn, xác nhận đơn hàng, khảo sát CSAT', 2),
('mobifone-smart-contact-center', 'Dùng số di động đẹp hoặc đầu số 1900/1800 làm tổng đài chung cho toàn công ty', 1),
('mobifone-smart-contact-center', 'Tích hợp đa kênh: Thoại, SMS Brandname, Zalo OA, Facebook Messenger, Website Livechat', 2),
('mobifone-ai-tts-stt', 'Speech-to-Text (STT): Nhận diện giọng nói cuộc họp và tự động tách người nói (Speaker Diarization)', 1),
('mobifone-ai-tts-stt', 'Text-to-Speech (TTS): Kho 20+ giọng đọc chuẩn phòng thu, tùy chỉnh tốc độ và cao độ', 2),
('mobifone-soc', 'Giám sát tập trung 24/7/365 bởi các chuyên gia chứng chỉ quốc tế CISSP, CEH, OSCP, GIAC', 1),
('mobifone-soc', 'Tự động cô lập máy trạm bị nhiễm mã độc trong vòng dưới 60 giây qua EDR/XDR', 2),
('mobifone-ddos-shield', 'Dung lượng lọc sạch tấn công (Scrubbing Center) lên tới hơn 10 Tbps toàn cầu và 200 Gbps nội địa', 1),
('mobifone-ddos-shield', 'Phát hiện và kích hoạt chế độ giảm thiểu tự động (Auto-Mitigation) dưới 3 giây', 2),
('mobifone-waf', 'Chống triệt để các lỗ hổng bảo mật ứng dụng theo chuẩn OWASP Top 10 & API Security', 1),
('mobifone-waf', 'Tích hợp sẵn CDN tăng tốc độ tải trang và chứng chỉ bảo mật SSL/TLS tự động gia hạn', 2);

-- ----------------------------------------------------------------------------
-- 5. Bảng `product_specs` - Thông số kỹ thuật chi tiết của từng Giải pháp
-- ----------------------------------------------------------------------------
CREATE TABLE `product_specs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` varchar(80) NOT NULL,
  `spec_label` varchar(150) NOT NULL,
  `spec_value` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ps_product` (`product_id`),
  CONSTRAINT `fk_ps_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `product_specs` (`product_id`, `spec_label`, `spec_value`) VALUES
('mobifone-smart-cloud', 'Tiêu chuẩn Data Center', 'Uptime Institute Tier 3'),
('mobifone-smart-cloud', 'Vi xử lý (CPU)', 'Intel Xeon Scalable Gold / Platinum 3.2GHz+'),
('mobifone-smart-cloud', 'Ổ cứng lưu trữ', '100% NVMe Enterprise RAID 10 / Ceph Distributed'),
('mobifone-smart-cloud', 'Cam kết Uptime SLA', '99.99% (Bồi hoàn cước nếu vi phạm)'),
('mobifone-econtract', 'Tiêu chuẩn mã hóa', 'SHA-256 & RSA 2048-bit + Timestamp TSA Quốc gia'),
('mobifone-econtract', 'Thời hạn lưu trữ', 'Lưu trữ an toàn tối thiểu 10 năm trên MobiFone Cloud'),
('mobifone-ai-voicebot', 'Độ trễ phản hồi thoại', '< 200ms (Real-time Streaming)'),
('mobifone-ai-voicebot', 'Độ chính xác nhận diện', '98.8% tiếng Việt đa vùng miền'),
('mobifone-soc', 'Thời gian phản hồi sự cố', '< 15 phút đối với cảnh báo mức Critical'),
('mobifone-soc', 'Tuân thủ tiêu chuẩn', 'Cấp độ 3 - Cấp độ 4 An toàn thông tin Quốc gia');

-- ----------------------------------------------------------------------------
-- 6. Bảng `consultation_inquiries` - Hồ sơ Đăng ký Tư vấn & Dùng thử 7 Ngày
-- ----------------------------------------------------------------------------
CREATE TABLE `consultation_inquiries` (
  `id` varchar(64) NOT NULL COMMENT 'Mã phiếu tiếp nhận (VD: MBF-TRIAL-849201)',
  `company_name` varchar(255) NOT NULL COMMENT 'Tên doanh nghiệp đăng ký',
  `tax_id` varchar(50) DEFAULT 'Chưa cập nhật' COMMENT 'Mã số thuế',
  `contact_name` varchar(150) NOT NULL COMMENT 'Họ tên người liên hệ',
  `position` varchar(150) DEFAULT 'Đại diện doanh nghiệp' COMMENT 'Chức danh / Bộ phận',
  `email` varchar(150) NOT NULL,
  `phone` varchar(40) NOT NULL,
  `province` varchar(100) DEFAULT 'TP. Hồ Chí Minh',
  `product_summary` text NOT NULL COMMENT 'Danh sách giải pháp đăng ký',
  `product_category` varchar(120) NOT NULL DEFAULT 'Điện toán đám mây',
  `user_scale` varchar(80) DEFAULT '20 - 50 người',
  `trial_duration` varchar(180) DEFAULT 'Dùng thử 7 ngày (1 tuần miễn phí - sau đó tính giá bình thường)',
  `trial_start_date` varchar(20) NOT NULL COMMENT 'Ngày bắt đầu dùng thử (DD/MM/YYYY)',
  `bill_start_date` varchar(20) NOT NULL COMMENT 'Ngày thứ 8 bắt đầu tính cước (DD/MM/YYYY)',
  `monthly_price_after_trial` varchar(100) NOT NULL COMMENT 'Tổng dự toán mỗi tháng sau dùng thử',
  `status` enum('pending_activation','trial_active','converted','cancelled') NOT NULL DEFAULT 'pending_activation',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_inquiries_status` (`status`),
  KEY `idx_inquiries_company` (`company_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `consultation_inquiries` (
  `id`, `company_name`, `tax_id`, `contact_name`, `position`, `email`, `phone`, `province`,
  `product_summary`, `product_category`, `user_scale`, `trial_start_date`, `bill_start_date`,
  `monthly_price_after_trial`, `status`, `notes`
) VALUES
('MBF-TRIAL-ABC', 'abc', '0109887766', 'abc', 'Giám đốc điều hành', 'contact@abc.vn', '0903 111 222', 'TP. Hồ Chí Minh',
 'MobiFone Smart Cloud', 'Điện toán đám mây', '20 - 50 người', '04/11/2026', '12/11/2026',
 '280.000 VNĐ / tháng', 'pending_activation', 'Yêu cầu mua hàng & đăng ký dùng thử 7 ngày từ khách hàng doanh nghiệp abc.'),

('LEAD-2026-089', 'Công ty Cổ phần Vận tải & Logistics Sao Biển', '0108924821', 'Đặng Quốc Huy', 'Trưởng phòng CNTT', 'huy.dq@saobienlogistics.vn', '0903 456 789', 'Hải Phòng',
 'MobiFone Smart Cloud', 'Điện toán đám mây', '50 - 200 người', '04/11/2026', '11/11/2026',
 '1.250.000 VNĐ / tháng', 'trial_active', 'Doanh nghiệp dùng thử 7 ngày gói 4 vCPU, 16GB RAM. Sau 7 ngày tự động tính phí niêm yết.'),

('LEAD-2026-090', 'Tập đoàn Dược phẩm Thiên Nam', '0314789520', 'Nguyễn Thị Bích Phương', 'Giám đốc Nhân sự', 'phuong.ntb@thiennampharma.com', '0936 221 445', 'TP. Hồ Chí Minh',
 'MobiFone e-Contract', 'Văn phòng số & Ký số', 'Trên 200 người', '04/11/2026', '11/11/2026',
 '350.000 VNĐ / tháng', 'pending_activation', 'Khách yêu cầu tích hợp thử nghiệm ký hợp đồng lao động điện tử với nhân sự nội bộ.'),

('LEAD-2026-091', 'Ngân hàng Thương mại Cổ phần Á Châu (Chi nhánh HN)', '0100112345', 'Trịnh Đình Trọng', 'Giám đốc An toàn Thông tin', 'trong.td@bankpartner.vn', '0988 776 554', 'Hà Nội',
 'Trung tâm Giám sát An toàn thông tin MobiFone SOC 24/7', 'An toàn bảo mật', 'Trên 200 người', '02/11/2026', '09/11/2026',
 '15.000.000 VNĐ / tháng', 'trial_active', 'Đang kết nối 15 Endpoint vào hệ thống SOC 24/7 để giám sát an ninh mạng trong 7 ngày.'),

('LEAD-2026-085', 'Công ty Cổ phần Công nghệ Bất động sản RealPro', '0107765432', 'Vũ Đức Mạnh', 'Phó Tổng Giám đốc', 'manh.vd@realpro.com.vn', '0912 334 556', 'Hà Nội',
 'MobiFone AI Voicebot & Call Center', 'Trí tuệ nhân tạo', '50 - 200 người', '27/10/2026', '03/11/2026',
 '850.000 VNĐ / tháng', 'converted', 'Đã hoàn tất 7 ngày dùng thử miễn phí và ký hợp đồng chính thức bắt đầu tính phí từ 03/11/2026.');

-- ----------------------------------------------------------------------------
-- 7. Bảng `inquiry_products` - Chi tiết các Giải pháp trong từng Hồ sơ Tư vấn
-- ----------------------------------------------------------------------------
CREATE TABLE `inquiry_products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `inquiry_id` varchar(64) NOT NULL,
  `product_id` varchar(80) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ip_inquiry` (`inquiry_id`),
  KEY `idx_ip_product` (`product_id`),
  CONSTRAINT `fk_ip_inquiry` FOREIGN KEY (`inquiry_id`) REFERENCES `consultation_inquiries` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_ip_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `inquiry_products` (`inquiry_id`, `product_id`) VALUES
('MBF-TRIAL-ABC', 'mobifone-smart-cloud'),
('LEAD-2026-089', 'mobifone-smart-cloud'),
('LEAD-2026-090', 'mobifone-econtract'),
('LEAD-2026-091', 'mobifone-soc'),
('LEAD-2026-085', 'mobifone-ai-voicebot');

-- ----------------------------------------------------------------------------
-- 8. Bảng `audit_logs` - Nhật ký Kiểm toán & Phê duyệt Hệ thống (Audit Trail)
-- ----------------------------------------------------------------------------
CREATE TABLE `audit_logs` (
  `id` varchar(50) NOT NULL COMMENT 'Mã bản ghi Audit (VD: AUD-2026-105)',
  `log_timestamp` varchar(40) NOT NULL,
  `iso_timestamp` bigint(20) NOT NULL,
  `actor_email` varchar(150) NOT NULL,
  `action` enum('approved','rejected','created') NOT NULL,
  `product_id` varchar(80) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `product_code_name` varchar(80) NOT NULL,
  `category_id` varchar(32) NOT NULL,
  `category_name` varchar(120) NOT NULL,
  `reason_or_notes` text NOT NULL,
  `ip_address` varchar(120) NOT NULL,
  `audit_hash` varchar(120) NOT NULL COMMENT 'Chữ ký băm toàn vẹn SHA-256',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_audit_action` (`action`),
  KEY `idx_audit_category` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `audit_logs` (
  `id`, `log_timestamp`, `iso_timestamp`, `actor_email`, `action`, `product_id`,
  `product_name`, `product_code_name`, `category_id`, `category_name`, `reason_or_notes`, `ip_address`, `audit_hash`
) VALUES
('AUD-2026-105', '04/11/2026 19:32:10', 1762284730000, 'khachhang@abc.vn', 'created', 'mobifone-smart-cloud',
 'Yêu cầu mua hàng & Dùng thử: abc (MobiFone Smart Cloud)', 'ORDER-ABC-01', 'cloud', 'Điện toán đám mây',
 'Khách hàng tạo yêu cầu mua hàng & đăng ký dùng thử 7 ngày mới từ cổng tư vấn.', '10.14.88.25 (Cổng Đăng Ký Trực Tuyến)', 'SHA256:8e4c1a9f2d7b3e6c'),

('AUD-2026-104', '04/11/2026 14:15:20', 1762265720000, 'admin@example.com', 'approved', 'mobifone-smart-cloud',
 'MobiFone Smart Cloud', 'CLOUD-IAAS-TIER3', 'cloud', 'Điện toán đám mây',
 'Phê duyệt chính thức đạt chuẩn thương mại hóa Tier-3 và Nghị định 53/2022/NĐ-CP.', '10.14.88.25 (MobiFone Secure IDC VPN)', 'SHA256:7f9b8c4d1e2a87c5'),

('AUD-2026-103', '03/11/2026 16:42:10', 1762188130000, 'admin@example.com', 'approved', 'mobifone-ai-voicebot',
 'MobiFone AI Voice Studio', 'AI-VOICE-TTS', 'ai', 'Trí tuệ nhân tạo',
 'Nghiệm thu mô hình nhận diện và tổng hợp giọng nói tự nhiên, kết nối tổng đài doanh nghiệp.', '10.14.88.25 (MobiFone Secure IDC VPN)', 'SHA256:4a8e2b9c3f1d5e6a'),

('AUD-2026-102', '02/11/2026 11:20:05', 1762082405000, 'admin.hoidong@example.com', 'rejected', 'mobifone-iot-fleet',
 'MobiFone Smart IoT Fleet Tracking Pro', 'IOT-FLEET-TRACK', 'cloud', 'Điện toán đám mây & IoT',
 'Yêu cầu bổ sung phương án mã hóa dữ liệu vị trí GPS theo Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.', '10.14.88.19 (MobiFone Secure IDC VPN)', 'SHA256:9c1d4e8b2a7f0e3c'),

('AUD-2026-101', '01/11/2026 09:30:45', 1761989445000, 'admin@example.com', 'approved', 'mobifone-econtract',
 'MobiFone e-Contract', 'OFFICE-ECONTRACT-CECA', 'office', 'Văn phòng số & Ký số',
 'Đạt chứng nhận CeCA của Bộ Công Thương, tích hợp dấu thời gian TSA quốc gia.', '10.14.88.25 (MobiFone Secure IDC VPN)', 'SHA256:2f7a9c3e1b8d4f0a');

-- ----------------------------------------------------------------------------
-- 9. Tạo VIEW tiện ích trên phpMyAdmin để tra cứu nhanh
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `v_approved_products` AS
SELECT
  p.`id`,
  p.`code_name`,
  p.`name`,
  c.`name` AS `category_name`,
  p.`starting_price`,
  p.`pricing_unit`,
  p.`sla`,
  p.`deployment_mode`,
  p.`compliance_badges`
FROM `products` p
JOIN `categories` c ON p.`category_id` = c.`id`
WHERE p.`approval_status` = 'approved';

CREATE OR REPLACE VIEW `v_consultation_dashboard` AS
SELECT
  i.`id` AS `ticket_id`,
  i.`company_name`,
  i.`tax_id`,
  i.`contact_name`,
  i.`phone`,
  i.`email`,
  i.`product_summary`,
  i.`trial_start_date`,
  i.`bill_start_date`,
  i.`monthly_price_after_trial`,
  i.`status`,
  i.`created_at`
FROM `consultation_inquiries` i
ORDER BY i.`created_at` DESC;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
