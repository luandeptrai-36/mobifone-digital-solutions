import React from 'react';
import {
  Cloud,
  Server,
  Database,
  HardDrive,
  FileSignature,
  Receipt,
  KeyRound,
  PhoneCall,
  Bot,
  Headphones,
  Mic,
  ScanFace,
  ShieldCheck,
  ShieldAlert,
  GlobeLock,
  Laptop,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { ProductIconKey } from '../types';

export interface ProductIconOption {
  key: ProductIconKey;
  label: string;
  Icon: React.FC<{ className?: string }>;
}

export const PRODUCT_ICON_OPTIONS: ProductIconOption[] = [
  { key: 'cloud', label: 'Đám mây (Cloud)', Icon: Cloud },
  { key: 'server', label: 'Máy chủ (Server)', Icon: Server },
  { key: 'database', label: 'Sao lưu & CSDL', Icon: Database },
  { key: 'hard-drive', label: 'Lưu trữ Object', Icon: HardDrive },
  { key: 'file-signature', label: 'Hợp đồng điện tử', Icon: FileSignature },
  { key: 'receipt', label: 'Hóa đơn điện tử', Icon: Receipt },
  { key: 'key-round', label: 'Chữ ký số CA', Icon: KeyRound },
  { key: 'phone-call', label: 'Thoại thương hiệu', Icon: PhoneCall },
  { key: 'bot', label: 'Trợ lý AI Bot', Icon: Bot },
  { key: 'headphones', label: 'Tổng đài CSKH', Icon: Headphones },
  { key: 'mic', label: 'Xử lý giọng nói', Icon: Mic },
  { key: 'scan-face', label: 'Định danh eKYC', Icon: ScanFace },
  { key: 'shield-check', label: 'Giám sát SOC', Icon: ShieldCheck },
  { key: 'shield-alert', label: 'Chống DDoS', Icon: ShieldAlert },
  { key: 'globe-lock', label: 'Tường lửa WAF', Icon: GlobeLock },
  { key: 'laptop-minimal-check', label: 'Bảo vệ điểm cuối', Icon: Laptop },
  { key: 'cpu', label: 'Hạ tầng xử lý', Icon: Cpu },
  { key: 'sparkles', label: 'Giải pháp nổi bật', Icon: Sparkles },
];

export const DEFAULT_ICON_BY_PRODUCT_ID: Record<string, ProductIconKey> = {
  'mobifone-smart-cloud': 'cloud',
  'mobifone-vpc': 'server',
  'mobifone-cloud-backup': 'database',
  'mobifone-object-storage': 'hard-drive',
  'mobifone-econtract': 'file-signature',
  'mobifone-einvoice': 'receipt',
  'mobifone-smart-ca': 'key-round',
  'mobifone-voice-brandname': 'phone-call',
  'mobifone-ai-voice': 'bot',
  'mobifone-3c': 'headphones',
  'mobifone-tts-api': 'mic',
  'mobifone-ekyc-ocr': 'scan-face',
  'mobifone-cyber-soc': 'shield-check',
  'mobifone-anti-ddos': 'shield-alert',
  'mobifone-waf': 'globe-lock',
  'mobifone-edr': 'laptop-minimal-check',
};

export function getProductIconOption(key?: ProductIconKey): ProductIconOption {
  return (
    PRODUCT_ICON_OPTIONS.find((opt) => opt.key === key) || PRODUCT_ICON_OPTIONS[0]
  );
}

export function renderProductIcon(
  key?: ProductIconKey,
  className = 'w-5 h-5'
): React.ReactNode {
  const { Icon } = getProductIconOption(key);
  return <Icon className={className} />;
}
