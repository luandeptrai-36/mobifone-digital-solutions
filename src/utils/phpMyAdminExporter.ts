import { ProductApprovalItem } from '../types';
import { PRODUCTS_DATA } from '../data/productsData';
import { TrialRegistrationLead, AuditLogEntry } from '../context/InquiriesContext';

const escapeSql = (str: string | undefined | null): string => {
  if (!str) return "''";
  return "'" + String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n') + "'";
};

const parsePriceNum = (priceStr: string): number => {
  const cleaned = String(priceStr || '0').replace(/\./g, '').replace(/[^\d]/g, '');
  const n = parseInt(cleaned, 10);
  return isNaN(n) ? 0 : n;
};

/**
 * Generates a complete, valid phpMyAdmin SQL Dump (.sql) containing the schema
 * and all live products, consultation inquiries, and audit logs from the application.
 */
export const downloadPhpMyAdminSql = (
  approvalItems: ProductApprovalItem[],
  trialLeads: TrialRegistrationLead[],
  auditLogs: AuditLogEntry[]
) => {
  const nowStr = new Date().toLocaleString('vi-VN');

  // Combine catalog products and approval items without duplicates
  const productMap = new Map<string, ProductApprovalItem>();
  PRODUCTS_DATA.forEach((p) => {
    productMap.set(p.id, {
      ...p,
      approvalStatus: 'approved',
      submittedBy: 'Hội đồng Sản phẩm MobiFone',
      department: 'Trung tâm Giải pháp Doanh nghiệp MobiFone',
      submittedAt: '15/10/2026',
      priority: 'normal'
    });
  });

  approvalItems.forEach((item) => {
    // Only add product catalog items (skip inquiry-* wrapper items in products table as they go in consultation_inquiries)
    if (!item.id.startsWith('inquiry-')) {
      productMap.set(item.id, item);
    }
  });

  const allProducts = Array.from(productMap.values());

  const sqlLines: string[] = [
    '-- ============================================================================',
    '-- phpMyAdmin SQL Dump (Live Export from MobiFone Enterprise Portal)',
    `-- Thời gian xuất: ${nowStr}`,
    '-- Tương thích: MySQL 5.7+, MySQL 8.0+, MariaDB 10.4+ (XAMPP / WAMP / Laragon)',
    '--',
    '-- HƯỚNG DẪN IMPORT VÀO PHPMYADMIN:',
    '-- 1. Mở http://localhost/phpmyadmin',
    '-- 2. Chọn tab "Import" (Nhập) -> Chọn file mobifone_enterprise.sql này -> Nhấn "Import"',
    '-- ============================================================================',
    '',
    'SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";',
    'START TRANSACTION;',
    'SET time_zone = "+07:00";',
    'SET NAMES utf8mb4;',
    '',
    'CREATE DATABASE IF NOT EXISTS `mobifone_enterprise` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;',
    'USE `mobifone_enterprise`;',
    '',
    'DROP TABLE IF EXISTS `inquiry_products`;',
    'DROP TABLE IF EXISTS `consultation_inquiries`;',
    'DROP TABLE IF EXISTS `audit_logs`;',
    'DROP TABLE IF EXISTS `product_specs`;',
    'DROP TABLE IF EXISTS `product_features`;',
    'DROP TABLE IF EXISTS `products`;',
    'DROP TABLE IF EXISTS `categories`;',
    'DROP TABLE IF EXISTS `users`;',
    '',
    '-- 1. Bảng `categories`',
    'CREATE TABLE `categories` (',
    '  `id` varchar(32) NOT NULL,',
    '  `name` varchar(120) NOT NULL,',
    '  `description` text NOT NULL,',
    '  `display_order` int(11) NOT NULL DEFAULT 1,',
    '  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),',
    '  PRIMARY KEY (`id`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    '',
    "INSERT INTO `categories` (`id`, `name`, `description`, `display_order`) VALUES",
    "('cloud', 'Điện toán đám mây', 'MobiFone Smart Cloud, MobiFone Virtual Private Cloud, MobiFone Backup & DR và MobiFone Object Storage S3.', 1),",
    "('ai', 'AI Voice & Tổng đài', 'MobiFone AI Voicebot, MobiFone 3C Contact Center, MobiFone Speech Platform và MobiFone eKYC & AI OCR.', 2),",
    "('office', 'Văn phòng số & Ký số', 'MobiFone e-Contract, MobiFone e-Invoice, MobiFone Smart CA và MobiFone Voice Brandname.', 3),",
    "('security', 'An toàn thông tin', 'MobiFone SOC 24/7, MobiFone Anti-DDoS CleanPipe, MobiFone Cloud WAF và MobiFone Endpoint Security (EDR).', 4);",
    '',
    '-- 2. Bảng `users`',
    'CREATE TABLE `users` (',
    '  `id` int(11) NOT NULL AUTO_INCREMENT,',
    '  `email` varchar(150) NOT NULL,',
    '  `password_hash` varchar(255) NOT NULL,',
    '  `company_name` varchar(255) NOT NULL,',
    '  `tax_id` varchar(50) DEFAULT NULL,',
    '  `contact_name` varchar(150) DEFAULT NULL,',
    '  `phone` varchar(30) DEFAULT NULL,',
    "  `tier` enum('Standard','Enterprise VIP') NOT NULL DEFAULT 'Standard',",
    "  `role` enum('customer','admin') NOT NULL DEFAULT 'customer',",
    '  `is_active` tinyint(1) NOT NULL DEFAULT 1,',
    '  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),',
    '  PRIMARY KEY (`id`),',
    '  UNIQUE KEY `uk_users_email` (`email`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    '',
    '-- (Không xuất khẩu dữ liệu users trong file công khai — tạo tài khoản bằng database/setup_admin.php)',
    '',
    '-- 3. Bảng `products`',
    'CREATE TABLE `products` (',
    '  `id` varchar(80) NOT NULL,',
    '  `code_name` varchar(60) NOT NULL,',
    '  `name` varchar(200) NOT NULL,',
    '  `tagline` varchar(255) NOT NULL,',
    '  `category_id` varchar(32) NOT NULL,',
    '  `short_desc` text NOT NULL,',
    '  `full_desc` text NOT NULL,',
    '  `starting_price` varchar(50) NOT NULL,',
    '  `starting_price_numeric` bigint(20) NOT NULL DEFAULT 0,',
    '  `pricing_unit` varchar(100) NOT NULL,',
    "  `sla` varchar(50) NOT NULL DEFAULT '99.99%',",
    "  `deployment_mode` enum('Cloud SaaS','On-Premise','Hybrid') NOT NULL DEFAULT 'Cloud SaaS',",
    '  `compliance_badges` varchar(255) DEFAULT NULL,',
    "  `approval_status` enum('approved','pending','rejected') NOT NULL DEFAULT 'approved',",
    '  `submitted_by` varchar(150) DEFAULT NULL,',
    '  `department` varchar(200) DEFAULT NULL,',
    "  `priority` enum('normal','high','urgent') NOT NULL DEFAULT 'normal',",
    '  `reviewed_by` varchar(150) DEFAULT NULL,',
    '  `reviewed_at` varchar(50) DEFAULT NULL,',
    '  `review_notes` text DEFAULT NULL,',
    '  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),',
    '  PRIMARY KEY (`id`),',
    '  KEY `idx_products_category` (`category_id`),',
    '  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON UPDATE CASCADE',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    ''
  ];

  if (allProducts.length > 0) {
    sqlLines.push(
      'INSERT INTO `products` (`id`, `code_name`, `name`, `tagline`, `category_id`, `short_desc`, `full_desc`, `starting_price`, `starting_price_numeric`, `pricing_unit`, `sla`, `deployment_mode`, `compliance_badges`, `approval_status`, `submitted_by`, `department`, `priority`, `reviewed_by`, `reviewed_at`, `review_notes`) VALUES'
    );
    const prodValues = allProducts.map((p) => {
      const catId = ['cloud', 'ai', 'office', 'security'].includes(p.category) ? p.category : 'cloud';
      return `(${escapeSql(p.id)}, ${escapeSql(p.codeName)}, ${escapeSql(p.name)}, ${escapeSql(p.tagline)}, ${escapeSql(catId)}, ${escapeSql(p.shortDesc)}, ${escapeSql(p.fullDesc)}, ${escapeSql(p.startingPrice)}, ${parsePriceNum(p.startingPrice)}, ${escapeSql(p.pricingUnit)}, ${escapeSql(p.sla)}, ${escapeSql(p.deploymentMode)}, ${escapeSql((p.compliance || []).join(', '))}, ${escapeSql(p.approvalStatus)}, ${escapeSql(p.submittedBy)}, ${escapeSql(p.department)}, ${escapeSql(p.priority || 'normal')}, ${p.reviewedBy ? escapeSql(p.reviewedBy) : 'NULL'}, ${p.reviewedAt ? escapeSql(p.reviewedAt) : 'NULL'}, ${p.reviewNotes ? escapeSql(p.reviewNotes) : 'NULL'})`;
    });
    sqlLines.push(prodValues.join(',\n') + ';');
    sqlLines.push('');
  }

  // 4. consultation_inquiries
  sqlLines.push(
    '-- 4. Bảng `consultation_inquiries` (Hồ sơ Đăng ký Tư vấn & Báo giá)',
    'CREATE TABLE `consultation_inquiries` (',
    '  `id` varchar(64) NOT NULL,',
    '  `company_name` varchar(255) NOT NULL,',
    "  `tax_id` varchar(50) DEFAULT 'Chưa cập nhật',",
    '  `contact_name` varchar(150) NOT NULL,',
    '  `email` varchar(150) NOT NULL,',
    '  `phone` varchar(40) NOT NULL,',
    '  `product_summary` text NOT NULL,',
    '  `product_category` varchar(120) NOT NULL,',
    '  `trial_start_date` varchar(20) NOT NULL,',
    '  `bill_start_date` varchar(20) NOT NULL,',
    '  `monthly_price_after_trial` varchar(100) NOT NULL,',
    "  `status` enum('pending_activation','trial_active','converted','cancelled') NOT NULL DEFAULT 'pending_activation',",
    '  `notes` text DEFAULT NULL,',
    '  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),',
    '  PRIMARY KEY (`id`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    ''
  );

  if (trialLeads.length > 0) {
    sqlLines.push(
      'INSERT INTO `consultation_inquiries` (`id`, `company_name`, `tax_id`, `contact_name`, `email`, `phone`, `product_summary`, `product_category`, `trial_start_date`, `bill_start_date`, `monthly_price_after_trial`, `status`, `notes`) VALUES'
    );
    const leadValues = trialLeads.map(
      (lead) =>
        `(${escapeSql(lead.id)}, ${escapeSql(lead.companyName)}, ${escapeSql(lead.taxId)}, ${escapeSql(lead.contactName)}, ${escapeSql(lead.email)}, ${escapeSql(lead.phone)}, ${escapeSql(lead.productName)}, ${escapeSql(lead.productCategory)}, ${escapeSql(lead.trialStartDate)}, ${escapeSql(lead.billStartDate)}, ${escapeSql(lead.monthlyPriceAfterTrial)}, ${escapeSql(lead.status)}, ${escapeSql(lead.notes || '')})`
    );
    sqlLines.push(leadValues.join(',\n') + ';');
    sqlLines.push('');
  }

  // 5. audit_logs
  sqlLines.push(
    '-- 5. Bảng `audit_logs` (Nhật ký Kiểm toán & Phê duyệt Hệ thống)',
    'CREATE TABLE `audit_logs` (',
    '  `id` varchar(50) NOT NULL,',
    '  `log_timestamp` varchar(40) NOT NULL,',
    '  `iso_timestamp` bigint(20) NOT NULL,',
    '  `actor_email` varchar(150) NOT NULL,',
    "  `action` enum('approved','rejected','created') NOT NULL,",
    '  `product_id` varchar(80) NOT NULL,',
    '  `product_name` varchar(255) NOT NULL,',
    '  `product_code_name` varchar(80) NOT NULL,',
    '  `category_id` varchar(32) NOT NULL,',
    '  `category_name` varchar(120) NOT NULL,',
    '  `reason_or_notes` text NOT NULL,',
    '  `ip_address` varchar(120) NOT NULL,',
    '  `audit_hash` varchar(120) NOT NULL,',
    '  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),',
    '  PRIMARY KEY (`id`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    ''
  );

  if (auditLogs.length > 0) {
    sqlLines.push(
      'INSERT INTO `audit_logs` (`id`, `log_timestamp`, `iso_timestamp`, `actor_email`, `action`, `product_id`, `product_name`, `product_code_name`, `category_id`, `category_name`, `reason_or_notes`, `ip_address`, `audit_hash`) VALUES'
    );
    const logValues = auditLogs.map(
      (log) =>
        `(${escapeSql(log.id)}, ${escapeSql(log.timestamp)}, ${log.isoTimestamp}, ${escapeSql(log.adminEmail)}, ${escapeSql(log.action)}, ${escapeSql(log.productId)}, ${escapeSql(log.productName)}, ${escapeSql(log.productCodeName)}, ${escapeSql(log.category)}, ${escapeSql(log.categoryName)}, ${escapeSql(log.reasonOrNotes)}, ${escapeSql(log.ipAddress)}, ${escapeSql(log.auditHash)})`
    );
    sqlLines.push(logValues.join(',\n') + ';');
    sqlLines.push('');
  }

  sqlLines.push('COMMIT;');

  const sqlContent = sqlLines.join('\n');
  const blob = new Blob([sqlContent], { type: 'application/sql;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'mobifone_enterprise.sql');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
